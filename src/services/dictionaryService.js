import { cleanLookupWord } from "../utils/readingSpeed.js";

const DICTIONARY_BASE_URL = "https://freedictionaryapi.com/api/v1/entries/en";
const MYMEMORY_BASE_URL = "https://api.mymemory.translated.net/get";
const LOOKUP_TIMEOUT_MS = 10_000;
const MYMEMORY_LANG_MAP = Object.freeze({
  zh: "zh-CN",
});
const MAX_RELATED_WORDS = 6;
const MAX_DEFINITIONS = 3;
const MAX_EXAMPLES = 2;

function dedupeStrings(values, excludeWord = "", limit = MAX_RELATED_WORDS) {
  const seen = new Set();
  const blocked = excludeWord.toLowerCase();
  const result = [];
  for (const item of values) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    const key = trimmed.toLowerCase();
    if (!trimmed || key === blocked || seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
    if (result.length >= limit) break;
  }
  return result;
}

function collectSenses(entries) {
  const definitions = [];
  const examples = [];
  const synonyms = [];
  const antonyms = [];
  const translationsByLang = {};

  for (const entry of entries) {
    if (Array.isArray(entry?.synonyms)) synonyms.push(...entry.synonyms);
    if (Array.isArray(entry?.antonyms)) antonyms.push(...entry.antonyms);

    const senses = Array.isArray(entry?.senses) ? entry.senses : [];
    for (const sense of senses) {
      if (typeof sense?.definition === "string" && sense.definition.trim()) {
        definitions.push(sense.definition.trim());
      }
      if (Array.isArray(sense?.examples)) {
        for (const ex of sense.examples) {
          if (typeof ex === "string" && ex.trim()) examples.push(ex.trim());
        }
      }
      if (Array.isArray(sense?.synonyms)) synonyms.push(...sense.synonyms);
      if (Array.isArray(sense?.antonyms)) antonyms.push(...sense.antonyms);

      if (Array.isArray(sense?.translations)) {
        for (const tr of sense.translations) {
          const code = tr?.language?.code?.toLowerCase();
          const translated = tr?.word?.trim();
          if (!code || !translated) continue;
          if (!translationsByLang[code]) translationsByLang[code] = [];
          if (!translationsByLang[code].includes(translated)) {
            translationsByLang[code].push(translated);
          }
        }
      }

      const subsenses = Array.isArray(sense?.subsenses) ? sense.subsenses : [];
      for (const sub of subsenses) {
        if (typeof sub?.definition === "string" && sub.definition.trim()) {
          definitions.push(sub.definition.trim());
        }
        if (Array.isArray(sub?.synonyms)) synonyms.push(...sub.synonyms);
        if (Array.isArray(sub?.antonyms)) antonyms.push(...sub.antonyms);
      }
    }
  }

  return { definitions, examples, synonyms, antonyms, translationsByLang };
}

