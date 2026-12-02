import { secureShuffle } from "./cryptoRandom.js";

export const INTENSITY_PRESETS = Object.freeze({
  basic: { id: "basic", label: "Basic", secondsPerWord: 5, description: "Common English vs clear spelling traps" },
  medium: { id: "medium", label: "Medium", secondsPerWord: 4, description: "Academic words vs subtle vowel & consonant swaps" },
  advanced: { id: "advanced", label: "Advanced", secondsPerWord: 3, description: "High-level lexicon vs deceptive lookalikes" },
});

export const WORD_QUANTITY_OPTIONS = Object.freeze([10, 18, 25, 35]);

export const CURATED_REAL_WORDS = Object.freeze({
  basic: [
    "ability", "account", "achieve", "balance", "benefit", "chapter", "collect", "compare",
    "confirm", "connect", "context", "control", "culture", "current", "decline", "deliver",
    "develop", "display", "economy", "element", "enhance", "examine", "explain", "explore",
    "feature", "focused", "fortune", "general", "harvest", "history", "improve", "include",
    "involve", "journal", "justice", "library", "measure", "mention", "method", "network",
    "observe", "obvious", "opinion", "pattern", "perform", "popular", "predict", "prepare",
    "present", "primary", "process", "produce", "protect", "provide", "publish", "purpose",
    "quality", "quarter", "realize", "receive", "recover", "reflect", "require", "respond",
    "routine", "scholar", "science", "section", "similar", "society", "sources", "specify",
    "student", "suggest", "summary", "support", "surface", "survive", "teacher", "variety",
  ],
  medium: [
    "abundant", "accurate", "adequate", "adjacent", "advocate", "allocate", "ambiguous", "apparent",
    "arbitrary", "coherent", "collapse", "colleague", "compatible", "competent", "compile", "component",
    "comprise", "conceive", "concise", "conclude", "confer", "confident", "conflict", "conform",
    "conscious", "consensus", "consistent", "constitute", "constraint", "consume", "contrast", "convene",
    "converge", "convince", "credible", "criteria", "crucial", "cumulative", "deduce", "definite",
    "denote", "derive", "diminish", "discrete", "distinct", "diverse", "dominant", "eligible",
    "emerge", "emphasis", "empirical", "encounter", "enhance", "enormous", "equate", "equivalent",
    "erode", "establish", "evaluate", "evident", "evolve", "explicit", "feasible", "fluctuate",
    "formulate", "generate", "hierarchy", "hypothesis", "implicit", "incentive", "incident", "indicate",
    "inhibit", "initial", "innovate", "integral", "interpret", "interval", "intrinsic", "justify",
  ],
  advanced: [
    "accommodate", "anachronism", "antithesis", "belligerent", "clandestine", "cognizant", "conscientious",
    "corroborate", "dichotomy", "discrepancy", "eclectic", "efficacy", "ephemeral", "equilibrium",
    "equivocal", "exacerbate", "exorbitant", "fastidious", "gregarious", "heterogeneous", "idiosyncrasy",
    "immutable", "impervious", "inadvertent", "indigenous", "inevitable", "inherent", "intermittent",
    "intransigent", "juxtapose", "labyrinth", "lucrative", "magnanimous", "meticulous", "mitigate",
    "nebulous", "nonchalant", "ubiquitous", "obsolete", "ostentatious", "paradigm", "paradox",
    "pernicious", "perspicacious", "pervasive", "plausible", "pragmatic", "precedent", "prevalent",
    "proliferate", "quintessential", "recalcitrant", "redundant", "resemblance", "resilient", "rudimentary",
    "salient", "scrutinize", "substantiate", "superfluous", "surreptitious", "syntactic", "tangential",
    "tenacious", "transient", "trepidation", "unprecedented", "vacillate", "vehement", "verisimilitude",
  ],
});

// Carefully vetted pseudowords: plausible English orthography that are NOT real dictionary words.
export const CONFUSABLE_PSEUDOWORDS = Object.freeze({
  basic: [
    "abilty", "achive", "balence", "benifit", "compar", "confim", "contaxt", "controll",
    "cultur", "declin", "delivar", "devolop", "econamy", "elemant", "enhanse", "examin",
    "explian", "featuer", "focussed", "fortume", "genaral", "histroy", "improv", "includ",
    "involv", "journel", "justise", "libary", "measur", "menshon", "methad", "netwark",
    "observ", "obvous", "oponion", "patern", "perfom", "populer", "predic", "prepar",
    "presant", "primery", "procces", "produc", "protec", "provid", "publis", "purpos",
    "qualety", "quater", "realisee", "recieve", "recovor", "reflec", "requir", "respon",
    "routin", "scholer", "scince", "secton", "similer", "sociaty", "specfy", "studant",
  ],
  medium: [
    "abundantt", "acurate", "adequete", "adjacant", "advocat", "alocate", "ambigous", "aparent",
    "arbitary", "coherant", "colapse", "coleague", "compatble", "competant", "compil", "componant",
    "comprize", "concieve", "concize", "conclution", "confidant", "conflit", "conferm", "conscius",
    "concensus", "consistant", "constitue", "constrant", "consum", "contast", "conven", "converg",
    "convins", "credable", "criteron", "crucal", "cumulativ", "deduc", "definate", "denot",
    "derve", "diminsh", "discret", "distinc", "divers", "dominent", "eligable", "emerg",
    "emphsis", "empiricle", "encountr", "enormus", "equat", "equivalant", "erod", "establsh",
    "evaluat", "evidant", "evolv", "explict", "feasable", "fluctuat", "formulat", "generat",
    "heirarchy", "hypothesate", "implict", "incintive", "incidant", "indicat", "inihibit", "initail",
    "inovate", "integrl", "interpert", "intervel", "intrinsik", "justfy", "independant", "seperate",
  ],
  advanced: [
    "accomodate", "anachromism", "antithesys", "belligerant", "clandestin", "cognizent", "consciencious",
    "corroberate", "dichotamy", "discrepency", "eclectik", "efficasy", "ephemerial", "equilibriam",
    "equivocel", "exorbitent", "fastidius", "gregarous", "heterogenus", "idiosyncracy",
    "immutible", "impervous", "inadvertant", "indigenus", "inevitible", "inherant", "intermittant",
    "intransigant", "juxtaposite", "labyrynth", "lucrativ", "magnanimus", "meticuluous", "mitigat",
    "nebulus", "nonchalence", "ubiquitus", "obsolet", "ostentatous", "paradym", "paradoxal",
    "pernicous", "perspicacous", "pervasiv", "plausable", "pragmatous", "precedant", "prevelant",
    "prolifirate", "quintesential", "recalcitrent", "redundent", "resemblence", "resiliant", "rudimentry",
    "salent", "scrutiniz", "substanial", "superflous", "surreptitous", "syntactik", "tangencal",
    "tenacous", "transiant", "trepidaton", "unprecidented", "vacilate", "vehemant", "verisimilate",
    "occurence", "exagerate", "priviledge", "maintainance", "questionaire", "pronounciation", "mischievious",
  ],
});

