const GUIDE_KEY_PREFIX = "spellycraft_focus_guide_v1";
const LEGACY_SKILLS_KEY_PREFIX = "spellycraft_skills_focus_guide_v1";

function getSafeStorage(storageOverride) {
  if (storageOverride) return storageOverride;
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

function getGuideKey(pageKey, userId) {
  const scope = userId || "guest";
  if (pageKey === "skills") {
    return `${LEGACY_SKILLS_KEY_PREFIX}:${scope}`;
  }
  return `${GUIDE_KEY_PREFIX}:${pageKey}:${scope}`;
}

export function hasSeenPageFocusGuide(pageKey, userId, storageOverride) {
  const storage = getSafeStorage(storageOverride);
  if (!storage || !pageKey) return false;
  try {
    return storage.getItem(getGuideKey(pageKey, userId)) === "true";
  } catch {
    return false;
  }
}

export function markPageFocusGuideSeen(pageKey, userId, storageOverride) {
  const storage = getSafeStorage(storageOverride);
  if (!storage || !pageKey) return;
  try {
    storage.setItem(getGuideKey(pageKey, userId), "true");
  } catch {
    // Ignore storage quota errors cleanly.
  }
}
