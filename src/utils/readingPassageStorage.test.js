import assert from "node:assert/strict";
import test from "node:test";
import {
  loadCachedPassages,
  loadReadingPreferences,
  removeCachedPassage,
  savePassageToCache,
  saveReadingPreferences,
} from "./readingPassageStorage.js";

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  };
}

test("saves, deduplicates, caps at 20, and removes cached passages", () => {
  const storage = createMemoryStorage();
  for (let i = 1; i <= 22; i += 1) {
    savePassageToCache(
      "user-1",
      {
        id: `p-${i}`,
        title: `Article ${i}`,
        source: "wikipedia",
        paragraphs: ["Sample academic paragraph with enough words to cache."],
      },
      storage,
    );
  }

  const loaded = loadCachedPassages("user-1", storage);
  assert.equal(loaded.length, 20);
  assert.equal(loaded[0].title, "Article 22");

  const afterRemove = removeCachedPassage("user-1", "p-22", storage);
  assert.equal(afterRemove.length, 19);
  assert.equal(afterRemove[0].title, "Article 21");
});

test("persists clamped reading preferences per user", () => {
  const storage = createMemoryStorage();
  const defaults = loadReadingPreferences("user-2", storage);
  assert.deepEqual(defaults, {
    minutes: 3,
    targetWpm: 210,
    pacerEnabled: true,
    readingZoom: 100,
    rightSidebarWidth: 360,
    rightSidebarOpen: true,
  });

  saveReadingPreferences(
    "user-2",
    {
      minutes: 99,
      targetWpm: 300,
      pacerEnabled: false,
      readingZoom: 220,
      rightSidebarWidth: 900,
      rightSidebarOpen: false,
    },
    storage,
  );
  assert.deepEqual(loadReadingPreferences("user-2", storage), {
    minutes: 10,
    targetWpm: 260,
    pacerEnabled: false,
    readingZoom: 160,
    rightSidebarWidth: 560,
    rightSidebarOpen: false,
  });

  saveReadingPreferences("user-2", { readingZoom: 40, rightSidebarWidth: 100 }, storage);
  const minClamped = loadReadingPreferences("user-2", storage);
  assert.equal(minClamped.readingZoom, 80);
  assert.equal(minClamped.rightSidebarWidth, 280);
  assert.equal(minClamped.rightSidebarOpen, true);
});
