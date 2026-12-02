import {
  countWords,
  sliceParagraphsToTarget,
  splitIntoParagraphs,
} from "../utils/readingSpeed.js";

const FETCH_TIMEOUT_MS = 12_000;

export const ACADEMIC_TOPIC_PRESETS = Object.freeze([
  { id: "science", label: "Natural Science", wikiQuery: "neuroplasticity memory research", scienceQuery: "cognitive memory neuroplasticity" },
  { id: "ecology", label: "Climate & Ecology", wikiQuery: "coral reef ecosystem biodiversity", scienceQuery: "coral reef climate biodiversity" },
  { id: "history", label: "Archaeology & History", wikiQuery: "Mesopotamia urban agriculture history", scienceQuery: "archaeology ancient agriculture paleoclimate" },
  { id: "psychology", label: "Psychology & Language", wikiQuery: "bilingualism cognitive development", scienceQuery: "reading comprehension eye movement fluency" },
  { id: "technology", label: "Energy & Materials", wikiQuery: "photovoltaic solar cell efficiency", scienceQuery: "renewable energy grid storage" },
]);

function cleanWikipediaExtract(rawExtract) {
  if (typeof rawExtract !== "string") return "";
  return rawExtract
    .replace(/^={2,}\s*.*?\s*={2,}$/gm, "")
    .replace(/\[[0-9]+\]/g, "")
    .trim();
}

export async function fetchWikipediaPassage({ query, targetWords = 630, fetchImpl = fetch }) {
  const q = (query || ACADEMIC_TOPIC_PRESETS[0].wikiQuery).trim();
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: q,
    gsrlimit: "6",
    prop: "extracts|info",
    inprop: "url",
    explaintext: "1",
    exsectionformat: "plain",
    origin: "*",
    format: "json",
  });

  const response = await fetchImpl(`https://en.wikipedia.org/w/api.php?${params.toString()}`, {
    signal: typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(FETCH_TIMEOUT_MS) : undefined,
  });
  if (!response.ok) {
    throw new Error("Could not load an article from Wikipedia right now.");
  }
  const data = await response.json();
  const pages = Object.values(data?.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));

  for (const page of pages) {
    const cleaned = cleanWikipediaExtract(page?.extract || "");
    if (!cleaned || /may refer to:/i.test(cleaned.slice(0, 160))) continue;
    const paragraphs = splitIntoParagraphs(cleaned);
    const sliced = sliceParagraphsToTarget(paragraphs, targetWords);
    const wordCount = countWords(sliced.join(" "));
    if (wordCount >= 120) {
      return {
        id: `wiki-${page.pageid || Date.now()}`,
        title: page.title || q,
        source: "wikipedia",
        sourceLabel: "Wikipedia Academic",
        sourceUrl: page.fullurl || `https://en.wikipedia.org/?curid=${page.pageid}`,
        topic: q,
        paragraphs: sliced,
        wordCount,
        cachedAt: new Date().toISOString(),
      };
    }
  }

  throw new Error("No long-form Wikipedia passage matched that topic. Try a broader academic keyword.");
}

function reconstructOpenAlexAbstract(invertedIndex) {
  if (!invertedIndex || typeof invertedIndex !== "object") return "";
  const words = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      words[pos] = word;
    }
  }
  return words.filter(Boolean).join(" ").trim();
}

function stripXmlTags(text) {
  if (typeof text !== "string") return "";
  return text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export async function fetchAcademicSciencePassage({ query, targetWords = 630, fetchImpl = fetch }) {
  const q = (query || ACADEMIC_TOPIC_PRESETS[0].scienceQuery).trim();
  const signal = typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(FETCH_TIMEOUT_MS) : undefined;

  const collectedParagraphs = [];
  let leadTitle = "";
  let leadUrl = "";

  try {
    const epmcUrl = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q)}&format=json&resultType=core&pageSize=8`;
    const res = await fetchImpl(epmcUrl, { signal });
    if (res.ok) {
      const json = await res.json();
      const results = Array.isArray(json?.resultList?.result) ? json.resultList.result : [];
      for (const item of results) {
        const cleanAbs = stripXmlTags(item?.abstractText || "");
        if (countWords(cleanAbs) < 70) continue;
        if (!leadTitle) {
          leadTitle = stripXmlTags(item.title || q);
          leadUrl = item.doi
            ? `https://doi.org/${item.doi}`
            : `https://europepmc.org/article/${item.source || "MED"}/${item.id || ""}`;
        }
        collectedParagraphs.push(cleanAbs);
        if (countWords(collectedParagraphs.join(" ")) >= targetWords) break;
      }
    }
  } catch {
    // Fall through to OpenAlex if Europe PMC fails.
  }

  if (countWords(collectedParagraphs.join(" ")) < Math.min(200, targetWords)) {
    const oaUrl = `https://api.openalex.org/works?search=${encodeURIComponent(q)}&filter=has_abstract:true&per-page=8`;
    const oaRes = await fetchImpl(oaUrl, { signal });
    if (oaRes.ok) {
      const oaJson = await oaRes.json();
      const works = Array.isArray(oaJson?.results) ? oaJson.results : [];
      for (const work of works) {
        const text = reconstructOpenAlexAbstract(work?.abstract_inverted_index);
        if (countWords(text) < 70) continue;
        if (!leadTitle) {
          leadTitle = work.title || q;
          leadUrl = work.doi || work.id || "";
        }
        collectedParagraphs.push(text);
        if (countWords(collectedParagraphs.join(" ")) >= targetWords) break;
      }
    }
  }

  const sliced = sliceParagraphsToTarget(collectedParagraphs, targetWords);
  const wordCount = countWords(sliced.join(" "));
  if (wordCount < 80) {
    throw new Error("Could not find enough scientific article prose for that topic. Try another keyword.");
  }

  return {
    id: `science-${Date.now()}`,
    title: leadTitle || `Scientific Digest: ${q}`,
    source: "science",
    sourceLabel: "Science Research (Europe PMC / OpenAlex)",
    sourceUrl: leadUrl,
    topic: q,
    paragraphs: sliced,
    wordCount,
    cachedAt: new Date().toISOString(),
  };
}

export function buildCustomPassage({ title, rawText }) {
  const paragraphs = splitIntoParagraphs(rawText);
  const wordCount = countWords(paragraphs.join(" "));
  if (paragraphs.length === 0 || wordCount < 10) {
    throw new Error("Paste at least 10 words to start a reading session.");
  }
  return {
    id: `custom-${Date.now()}`,
    title: (title || "Custom Reading Passage").trim(),
    source: "custom",
    sourceLabel: "Custom Passage",
    sourceUrl: "",
    topic: "Custom",
    paragraphs,
    wordCount,
    cachedAt: new Date().toISOString(),
  };
}
