import {
  clampPracticeMinutes,
  clampTargetWpm,
  countWords,
  DEFAULT_IELTS_WPM,
  DEFAULT_PRACTICE_MINUTES,
} from "./readingSpeed.js";

const PASSAGES_KEY_PREFIX = "spellycraft_reading_passages_v1";
const PREFS_KEY_PREFIX = "spellycraft_reading_prefs_v1";
const MAX_CACHED_PASSAGES = 20;

function getSafeStorage(storageOverride) {
  if (storageOverride) return storageOverride;
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

function getScopedKey(prefix, userId) {
  return `${prefix}:${userId || "guest"}`;
}

export function loadCachedPassages(userId, storageOverride) {
  const storage = getSafeStorage(storageOverride);
  if (!storage) return [];
  try {
    const raw = storage.getItem(getScopedKey(PASSAGES_KEY_PREFIX, userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePassageToCache(userId, passage, storageOverride) {
  const storage = getSafeStorage(storageOverride);
  if (!storage || !passage || !Array.isArray(passage.paragraphs) || passage.paragraphs.length === 0) {
    return [];
  }
  const existing = loadCachedPassages(userId, storage);
  const cleanTitle = (passage.title || "Custom Reading Passage").trim();
  const normalizedKey = `${(passage.source || "custom").toLowerCase()}::${cleanTitle.toLowerCase()}`;
  const entry = {
    id: passage.id || `passage-${Date.now()}`,
    title: cleanTitle,
    source: passage.source || "custom",
    sourceLabel: passage.sourceLabel || "Custom Passage",
    sourceUrl: passage.sourceUrl || "",
    topic: passage.topic || "",
    paragraphs: passage.paragraphs,
    wordCount: passage.wordCount || countWords(passage.paragraphs.join(" ")),
    cachedAt: passage.cachedAt || new Date().toISOString(),
  };

  const deduped = existing.filter(
    (item) => `${(item.source || "custom").toLowerCase()}::${(item.title || "").trim().toLowerCase()}` !== normalizedKey,
  );
  const next = [entry, ...deduped].slice(0, MAX_CACHED_PASSAGES);
  try {
    storage.setItem(getScopedKey(PASSAGES_KEY_PREFIX, userId), JSON.stringify(next));
  } catch {
    // Ignore storage quota issues cleanly.
  }
  return next;
}

export function removeCachedPassage(userId, passageId, storageOverride) {
  const storage = getSafeStorage(storageOverride);
  if (!storage) return [];
  const next = loadCachedPassages(userId, storage).filter((item) => item.id !== passageId);
  try {
    storage.setItem(getScopedKey(PASSAGES_KEY_PREFIX, userId), JSON.stringify(next));
  } catch {
    // Ignore storage write errors cleanly.
  }
  return next;
}

export function loadReadingPreferences(userId, storageOverride) {
  const defaults = {
    minutes: DEFAULT_PRACTICE_MINUTES,
    targetWpm: DEFAULT_IELTS_WPM,
    pacerEnabled: true,
  };
  const storage = getSafeStorage(storageOverride);
  if (!storage) return defaults;
  try {
    const raw = storage.getItem(getScopedKey(PREFS_KEY_PREFIX, userId));
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      minutes: clampPracticeMinutes(parsed?.minutes),
      targetWpm: clampTargetWpm(parsed?.targetWpm),
      pacerEnabled: typeof parsed?.pacerEnabled === "boolean" ? parsed.pacerEnabled : true,
    };
  } catch {
    return defaults;
  }
}

export function saveReadingPreferences(userId, prefs, storageOverride) {
  const storage = getSafeStorage(storageOverride);
  const normalized = {
    minutes: clampPracticeMinutes(prefs?.minutes),
    targetWpm: clampTargetWpm(prefs?.targetWpm),
    pacerEnabled: typeof prefs?.pacerEnabled === "boolean" ? prefs.pacerEnabled : true,
  };
  if (!storage) return normalized;
  try {
    storage.setItem(getScopedKey(PREFS_KEY_PREFIX, userId), JSON.stringify(normalized));
  } catch {
    // Ignore storage quota issues cleanly.
  }
  return normalized;
}
