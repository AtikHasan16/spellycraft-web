import assert from "node:assert/strict";
import test from "node:test";
import {
  getSpellingPromptKey,
  syncSpellingInputFocus,
} from "../src/utils/spellingDrillFocus.js";

function createFakeInput() {
  const focusCalls = [];
  return {
    focusCalls,
    focus(options) {
      focusCalls.push(options);
    },
  };
}

test("writing box focuses on initial load and when advancing in normal mode", () => {
  const input = createFakeInput();
  let lastKey = null;

  // Loading state: input not focused yet.
  lastKey = syncSpellingInputFocus({
    input: null,
    promptKey: getSpellingPromptKey(null, 0),
    shouldFocus: false,
    lastFocusedPromptKey: lastKey,
  });
  assert.equal(input.focusCalls.length, 0);

  // Word 1 ready.
  lastKey = syncSpellingInputFocus({
    input,
    promptKey: getSpellingPromptKey({ id: "w1", word: "alpha" }, 0),
    shouldFocus: true,
    lastFocusedPromptKey: lastKey,
  });
  assert.deepEqual(input.focusCalls, [{ preventScroll: true }]);

  // Answered word 1 -> disabled input should not focus.
  lastKey = syncSpellingInputFocus({
    input,
    promptKey: getSpellingPromptKey({ id: "w1", word: "alpha" }, 0),
    shouldFocus: false,
    lastFocusedPromptKey: lastKey,
  });
  assert.equal(lastKey, null);
  assert.equal(input.focusCalls.length, 1);

  // Advanced to word 2.
  syncSpellingInputFocus({
    input,
    promptKey: getSpellingPromptKey({ id: "w2", word: "beta" }, 1),
    shouldFocus: true,
    lastFocusedPromptKey: lastKey,
  });
  assert.deepEqual(input.focusCalls, [
    { preventScroll: true },
    { preventScroll: true },
  ]);
});

test("mistake practice restores focus when a mastered word is removed and the next word reuses index 0", () => {
  const input = createFakeInput();
  let lastKey = null;

  // Mistake 1 at index 0: "alpha".
  lastKey = syncSpellingInputFocus({
    input,
    promptKey: getSpellingPromptKey({ id: "w1", word: "alpha" }, 0),
    shouldFocus: true,
    lastFocusedPromptKey: lastKey,
  });
  assert.equal(input.focusCalls.length, 1);

  // Learner spells "alpha" correctly -> hasAnsweredCurrent becomes true.
  lastKey = syncSpellingInputFocus({
    input,
    promptKey: getSpellingPromptKey({ id: "w1", word: "alpha" }, 0),
    shouldFocus: false,
    lastFocusedPromptKey: lastKey,
  });

  // Clicking Next / ArrowRight removes "alpha"; "beta" shifts into index 0.
  lastKey = syncSpellingInputFocus({
    input,
    promptKey: getSpellingPromptKey({ id: "w2", word: "beta" }, 0),
    shouldFocus: true,
    lastFocusedPromptKey: lastKey,
  });
  assert.equal(input.focusCalls.length, 2);
  assert.equal(lastKey, "0:w2");
});

test("re-renders on the same prompt do not steal Tab focus, and Previous restores focus", () => {
  const input = createFakeInput();
  let lastKey = null;

  const key0 = getSpellingPromptKey({ word: "alpha" }, 0);
  lastKey = syncSpellingInputFocus({
    input,
    promptKey: key0,
    shouldFocus: true,
    lastFocusedPromptKey: lastKey,
  });

  // Typing or tabbing to Reveal / Audio button re-renders with the same promptKey.
  lastKey = syncSpellingInputFocus({
    input,
    promptKey: key0,
    shouldFocus: true,
    lastFocusedPromptKey: lastKey,
  });
  assert.equal(input.focusCalls.length, 1);

  // Navigating to Previous word (index 1 -> index 0) restores focus on the prompt.
  const key1 = getSpellingPromptKey({ word: "beta" }, 1);
  lastKey = syncSpellingInputFocus({
    input,
    promptKey: key1,
    shouldFocus: true,
    lastFocusedPromptKey: lastKey,
  });
  assert.equal(input.focusCalls.length, 2);
  syncSpellingInputFocus({
    input,
    promptKey: key0,
    shouldFocus: true,
    lastFocusedPromptKey: lastKey,
  });
  assert.equal(input.focusCalls.length, 3);
});
