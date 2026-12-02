import assert from "node:assert/strict";
import test from "node:test";
import {
  CURATED_GAP_FILL_BANK,
  buildPartialWordParts,
  generateGapFillExercise,
  gradeGapFillAnswers,
  pickCuratedPassage,
} from "./wordGapFillEngine.js";

test("splits words into prefix and missing letters for partial C-test mode", () => {
  const parts = buildPartialWordParts("scientific", "medium");
  assert.equal(parts.prefix + parts.missing, "scientific");
  assert.ok(parts.prefix.length >= 2 && parts.missing.length >= 2);
});

test("generates sentence and paragraph exercises for partial and whole-word modes", () => {
  const partialPara = generateGapFillExercise({
    text: "Developing fluent reading comprehension requires consistent exposure to connected academic prose.",
    scope: "paragraph",
    mode: "partial",
    level: "medium",
  });
  assert.ok(partialPara.gaps.length >= 2);
  assert.ok(partialPara.gaps.every((g) => g.prefix.length > 0 && g.expectedInput.length > 0));
  assert.equal(partialPara.wordBank.length, 0);

  const wholeSentence = generateGapFillExercise({
    text: "Although initial surveys suggested rapid improvement, subsequent trials revealed limitations. Another sentence follows here.",
    scope: "sentence",
    mode: "whole",
    level: "basic",
  });
  assert.ok(wholeSentence.gaps.length >= 1 && wholeSentence.gaps.length <= 2);
  assert.equal(wholeSentence.wordBank.length, wholeSentence.gaps.length);
  assert.ok(wholeSentence.gaps.every((g) => g.prefix === ""));
});

test("grades partial and whole-word answers case-insensitively", () => {
  const exercise = generateGapFillExercise({
    text: "Healthy sleep habits support steady academic learning.",
    scope: "sentence",
    mode: "whole",
    level: "basic",
  });
  const inputs = {};
  exercise.gaps.forEach((g, idx) => {
    inputs[g.id] = idx === 0 ? g.expectedInput.toUpperCase() : "wrongword";
  });

  const graded = gradeGapFillAnswers(exercise.gaps, inputs);
  assert.equal(graded.correctCount, 1);
  assert.equal(graded.totalGaps, exercise.gaps.length);
});

test("keeps opening sentence intact on multi-sentence paragraphs and cycles curated prompts", () => {
  const passage = CURATED_GAP_FILL_BANK.medium.paragraph[0];
  const exercise = generateGapFillExercise({
    ...passage,
    scope: "paragraph",
    mode: "partial",
    level: "medium",
  });
  const firstSentenceWordCount = passage.text.split(/(?<=[.!?])\s+/)[0].split(/\s+/).length;
  assert.ok(exercise.gaps.length >= 2);
  assert.ok(exercise.gaps.every((gap) => gap.tokenIndex >= firstSentenceWordCount));

  const nextPassage = pickCuratedPassage("medium", "paragraph", passage.id);
  assert.notEqual(nextPassage.id, passage.id);
});
