import { secureShuffle } from "./cryptoRandom.js";

export const GAP_FILL_LEVELS = Object.freeze({
  basic: {
    id: "basic",
    label: "Basic",
    gapRatio: 0.2,
    minWordLength: 4,
    secondsPerGap: 18,
    prefixMin: 2,
  },
  medium: {
    id: "medium",
    label: "Medium",
    gapRatio: 0.3,
    minWordLength: 5,
    secondsPerGap: 14,
    prefixMin: 2,
  },
  advanced: {
    id: "advanced",
    label: "Advanced",
    gapRatio: 0.4,
    minWordLength: 5,
    secondsPerGap: 11,
    prefixMin: 1,
  },
});

export const CURATED_GAP_FILL_BANK = Object.freeze({
  basic: {
    sentence: [
      {
        id: "b-s-1",
        title: "Daily Study Routine",
        text: "Reading one short paragraph every morning helps students build steady focus and confidence.",
      },
      {
        id: "b-s-2",
        title: "Library Resources",
        text: "Modern libraries offer digital journals and quiet spaces where learners can prepare for exams.",
      },
      {
        id: "b-s-3",
        title: "Urban Parks",
        text: "Public gardens provide clean air and calm walking paths for busy city residents.",
      },
    ],
    paragraph: [
      {
        id: "b-p-1",
        title: "Sleep and Memory",
        text: "Healthy sleep habits play an important role in daily learning. When students rest well at night, their brains organize new words and concepts more clearly. Skipping rest before an exam often slows reading speed and weakens concentration the next morning.",
      },
      {
        id: "b-p-2",
        title: "Solar Energy Growth",
        text: "Many coastal towns now install solar panels on school roofs to reduce electricity costs. Bright sunlight during summer months generates clean power for classrooms and computers. Local engineers also teach students how energy storage batteries operate safely.",
      },
    ],
  },
  medium: {
    sentence: [
      {
        id: "m-s-1",
        title: "Academic Evidence",
        text: "Although initial surveys suggested rapid improvement, subsequent trials revealed several methodological limitations.",
      },
      {
        id: "m-s-2",
        title: "Coastal Conservation",
        text: "Researchers observed that restoring mangrove forests significantly reduces shoreline erosion during seasonal storms.",
      },
      {
        id: "m-s-3",
        title: "Bilingual Processing",
        text: "Frequent switching between two languages strengthens executive attention and enhances flexible problem solving.",
      },
    ],
    paragraph: [
      {
        id: "m-p-1",
        title: "Repeated Reading Fluency",
        text: "Developing fluent reading comprehension requires consistent exposure to connected academic prose rather than isolated scanning. When learners decode unfamiliar vocabulary before re-reading a passage under gentle time pressure, eye fixations become smoother and regression drops sharply. Over two weeks of structured practice, comprehension accuracy remains stable even as reading pace doubles.",
      },
      {
        id: "m-p-2",
        title: "Urban Microclimates",
        text: "Dense concrete buildings absorb solar radiation throughout the afternoon and release stored heat slowly after sunset. Consequently, metropolitan neighborhoods frequently record higher nighttime temperatures than surrounding rural farmland. Planners counter this thermal imbalance by expanding tree canopies and installing reflective roofing materials.",
      },
    ],
  },
  advanced: {
    sentence: [
      {
        id: "a-s-1",
        title: "Empirical Nuance",
        text: "Notwithstanding the persuasive rhetoric of early proponents, empirical evidence remained equivocal across longitudinal cohorts.",
      },
      {
        id: "a-s-2",
        title: "Architectural Preservation",
        text: "Conservationists must reconcile authentic structural preservation with stringent contemporary seismic regulations.",
      },
      {
        id: "a-s-3",
        title: "Epistemic Bias",
        text: "Confirmation bias subtly distorts hypothesis evaluation whenever ambiguous data appear consistent with prior expectations.",
      },
    ],
    paragraph: [
      {
        id: "a-p-1",
        title: "Paleoclimate Proxies",
        text: "Reconstructing ancient atmospheric fluctuations demands meticulous calibration of indirect geological proxies, including glacial ice cores and marine sediment layers. Because instrumental weather records span barely two centuries, climatologists corroborate isotopic ratios against historical botanical archives to distinguish transient anomalies from sustained planetary shifts. Any discrepancy between regional datasets prompts rigorous re-examination of underlying chronological assumptions.",
      },
      {
        id: "a-p-2",
        title: "Cognitive Load Theory",
        text: "Instructional designers emphasize that working memory possesses a strictly bounded capacity when processing novel syntactic structures. Extraneous visual clutter fragments attention and impedes schema acquisition, whereas coherent scaffolding channels cognitive effort toward deeper semantic integration. Once foundational lexical patterns become automatic, learners allocate surplus mental bandwidth to critical synthesis.",
      },
    ],
  },
});

const STOP_WORDS = new Set([
  "about", "after", "again", "among", "because", "before", "being", "below", "between",
  "could", "every", "first", "found", "great", "other", "should", "since", "still",
  "their", "there", "these", "thing", "those", "through", "under", "until", "where",
  "which", "while", "would", "without", "within", "during", "often", "many", "some",
]);

