import { supabase } from "./supabaseClient";
import { cleanLookupWord } from "../utils/readingSpeed";

const LOCAL_FALLBACK_KEY_PREFIX = "spellycraft_saved_reading_words_fallback_v1";

function getSafeStorage() {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

function isMissingTableError(error) {
  const code = error?.code || "";
  const message = `${error?.message || ""} ${error?.details || ""}`.toLowerCase();
  return (
    code === "PGRST205" ||
    code === "42P01" ||
    (message.includes("saved_reading_words") &&
      (message.includes("does not exist") || message.includes("could not find")))
  );
}

function mapRowToCard(row) {
  return {
    id: row.id,
    userId: row.user_id,
    word: row.word,
    normalizedWord: row.normalized_word,
    partOfSpeech: row.part_of_speech || "",
    ipa: row.ipa || "",
    englishMeaning: row.english_meaning,
    preferredLanguageCode: row.preferred_language_code || "en",
    preferredMeaning: row.preferred_meaning || "",
    synonyms: Array.isArray(row.synonyms) ? row.synonyms : [],
    antonyms: Array.isArray(row.antonyms) ? row.antonyms : [],
    exampleSentence: row.example_sentence || "",
    contextSentence: row.context_sentence || "",
    sourceTitle: row.source_title || "",
    createdAt: row.created_at,
  };
}

function loadLocalFallbackCards(userId) {
  const storage = getSafeStorage();
  if (!storage || !userId) return [];
  try {
    const raw = storage.getItem(`${LOCAL_FALLBACK_KEY_PREFIX}:${userId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalFallbackCards(userId, cards) {
  const storage = getSafeStorage();
  if (!storage || !userId) return;
  try {
    storage.setItem(`${LOCAL_FALLBACK_KEY_PREFIX}:${userId}`, JSON.stringify(cards));
  } catch {
    // Ignore storage quota errors cleanly.
  }
}

function normalizeCardInput(userId, card) {
  const word = cleanLookupWord(card?.word || "") || (card?.word || "").trim();
  const normalizedWord = word.toLowerCase();
  return {
    user_id: userId,
    word: word.slice(0, 120),
    normalized_word: normalizedWord.slice(0, 120),
    part_of_speech: (card?.partOfSpeech || "").trim().slice(0, 64) || null,
    ipa: (card?.ipa || "").trim().slice(0, 120) || null,
    english_meaning: (card?.englishMeaning || "").trim().slice(0, 1000),
    preferred_language_code: (card?.preferredLanguageCode || "en").toLowerCase(),
    preferred_meaning: (card?.preferredMeaning || "").trim().slice(0, 500) || null,
    synonyms: Array.isArray(card?.synonyms) ? card.synonyms.slice(0, 12) : [],
    antonyms: Array.isArray(card?.antonyms) ? card.antonyms.slice(0, 12) : [],
    example_sentence: (card?.exampleSentence || "").trim().slice(0, 600) || null,
    context_sentence: (card?.contextSentence || "").trim().slice(0, 600) || null,
    source_title: (card?.sourceTitle || "").trim().slice(0, 200) || null,
  };
}

export async function listSavedReadingWords(userId) {
  if (!userId) return { items: [], storageMode: "local" };

  const { data, error } = await supabase
    .from("saved_reading_words")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingTableError(error)) {
      return { items: loadLocalFallbackCards(userId), storageMode: "local" };
    }
    throw error;
  }

  return {
    items: (data || []).map(mapRowToCard),
    storageMode: "supabase",
  };
}

export async function saveReadingWord(userId, card) {
  if (!userId) throw new Error("Sign in to save word cards.");
  const payload = normalizeCardInput(userId, card);
  if (!payload.word || !payload.english_meaning) {
    throw new Error("A word and English meaning are required before saving.");
  }

  const { data, error } = await supabase
    .from("saved_reading_words")
    .upsert(payload, { onConflict: "user_id,normalized_word" })
    .select("*")
    .single();

  if (error) {
    if (isMissingTableError(error)) {
      const existing = loadLocalFallbackCards(userId);
      const localCard = mapRowToCard({
        ...payload,
        id: existing.find((item) => item.normalizedWord === payload.normalized_word)?.id || `local-${Date.now()}`,
        created_at: new Date().toISOString(),
      });
      const next = [
        localCard,
        ...existing.filter((item) => item.normalizedWord !== payload.normalized_word),
      ];
      saveLocalFallbackCards(userId, next);
      return { item: localCard, storageMode: "local" };
    }
    throw error;
  }

  return { item: mapRowToCard(data), storageMode: "supabase" };
}

export async function deleteSavedReadingWord(userId, wordId) {
  if (!userId || !wordId) return { storageMode: "local" };

  if (String(wordId).startsWith("local-")) {
    const next = loadLocalFallbackCards(userId).filter((item) => item.id !== wordId);
    saveLocalFallbackCards(userId, next);
    return { storageMode: "local" };
  }

  const { error } = await supabase
    .from("saved_reading_words")
    .delete()
    .eq("id", wordId)
    .eq("user_id", userId);

  if (error) {
    if (isMissingTableError(error)) {
      const next = loadLocalFallbackCards(userId).filter((item) => item.id !== wordId);
      saveLocalFallbackCards(userId, next);
      return { storageMode: "local" };
    }
    throw error;
  }

  return { storageMode: "supabase" };
}
