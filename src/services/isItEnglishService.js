import apiClient from "./apiClient";
import { lookupFreeDictionaryWord } from "./dictionaryService";
import { fetchWikipediaPassage, ACADEMIC_TOPIC_PRESETS } from "./readingPassageService";
import {
  buildIsItEnglishDeck,
  generateConfusableCandidate,
} from "../utils/isItEnglishEngine";
import { secureShuffle } from "../utils/cryptoRandom";

const MAX_EXTERNAL_REAL_WORDS = 30;
const MAX_VERIFIED_FAKES = 8;

function extractAcademicWordsFromText(text) {
  if (typeof text !== "string") return [];
  const matches = text.match(/\b[a-z]{5,15}\b/g) || [];
  return Array.from(new Set(matches.map((w) => w.toLowerCase())));
}

async function fetchExternalRealWords(intensity) {
  const realWords = [];

  try {
    const res = await apiClient.get("/vocabulary", {
      params: { page: 1, pageSize: 120 },
    });
    const rows = Array.isArray(res?.data?.data) ? res.data.data : [];
    for (const row of rows) {
      const clean = String(row?.word || "").trim().toLowerCase();
      if (/^[a-z]{5,16}$/.test(clean)) {
        realWords.push(clean);
      }
    }
  } catch {
    // Fallback to curated / Wikipedia words cleanly.
  }

  try {
    const preset = secureShuffle([...ACADEMIC_TOPIC_PRESETS])[0];
    const wiki = await fetchWikipediaPassage({
      query: preset.wikiQuery,
      targetWords: 220,
    });
    realWords.push(...extractAcademicWordsFromText(wiki.paragraphs.join(" ")));
  } catch {
    // Optional live API enrichment; curated words guarantee offline readiness.
  }

  const filtered = Array.from(new Set(realWords)).filter((word) => {
    if (intensity === "basic") return word.length >= 5 && word.length <= 8;
    if (intensity === "medium") return word.length >= 6 && word.length <= 11;
    return word.length >= 7 && word.length <= 16;
  });

  return secureShuffle(filtered).slice(0, MAX_EXTERNAL_REAL_WORDS);
}

async function verifyConfusableFakeCandidates(realWords) {
  const candidates = secureShuffle([...realWords])
    .slice(0, 12)
    .map((word) => generateConfusableCandidate(word))
    .filter(Boolean);

  const uniqueCandidates = Array.from(new Set(candidates)).slice(0, MAX_VERIFIED_FAKES);
  if (uniqueCandidates.length === 0) return [];

  const checks = await Promise.allSettled(
    uniqueCandidates.map(async (candidate) => {
      const result = await lookupFreeDictionaryWord(candidate, "en");
      // Only accept if Free Dictionary API explicitly confirmed 404 (not in dictionary)
      if (!result.found && /No dictionary entry found/i.test(result.error || "")) {
        return candidate;
      }
      return null;
    }),
  );

  return checks
    .filter((res) => res.status === "fulfilled" && Boolean(res.value))
    .map((res) => res.value);
}

export async function createDynamicIsItEnglishDeck({ quantity = 18, intensity = "medium" }) {
  const externalRealWords = await fetchExternalRealWords(intensity);
  const verifiedFakeWords = await verifyConfusableFakeCandidates(externalRealWords);

  return buildIsItEnglishDeck({
    quantity,
    intensity,
    externalRealWords,
    verifiedFakeWords,
  });
}