export function buildPartialWordParts(word, level = "medium") {
  const clean = String(word || "").trim();
  const cfg = GAP_FILL_LEVELS[level] || GAP_FILL_LEVELS.medium;
  const minPrefix = cfg.prefixMin || 2;
  const keepLength = Math.min(
    Math.max(minPrefix, Math.floor(clean.length * 0.42)),
    clean.length - 2,
  );
  return {
    prefix: clean.slice(0, keepLength),
    missing: clean.slice(keepLength),
  };
}

export function computeGapFillTimerSeconds(gapCount, level = "medium") {
  const cfg = GAP_FILL_LEVELS[level] || GAP_FILL_LEVELS.medium;
  return Math.min(600, Math.max(30, gapCount * cfg.secondsPerGap));
}

export function pickCuratedPassage(level = "medium", scope = "paragraph", excludeId = null) {
  const bank =
    CURATED_GAP_FILL_BANK[level]?.[scope] || CURATED_GAP_FILL_BANK.medium.paragraph;
  const filtered = excludeId && bank.length > 1
    ? bank.filter((item) => item.id !== excludeId)
    : bank;
  return secureShuffle([...filtered])[0];
}

export function generateGapFillExercise({
  id = "",
  text,
  title = "Academic Gap Fill",
  scope = "paragraph",
  mode = "partial",
  level = "medium",
} = {}) {
  const cfg = GAP_FILL_LEVELS[level] || GAP_FILL_LEVELS.medium;
  let workingText = String(text || "").replace(/\s+/g, " ").trim();
  const sentences = workingText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (scope === "sentence") {
    const validSentences = sentences.filter((s) => s.split(/\s+/).length >= 7);
    if (validSentences.length > 0) {
      workingText = validSentences[0];
    }
  }

  // Keep the opening sentence intact as context on multi-sentence paragraphs.
  const leadTokenCount =
    scope === "paragraph" && sentences.length >= 2
      ? sentences[0].split(/\s+/).filter(Boolean).length
      : 0;

  const rawTokens = workingText.split(/\s+/).filter(Boolean);
  const candidates = [];

  rawTokens.forEach((raw, tokenIndex) => {
    if (tokenIndex < leadTokenCount) return;
    const match = raw.match(/^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/);
    if (!match) return;
    const [, leading, core, trailing] = match;
    if (core.length < cfg.minWordLength) return;
    if (level !== "basic" && STOP_WORDS.has(core.toLowerCase())) return;
    candidates.push({ tokenIndex, leading, core, trailing });
  });

  const maxGaps = scope === "sentence" ? (level === "basic" ? 2 : 3) : 10;
  const desiredCount = Math.min(
    maxGaps,
    Math.max(1, Math.round(candidates.length * cfg.gapRatio)),
  );

  // Evenly space gap selections across the text so gaps don't clump together
  const chosenTokenIndices = new Set();
  if (candidates.length > 0) {
    const step = Math.max(1, Math.floor(candidates.length / desiredCount));
    for (let i = 0; i < candidates.length && chosenTokenIndices.size < desiredCount; i += step) {
      chosenTokenIndices.add(candidates[i].tokenIndex);
    }
  }

  const gaps = [];
  const tokens = rawTokens.map((raw, tokenIndex) => {
    const match = raw.match(/^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/);
    if (!match || !chosenTokenIndices.has(tokenIndex)) {
      return { tokenIndex, isGap: false, raw };
    }
    const [, leading, core, trailing] = match;
    const gapId = `gap-${gaps.length}`;
    const partial = buildPartialWordParts(core, level);
    const gapItem = {
      id: gapId,
      tokenIndex,
      fullWord: core,
      prefix: mode === "partial" ? partial.prefix : "",
      expectedInput: mode === "partial" ? partial.missing : core,
    };
    gaps.push(gapItem);
    return {
      tokenIndex,
      isGap: true,
      gapId,
      leading,
      trailing,
      prefix: gapItem.prefix,
      expectedInput: gapItem.expectedInput,
      fullWord: core,
    };
  });

  const wordBank =
    mode === "whole"
      ? secureShuffle(gaps.map((g) => g.fullWord))
      : [];

  return {
    sourceId: id,
    title,
    scope,
    mode,
    level,
    tokens,
    gaps,
    wordBank,
    timerSeconds: computeGapFillTimerSeconds(gaps.length, level),
  };
}

export function gradeGapFillAnswers(gaps = [], userInputs = {}) {
  const results = gaps.map((gap) => {
    const entered = String(userInputs[gap.id] || "").trim();
    const isCorrect = entered.toLowerCase() === gap.expectedInput.toLowerCase();
    return {
      id: gap.id,
      entered,
      expectedInput: gap.expectedInput,
      fullWord: gap.fullWord,
      prefix: gap.prefix,
      isCorrect,
    };
  });

  const correctCount = results.filter((r) => r.isCorrect).length;
  return {
    correctCount,
    totalGaps: results.length,
    results,
  };
}
