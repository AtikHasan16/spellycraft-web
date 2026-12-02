import assert from "node:assert/strict";
import test from "node:test";
import {
  hasSeenPageFocusGuide,
  markPageFocusGuideSeen,
} from "./focusGuideStorage.js";

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
  };
}

test("tracks first-visit focus guide independently per page and user", () => {
  const storage = createMemoryStorage();
  const pages = ["skills", "flashcard", "spelling", "upload", "grammar"];

  for (const pageKey of pages) {
    assert.equal(hasSeenPageFocusGuide(pageKey, "user-a", storage), false);
  }

  markPageFocusGuideSeen("flashcard", "user-a", storage);
  assert.equal(hasSeenPageFocusGuide("flashcard", "user-a", storage), true);
  assert.equal(hasSeenPageFocusGuide("flashcard", "user-b", storage), false);
  assert.equal(hasSeenPageFocusGuide("spelling", "user-a", storage), false);

  markPageFocusGuideSeen("skills", "user-a", storage);
  assert.equal(hasSeenPageFocusGuide("skills", "user-a", storage), true);
  assert.equal(storage.getItem("spellycraft_skills_focus_guide_v1:user-a"), "true");
});
