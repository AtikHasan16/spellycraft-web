const STORAGE_KEY_PREFIX = "spellycraft-drill-position:v1:";
const DRILL_TYPES = new Set(["flashcard", "spelling"]);

function getStorage(storage) {
  if (storage) return storage;
  if (typeof window !== "undefined") return window.localStorage;
  return null;
}

export function getDrillPositionStorageKey(type, userId, topic) {
  if (!DRILL_TYPES.has(type) || !String(topic || "").trim()) {
    throw new Error("A drill type and topic are required to store a drill position.");
  }
  return `${STORAGE_KEY_PREFIX}${type}:${encodeURIComponent(userId || "guest")}:${encodeURIComponent(topic)}`;
}

export function loadDrillPosition(type, userId, topic, storage) {
  const targetStorage = getStorage(storage);
  if (!targetStorage) return null;

  const serialized = targetStorage.getItem(
    getDrillPositionStorageKey(type, userId, topic),
  );
  if (serialized === null) return null;

  const position = Number(serialized);
  return Number.isInteger(position) && position >= 0 ? position : null;
}

export function saveDrillPosition(type, userId, topic, position, storage) {
  if (!Number.isInteger(position) || position < 0) {
    throw new Error("A non-negative drill position is required.");
  }

  const targetStorage = getStorage(storage);
  if (!targetStorage) {
    throw new Error("Browser storage is not available for drill progress.");
  }
  targetStorage.setItem(
    getDrillPositionStorageKey(type, userId, topic),
    String(position),
  );
}

export function getNextDrillIndex(lastIndex, wordCount) {
  if (!Number.isInteger(wordCount) || wordCount <= 0) return 0;
  if (!Number.isInteger(lastIndex) || lastIndex < 0) return 0;

  const nextIndex = lastIndex + 1;
  return nextIndex < wordCount ? nextIndex : 0;
}
