import assert from "node:assert/strict";
import test from "node:test";
import {
  lookupFreeDictionaryWord,
  lookupNativeTranslationFallback,
  normalizeFreeDictionaryResponse,
} from "./dictionaryService.js";

test("normalizes Free Dictionary API payload with IPA, definitions, synonyms, antonyms, and translations", () => {
  const payload = {
    word: "ubiquitous",
    entries: [
      {
        language: { code: "en", name: "English" },
        partOfSpeech: "adjective",
        pronunciations: [{ type: "ipa", text: "/juːˈbɪk.wɪ.təs/" }],
        synonyms: ["omnipresent", "pervasive"],
        antonyms: ["rare"],
        senses: [
          {
            definition: "Being present everywhere at once.",
            examples: ["Smartphones have become ubiquitous."],
            synonyms: ["universal"],
            antonyms: ["scarce"],
            translations: [
              { language: { code: "bn", name: "Bangla" }, word: "সর্বব্যাপী" },
              { language: { code: "es", name: "Spanish" }, word: "ubicuo" },
            ],
          },
        ],
      },
    ],
    source: { url: "https://en.wiktionary.org/wiki/ubiquitous" },
  };

  const result = normalizeFreeDictionaryResponse(payload, "ubiquitous", "bn");
  assert.equal(result.found, true);
  assert.equal(result.word, "ubiquitous");
  assert.equal(result.partOfSpeech, "adjective");
  assert.equal(result.ipa, "/juːˈbɪk.wɪ.təs/");
  assert.equal(result.englishMeaning, "Being present everywhere at once.");
  assert.equal(result.preferredMeaning, "সর্বব্যাপী");
  assert.deepEqual(result.synonyms, ["omnipresent", "pervasive", "universal"]);
  assert.deepEqual(result.antonyms, ["rare", "scarce"]);
});

test("handles invalid input and 404 responses cleanly", async () => {
  const invalid = await lookupFreeDictionaryWord("1234", "en");
  assert.equal(invalid.found, false);

  const notFound = await lookupFreeDictionaryWord("nonexistentxyz", "en", async () => ({
    ok: false,
    status: 404,
  }));
  assert.equal(notFound.found, false);
  assert.match(notFound.error, /No dictionary entry found/i);
});

test("looks up native translation fallback via MyMemory cleanly", async () => {
  let requestedUrl = "";
  const translated = await lookupNativeTranslationFallback("implicit", "bn", async (url) => {
    requestedUrl = url;
    return {
      ok: true,
      async json() {
        return {
          responseStatus: 200,
          responseData: { translatedText: "অন্তর্নিহিত" },
        };
      },
    };
  });
  assert.match(requestedUrl, /langpair=en%7Cbn/);
  assert.equal(translated, "অন্তর্নিহিত");
});