export function normalizeFreeDictionaryResponse(
  payload,
  requestedWord,
  preferredLanguageCode = "en",
) {
  const allEntries = Array.isArray(payload?.entries) ? payload.entries : [];
  const englishEntries = allEntries.filter(
    (entry) => !entry?.language?.code || entry.language.code.toLowerCase() === "en",
  );
  const entries = englishEntries.length > 0 ? englishEntries : allEntries;

  if (entries.length === 0) {
    return {
      found: false,
      word: requestedWord,
      error: "No dictionary entry found for this word.",
    };
  }

  const primary = entries[0];
  const ipa =
    entries
      .flatMap((entry) => (Array.isArray(entry?.pronunciations) ? entry.pronunciations : []))
      .find((item) => typeof item?.text === "string" && item.text.trim())?.text?.trim() || "";

  const { definitions, examples, synonyms, antonyms, translationsByLang } = collectSenses(entries);
  const uniqueDefinitions = dedupeStrings(definitions, "", MAX_DEFINITIONS);
  if (uniqueDefinitions.length === 0) {
    return {
      found: false,
      word: payload?.word || requestedWord,
      error: "No English definition was available for this word.",
    };
  }

  const langCode = (preferredLanguageCode || "en").toLowerCase();
  const preferredTranslations =
    langCode !== "en" && Array.isArray(translationsByLang[langCode])
      ? translationsByLang[langCode].slice(0, 3).join(", ")
      : "";

  const displayWord = (payload?.word || requestedWord).trim();

  return {
    found: true,
    word: displayWord,
    normalizedWord: displayWord.toLowerCase(),
    partOfSpeech: typeof primary?.partOfSpeech === "string" ? primary.partOfSpeech.trim() : "",
    ipa,
    englishMeaning: uniqueDefinitions[0],
    extraDefinitions: uniqueDefinitions.slice(1),
    examples: dedupeStrings(examples, "", MAX_EXAMPLES),
    synonyms: dedupeStrings(synonyms, displayWord, MAX_RELATED_WORDS),
    antonyms: dedupeStrings(antonyms, displayWord, MAX_RELATED_WORDS),
    preferredLanguageCode: langCode,
    preferredMeaning: preferredTranslations,
    translationsByLang,
    sourceUrl: payload?.source?.url || "https://freedictionaryapi.com",
  };
}

export async function lookupFreeDictionaryWord(
  rawWord,
  preferredLanguageCode = "en",
  fetchImpl = fetch,
) {
  const cleaned = cleanLookupWord(rawWord);
  if (!cleaned || !/^[A-Za-z][A-Za-z'’-]{0,63}$/.test(cleaned)) {
    return {
      found: false,
      word: rawWord || "",
      error: "Enter a valid English word to look up.",
    };
  }

  const queryWord = cleaned.toLowerCase();
  const url = `${DICTIONARY_BASE_URL}/${encodeURIComponent(queryWord)}?translations=true`;

  try {
    const response = await fetchImpl(url, {
      signal: typeof AbortSignal?.timeout === "function"
        ? AbortSignal.timeout(LOOKUP_TIMEOUT_MS)
        : undefined,
    });

    if (response.status === 404) {
      return {
        found: false,
        word: cleaned,
        error: `No dictionary entry found for "${cleaned}".`,
      };
    }

    if (!response.ok) {
      return {
        found: false,
        word: cleaned,
        error: "Dictionary service is temporarily unavailable. Please try again.",
      };
    }

    const payload = await response.json();
    return normalizeFreeDictionaryResponse(payload, cleaned, preferredLanguageCode);
  } catch {
    return {
      found: false,
      word: cleaned,
      error: "Could not reach Free Dictionary API. Check your connection and try again.",
    };
  }
}

export async function lookupNativeTranslationFallback(
  rawWord,
  languageCode,
  fetchImpl = fetch,
) {
  const cleaned = cleanLookupWord(rawWord);
  const code = (languageCode || "en").toLowerCase();
  if (!cleaned || code === "en") return "";

  const targetCode = MYMEMORY_LANG_MAP[code] || code;
  const url = `${MYMEMORY_BASE_URL}?q=${encodeURIComponent(cleaned)}&langpair=${encodeURIComponent(`en|${targetCode}`)}`;

  const response = await fetchImpl(url, {
    signal: typeof AbortSignal?.timeout === "function"
      ? AbortSignal.timeout(LOOKUP_TIMEOUT_MS)
      : undefined,
  });
  if (!response.ok) {
    throw new Error("Translation fallback service is temporarily unavailable.");
  }

  const data = await response.json();
  if (data?.responseStatus !== 200 || data?.quotaFinished) {
    throw new Error("Could not translate this word right now.");
  }

  const translated = String(data?.responseData?.translatedText || "").trim();
  if (!translated || translated.toLowerCase() === cleaned.toLowerCase()) {
    throw new Error("No native translation was returned for this word.");
  }
  return translated;
}
