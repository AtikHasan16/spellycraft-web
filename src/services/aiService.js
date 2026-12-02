import { supabase } from "./supabaseClient";
import { invalidateVocabularyCache } from "./queryCache";
import { MEANING_LANGUAGES } from "../utils/meaningLanguages";
import { lookupNativeTranslationFallback } from "./dictionaryService";

const GENERATION_TIMEOUT_MS = 120_000;
const CHAT_TIMEOUT_MS = 120_000;
const ANALYTICS_TIMEOUT_MS = 15_000;

function getAiServiceUrl() {
  const configuredUrl = import.meta.env?.VITE_AI_BACKEND_URL?.trim();
  if (!configuredUrl) {
    throw new Error("AI features are not configured for this deployment.");
  }
  return configuredUrl.replace(/\/+$/, "");
}

async function getAccessToken() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new Error("Your session could not be verified. Please sign in again.");
  const token = data?.session?.access_token;
  if (!token) throw new Error("Please sign in again to use AI features.");
  return token;
}

async function fetchWithTimeout(url, options, timeoutMs, operation) {
  try {
    return await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (error?.name === "TimeoutError" || error?.name === "AbortError") {
      throw new Error(
        `${operation} timed out after ${Math.round(timeoutMs / 1000)} seconds. Check that the Render backend is reachable, then try again.`,
        { cause: error },
      );
    }
    if (error instanceof TypeError) {
      throw new Error(
        "Could not connect to the AI backend. Check VITE_AI_BACKEND_URL, Render availability, and allowed CORS origins.",
        { cause: error },
      );
    }
    throw error;
  }
}

async function postAuthenticated(
  path,
  body,
  { timeoutMs = GENERATION_TIMEOUT_MS, operation = "AI generation" } = {},
) {
  const [baseUrl, token] = await Promise.all([getAiServiceUrl(), getAccessToken()]);
  const response = await fetchWithTimeout(
    `${baseUrl}${path}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
    timeoutMs,
    operation,
  );
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success) {
    const error = new Error(
      payload?.error === "AI_RATE_LIMIT_EXCEEDED"
        ? "You have reached the per-minute AI request limit. Please wait before trying again."
        : payload?.error === "AI_DAILY_LIMIT_EXCEEDED"
          ? "You have reached today's AI request limit. Please try again tomorrow."
          : payload?.error === "AI_IP_RATE_LIMIT_EXCEEDED"
            ? "Too many AI requests came from this network. Please wait and try again."
            : payload?.error === "CHAT_TOPIC_NOT_SUPPORTED"
              ? "Please ask an English vocabulary, translation, grammar, IELTS reading, or SpellyCraft question."
              : operation === "Chat request"
                ? "The assistant is temporarily unavailable. Please try again shortly."
                : "AI generation is temporarily unavailable. Please try again later.",
    );
    error.code = payload?.error || "AI_REQUEST_FAILED";
    throw error;
  }
  return payload;
}

export function sendHelpAssistantMessage(messages) {
  return postAuthenticated(
    "/api/ai/chat",
    { messages },
    { timeoutMs: CHAT_TIMEOUT_MS, operation: "Chat request" },
  ).then((result) => {
    if (typeof result.answer !== "string" || !result.answer.trim()) {
      throw new Error("The assistant returned an empty response. Please try again.");
    }
    return result.answer.trim();
  });
}

function parseAssistantMeaningReply(answer) {
  const blocks = String(answer || "")
    .split(/\n\s*-{3,}\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  const first = blocks[0] || "";
  return first
    .replace(/^(?:Meaning|Answer|Translation)\s*:\s*/i, "")
    .replace(/\*\*|__/g, "")
    .trim();
}

export async function generateNativeWordMeaning(word, languageCode, contextSentence = "") {
  const cleanWord = String(word || "").trim();
  if (!cleanWord) {
    throw new Error("Select a valid word first.");
  }
  const targetLang = MEANING_LANGUAGES.find((item) => item.code === languageCode);
  if (!targetLang || targetLang.code === "en") {
    return "";
  }
  const cleanContext = String(contextSentence || "").replace(/\s+/g, " ").trim().slice(0, 120);
  const simplePrompt = `What is the ${targetLang.label} meaning of the English vocabulary word "${cleanWord}"?`;
  const contextualPrompt = cleanContext
    ? `What is the ${targetLang.label} meaning of the English vocabulary word "${cleanWord}" in this sentence: "${cleanContext}"?`
    : simplePrompt;

  let rawAnswer;
  try {
    rawAnswer = await sendHelpAssistantMessage([{ role: "user", content: contextualPrompt }]);
  } catch (error) {
    if (error?.code === "CHAT_TOPIC_NOT_SUPPORTED" && cleanContext) {
      try {
        rawAnswer = await sendHelpAssistantMessage([{ role: "user", content: simplePrompt }]);
      } catch (retryError) {
        if (retryError?.code === "CHAT_TOPIC_NOT_SUPPORTED") {
          return lookupNativeTranslationFallback(cleanWord, targetLang.code);
        }
        throw retryError;
      }
    } else if (error?.code === "CHAT_TOPIC_NOT_SUPPORTED") {
      return lookupNativeTranslationFallback(cleanWord, targetLang.code);
    } else {
      throw error;
    }
  }
  const parsed = parseAssistantMeaningReply(rawAnswer);
  if (!parsed) {
    throw new Error("AI did not return a translation. Please try again.");
  }
  return parsed;
}

export function generateVocabularyMeaning(vocabularyId, languageCode) {
  return postAuthenticated("/api/ai/meaning", { vocabularyId, languageCode }).then(
    (result) => {
      invalidateVocabularyCache();
      return result;
    },
  );
}

export function generateVocabularyDefinition(vocabularyId) {
  return postAuthenticated("/api/ai/definition", { vocabularyId }).then((result) => {
    invalidateVocabularyCache();
    return result;
  });
}

export async function getAiUsageAnalytics() {
  const baseUrl = getAiServiceUrl();
  const token = await getAccessToken();
  const response = await fetchWithTimeout(
    `${baseUrl}/api/admin/ai-usage`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
    ANALYTICS_TIMEOUT_MS,
    "AI analytics request",
  );
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success) {
    const error = new Error(
      payload?.error === "ADMIN_ACCESS_REQUIRED"
        ? "Administrator access is required."
        : "AI analytics could not be loaded.",
    );
    error.code = payload?.error || "AI_ANALYTICS_UNAVAILABLE";
    error.status = response.status;
    throw error;
  }
  const data = payload.data;
  if (
    !data ||
    typeof data !== "object" ||
    !data.today ||
    !Array.isArray(data.providers) ||
    !Array.isArray(data.recentErrors)
  ) {
    const error = new Error(
      "The AI backend returned incomplete analytics. Confirm the AI database migration is applied and the backend is up to date.",
    );
    error.code = "AI_ANALYTICS_RESPONSE_INVALID";
    throw error;
  }
  return data;
}

export async function clearAiUsageErrors() {
  const { data, error } = await supabase
    .rpc("clear_ai_usage_errors")
    .abortSignal(AbortSignal.timeout(ANALYTICS_TIMEOUT_MS));
  if (error) {
    const clearError = new Error(
      error.code === "42501"
        ? "Administrator access is required to clear AI error logs."
        : "AI error logs could not be cleared.",
    );
    clearError.code = error.code || "AI_ERROR_LOG_CLEAR_FAILED";
    throw clearError;
  }
  return Number(data) || 0;
}