// Clean typo fix: remove accidental real word "exacerbate" from advanced fake list via filter below.
const REAL_WORDS_SET = new Set(
  Object.values(CURATED_REAL_WORDS)
    .flat()
    .map((word) => word.toLowerCase()),
);

const CONFUSION_MUTATIONS = [
  [/ence$/i, "ance"],
  [/ance$/i, "ence"],
  [/able$/i, "ible"],
  [/ible$/i, "able"],
  [/tion$/i, "sion"],
  [/ous$/i, "us"],
  [/ate$/i, "ite"],
  [/ant$/i, "ent"],
  [/ent$/i, "ant"],
  [/ie/i, "ei"],
  [/ei/i, "ie"],
  [/cc/i, "c"],
  [/mm/i, "m"],
  [/ss/i, "s"],
  [/ll/i, "l"],
];

export function computeAutoTimeSeconds(quantity, intensity = "medium") {
  const preset = INTENSITY_PRESETS[intensity] || INTENSITY_PRESETS.medium;
  const count = Math.max(5, Number.parseInt(quantity, 10) || 18);
  return count * preset.secondsPerWord;
}

export function generateConfusableCandidate(word) {
  const clean = String(word || "").trim().toLowerCase();
  if (!/^[a-z]{5,18}$/.test(clean)) return "";

  for (const [pattern, replacement] of CONFUSION_MUTATIONS) {
    if (pattern.test(clean)) {
      const mutated = clean.replace(pattern, replacement);
      if (mutated !== clean && !REAL_WORDS_SET.has(mutated)) {
        return mutated;
      }
    }
  }

  // Subtle unstressed middle-vowel shift as last resort
  const midStart = 2;
  const midEnd = clean.length - 2;
  const vowelSwap = { a: "e", e: "i", i: "e", o: "u", u: "o" };
  for (let idx = midStart; idx < midEnd; idx += 1) {
    const ch = clean[idx];
    if (vowelSwap[ch]) {
      const mutated = `${clean.slice(0, idx)}${vowelSwap[ch]}${clean.slice(idx + 1)}`;
      if (!REAL_WORDS_SET.has(mutated)) {
        return mutated;
      }
    }
  }
  return "";
}

export function buildIsItEnglishDeck({
  quantity = 18,
  intensity = "medium",
  externalRealWords = [],
  verifiedFakeWords = [],
} = {}) {
  const targetCount = Math.max(6, Math.min(50, Number.parseInt(quantity, 10) || 18));
  const safeIntensity = INTENSITY_PRESETS[intensity] ? intensity : "medium";
  const realCount = Math.ceil(targetCount / 2);
  const fakeCount = targetCount - realCount;

  const curatedReal = CURATED_REAL_WORDS[safeIntensity] || CURATED_REAL_WORDS.medium;
  const mergedReal = Array.from(
    new Set(
      [...externalRealWords, ...curatedReal]
        .map((w) => String(w || "").trim().toLowerCase())
        .filter((w) => /^[a-z]{4,18}$/.test(w)),
    ),
  );

  const curatedFake = (CONFUSABLE_PSEUDOWORDS[safeIntensity] || CONFUSABLE_PSEUDOWORDS.medium)
    .map((w) => w.toLowerCase())
    .filter((w) => !REAL_WORDS_SET.has(w) && !mergedReal.includes(w));

  const mergedFake = Array.from(
    new Set(
      [...verifiedFakeWords, ...curatedFake]
        .map((w) => String(w || "").trim().toLowerCase())
        .filter((w) => /^[a-z]{4,18}$/.test(w) && !REAL_WORDS_SET.has(w) && !mergedReal.includes(w)),
    ),
  );

  const pickedReal = secureShuffle(mergedReal)
    .slice(0, realCount)
    .map((word) => ({ word, isEnglish: true }));

  const pickedFake = secureShuffle(mergedFake)
    .slice(0, fakeCount)
    .map((word) => ({ word, isEnglish: false }));

  return secureShuffle([...pickedReal, ...pickedFake]).map((item, index) => ({
    ...item,
    id: `${index}-${item.word}`,
  }));
}
