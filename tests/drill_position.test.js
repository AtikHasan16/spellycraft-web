import assert from "node:assert/strict";
import test from "node:test";
import {
  getDrillPositionStorageKey,
  getNextDrillIndex,
  loadDrillPosition,
  saveDrillPosition,
} from "../src/utils/drillPosition.js";

function createMemoryStorage() {
  const values = new Map();
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
}

test("drill positions persist by drill type, user, and topic", () => {
  const storage = createMemoryStorage();
  saveDrillPosition("flashcard", "user-1", "Academic Words", 4, storage);
  saveDrillPosition("spelling", "user-1", "Academic Words", 2, storage);
  saveDrillPosition("flashcard", "user-2", "Academic Words", 1, storage);

  assert.equal(loadDrillPosition("flashcard", "user-1", "Academic Words", storage), 4);
  assert.equal(loadDrillPosition("spelling", "user-1", "Academic Words", storage), 2);
  assert.equal(loadDrillPosition("flashcard", "user-2", "Academic Words", storage), 1);
  assert.equal(loadDrillPosition("flashcard", "user-1", "Other Topic", storage), null);
  assert.equal(
    getDrillPositionStorageKey("flashcard", "user-1", "Academic Words"),
    "spellycraft-drill-position:v1:flashcard:user-1:Academic%20Words",
  );
});

test("next drill index advances past the saved answer and restarts completed corpora", () => {
  assert.equal(getNextDrillIndex(null, 5), 0);
  assert.equal(getNextDrillIndex(0, 5), 1);
  assert.equal(getNextDrillIndex(3, 5), 4);
  assert.equal(getNextDrillIndex(4, 5), 0);
  assert.equal(getNextDrillIndex(10, 5), 0);
  assert.equal(getNextDrillIndex(0, 0), 0);
});

test("invalid saved drill positions are ignored", () => {
  const storage = createMemoryStorage();
  storage.setItem(
    getDrillPositionStorageKey("spelling", "guest", "Academic Words"),
    "-1",
  );

  assert.equal(loadDrillPosition("spelling", null, "Academic Words", storage), null);
});
