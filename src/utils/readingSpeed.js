export const DEFAULT_PRACTICE_MINUTES = 3;
export const MIN_PRACTICE_MINUTES = 1;
export const MAX_PRACTICE_MINUTES = 10;
export const MIN_TIMER_SECONDS = 15;
export const MAX_TIMER_SECONDS = 600;
export const DEFAULT_IELTS_WPM = 210;
export const MIN_IELTS_WPM = 150;
export const MAX_IELTS_WPM = 260;

const WORD_CHAR_PATTERN = /[\p{L}\p{N}]/u;

export function countWords(text) {
  if (typeof text !== "string") return 0;
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function clampPracticeMinutes(minutes) {
  const parsed = Number.parseInt(minutes, 10);
  if (!Number.isFinite(parsed)) return DEFAULT_PRACTICE_MINUTES;
  return Math.min(MAX_PRACTICE_MINUTES, Math.max(MIN_PRACTICE_MINUTES, parsed));
}

export function clampTargetWpm(wpm) {
  const parsed = Number.parseInt(wpm, 10);
  if (!Number.isFinite(parsed)) return DEFAULT_IELTS_WPM;
  return Math.min(MAX_IELTS_WPM, Math.max(MIN_IELTS_WPM, parsed));
}

export function computeTargetWordCount(minutes, wpm = DEFAULT_IELTS_WPM) {
  return clampPracticeMinutes(minutes) * clampTargetWpm(wpm);
}

export function computeSpeedGlideSeconds(wordCount, wpm = DEFAULT_IELTS_WPM) {
  const words = Math.max(0, Number(wordCount) || 0);
  if (words === 0) return 0;
  const rawSeconds = Math.round((words / clampTargetWpm(wpm)) * 60);
  return Math.min(MAX_TIMER_SECONDS, Math.max(MIN_TIMER_SECONDS, rawSeconds));
}

export function formatDurationClock(totalSeconds) {
  const safe = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function splitIntoParagraphs(rawText) {
  if (typeof rawText !== "string") return [];
  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];
  const blocks = normalized
    .split(/\n\s*\n+/)
    .map((block) => block.replace(/\s+/g, " ").trim())
    .filter((block) => countWords(block) >= 8);
  if (blocks.length > 0) return blocks;
  return normalized
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function trimParagraphAtSentenceBoundary(paragraph, targetWords) {
  const sentences = paragraph
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (sentences.length <= 1) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length <= Math.round(targetWords * 1.25)) return paragraph;
    return `${words.slice(0, targetWords).join(" ")}…`;
  }
  const chosen = [];
  let count = 0;
  for (const sentence of sentences) {
    const sentenceWords = countWords(sentence);
    if (chosen.length > 0 && count + sentenceWords > targetWords * 1.15) break;
    chosen.push(sentence);
    count += sentenceWords;
    if (count >= targetWords) break;
  }
  return chosen.join(" ");
}

export function sliceParagraphsToTarget(paragraphs, targetWords) {
  if (!Array.isArray(paragraphs) || paragraphs.length === 0) return [];
  const goal = Math.max(60, Number(targetWords) || DEFAULT_PRACTICE_MINUTES * DEFAULT_IELTS_WPM);
  const selected = [];
  let total = 0;

  for (const paragraph of paragraphs) {
    const clean = typeof paragraph === "string" ? paragraph.trim() : "";
    if (!clean) continue;
    const words = countWords(clean);
    if (words === 0) continue;

    if (selected.length === 0) {
      if (words > goal * 1.35) {
        selected.push(trimParagraphAtSentenceBoundary(clean, goal));
        break;
      }
      selected.push(clean);
      total += words;
      if (total >= goal * 0.9) break;
      continue;
    }

    if (total + words > goal * 1.2) {
      if (total < goal * 0.65) {
        selected.push(trimParagraphAtSentenceBoundary(clean, goal - total));
      }
      break;
    }

    selected.push(clean);
    total += words;
    if (total >= goal * 0.92) break;
  }

  return selected;
}

export function cleanLookupWord(rawToken) {
  if (typeof rawToken !== "string") return "";
  return rawToken
    .trim()
    .replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "")
    .replace(/['’]s$/i, "")
    .trim();
}

export function tokenizeParagraphWords(paragraph) {
  if (typeof paragraph !== "string" || !paragraph.trim()) return [];
  const sentences = paragraph
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const tokens = [];
  let wordIndex = 0;

  sentences.forEach((sentence, sentenceIndex) => {
    const parts = sentence.split(/\s+/).filter(Boolean);
    parts.forEach((raw) => {
      const match = raw.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u);
      const leading = match?.[1] || "";
      const core = match?.[2] || raw;
      const trailing = match?.[3] || "";
      const cleanWord = cleanLookupWord(core);
      const isSelectable = Boolean(cleanWord) && WORD_CHAR_PATTERN.test(cleanWord) && /[A-Za-z]/.test(cleanWord);
      tokens.push({
        tokenIndex: tokens.length,
        wordIndex: isSelectable ? wordIndex++ : -1,
        raw,
        leading,
        core,
        trailing,
        cleanWord,
        normalizedWord: cleanWord.toLowerCase(),
        sentenceIndex,
        contextSentence: sentence,
        isSelectable,
      });
    });
  });

  return tokens;
}

export function buildChunkRanges(tokens, chunkSize = 3) {
  const safeSize = Math.min(4, Math.max(3, Number(chunkSize) || 3));
  const selectable = (Array.isArray(tokens) ? tokens : []).filter((t) => t.isSelectable);
  const chunks = [];
  for (let i = 0; i < selectable.length; i += safeSize) {
    const slice = selectable.slice(i, i + safeSize);
    chunks.push({
      chunkIndex: chunks.length,
      startWordIndex: slice[0].wordIndex,
      endWordIndex: slice[slice.length - 1].wordIndex,
      wordCount: slice.length,
    });
  }
  return chunks;
}
