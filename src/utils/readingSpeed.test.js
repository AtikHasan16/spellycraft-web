import assert from "node:assert/strict";
import test from "node:test";
import {
  buildChunkRanges,
  clampPracticeMinutes,
  computeSpeedGlideSeconds,
  computeTargetWordCount,
  countWords,
  formatDurationClock,
  MAX_TIMER_SECONDS,
  sliceParagraphsToTarget,
  tokenizeParagraphWords,
} from "./readingSpeed.js";

test("clamps practice minutes between 1 and 10 with default 3", () => {
  assert.equal(clampPracticeMinutes(undefined), 3);
  assert.equal(clampPracticeMinutes(0), 1);
  assert.equal(clampPracticeMinutes(15), 10);
  assert.equal(clampPracticeMinutes(5), 5);
});

test("calculates target words and Pass 3 countdown capped at 10 minutes", () => {
  assert.equal(computeTargetWordCount(3, 210), 630);
  assert.equal(computeSpeedGlideSeconds(630, 210), 180);
  assert.equal(computeSpeedGlideSeconds(105, 210), 30);
  assert.equal(computeSpeedGlideSeconds(20, 210), 15);
  assert.equal(computeSpeedGlideSeconds(5000, 200), MAX_TIMER_SECONDS);
  assert.equal(formatDurationClock(185), "03:05");
});

test("slices paragraphs cleanly near target word count", () => {
  const p1 = Array.from({ length: 180 }, () => "word").join(" ");
  const p2 = Array.from({ length: 180 }, () => "text").join(" ");
  const p3 = Array.from({ length: 180 }, () => "prose").join(" ");
  const sliced = sliceParagraphsToTarget([p1, p2, p3], 360);
  assert.equal(sliced.length, 2);
  assert.equal(countWords(sliced.join(" ")), 360);
});

test("tokenizes paragraph words with context sentences and 3-word chunks", () => {
  const tokens = tokenizeParagraphWords("Cognitive fluency grows quickly. Reading daily helps.");
  const selectable = tokens.filter((t) => t.isSelectable);
  assert.equal(selectable.length, 7);
  assert.equal(selectable[0].cleanWord, "Cognitive");
  assert.equal(selectable[0].contextSentence, "Cognitive fluency grows quickly.");
  assert.equal(selectable[4].cleanWord, "Reading");
  assert.equal(selectable[4].contextSentence, "Reading daily helps.");

  const chunks = buildChunkRanges(tokens, 3);
  assert.equal(chunks.length, 3);
  assert.deepEqual(chunks[0], {
    chunkIndex: 0,
    startWordIndex: 0,
    endWordIndex: 2,
    wordCount: 3,
  });
});
