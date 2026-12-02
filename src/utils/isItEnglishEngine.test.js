import assert from "node:assert/strict";
import test from "node:test";
import {
  buildIsItEnglishDeck,
  computeAutoTimeSeconds,
  CONFUSABLE_PSEUDOWORDS,
  CURATED_REAL_WORDS,
  generateConfusableCandidate,
} from "./isItEnglishEngine.js";

test("auto-calculates timer from word quantity and intensity", () => {
  assert.equal(computeAutoTimeSeconds(10, "basic"), 50);
  assert.equal(computeAutoTimeSeconds(18, "medium"), 72);
  assert.equal(computeAutoTimeSeconds(25, "advanced"), 75);
});

test("builds a balanced shuffled deck with disjoint real and fake words", () => {
  const deck = buildIsItEnglishDeck({
    quantity: 18,
    intensity: "advanced",
    externalRealWords: ["empirical", "cognitive", "resilience"],
    verifiedFakeWords: ["cognitve", "empiricle"],
  });

  assert.equal(deck.length, 18);
  const realCount = deck.filter((item) => item.isEnglish).length;
  const fakeCount = deck.filter((item) => !item.isEnglish).length;
  assert.equal(realCount, 9);
  assert.equal(fakeCount, 9);

  const realSet = new Set(Object.values(CURATED_REAL_WORDS).flat());
  for (const item of deck) {
    if (!item.isEnglish) {
      assert.equal(realSet.has(item.word), false);
    }
  }
});

test("curated pseudowords never overlap curated real words and confusable generator mutates cleanly", () => {
  const realSet = new Set(Object.values(CURATED_REAL_WORDS).flat());
  for (const list of Object.values(CONFUSABLE_PSEUDOWORDS)) {
    for (const fake of list) {
      assert.equal(realSet.has(fake.toLowerCase()), false, `Unexpected real word in fake list: ${fake}`);
    }
  }

  const mutated = generateConfusableCandidate("evidence");
  assert.ok(mutated.length > 0 && mutated !== "evidence");
});
