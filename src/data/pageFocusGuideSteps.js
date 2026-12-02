import {
  HiAcademicCap,
  HiBolt,
  HiBookOpen,
  HiCloudArrowUp,
  HiCog6Tooth,
  HiDocumentArrowUp,
  HiFolder,
  HiPencilSquare,
  HiQuestionMarkCircle,
  HiShieldCheck,
  HiSparkles,
  HiSpeakerWave,
} from "react-icons/hi2";

export function buildSkillsFocusGuideSteps(onRequestRightTab) {
  return [
    {
      id: "read-pass1",
      target: "passage-pane",
      badge: "Pass 1 · Untimed Read",
      title: "Read One Paragraph Without Skipping",
      description:
        "Read from the first word to the last at your natural speed — do not skip middle sentences. Click any slow or unfamiliar word to highlight it and queue it for Pass 2.",
      icon: HiBookOpen,
    },
    {
      id: "vocab-unlock",
      target: "right-sidebar",
      onEnter: () => onRequestRightTab?.("vocab"),
      badge: "Pass 2 · Vocab Unlock",
      title: "Clear Vocabulary Blind Spots",
      description:
        "Words you click appear here automatically with Free Dictionary meanings, synonyms, antonyms, and optional native-language AI translation. Save any card to your Saved Words list.",
      icon: HiSparkles,
    },
    {
      id: "setup-source",
      target: "right-sidebar",
      onEnter: () => onRequestRightTab?.("setup"),
      badge: "Duration & Sources",
      title: "Set Your Time & IELTS Target Speed",
      description:
        "Start with 3 minutes (up to 10 min) at 200–220 WPM, or load fresh articles from Wikipedia, Science Research, Paste Text, or your browser cache.",
      icon: HiCog6Tooth,
    },
    {
      id: "speed-glide",
      target: "pass-action",
      onEnter: () => onRequestRightTab?.("vocab"),
      badge: "Pass 3 · Speed Glide",
      title: "Glide Across 3-Word Groups",
      description:
        "Once meanings are clear, run Pass 3. Your countdown scales automatically to the selected paragraph's word count (capped at 10 minutes) with an optional 3-word pacer.",
      icon: HiBolt,
    },
  ];
}

export const FLASHCARD_GUIDE_STEPS = [
  {
    id: "flashcard-parts",
    target: "flashcard-parts",
    badge: "1 · Corpus Categories",
    title: "Filter by IELTS Skill or Mistakes",
    description:
      "Switch between All Active, Listening, Speaking, Reading, Writing, Uploaded sets, or your personal Mistakes queue to focus on weak words.",
    icon: HiFolder,
  },
  {
    id: "flashcard-sets",
    target: "flashcard-sets",
    badge: "2 · Active Recall Sets",
    title: "Flip Cards & Rate Your Recall",
    description:
      "Pick any topic card to hear natural pronunciation, test your recall before flipping, and rate each word to track mastery.",
    icon: HiBookOpen,
  },
  {
    id: "flashcard-quiz",
    target: "flashcard-quiz",
    badge: "3 · Timed Recall",
    title: "Launch a Random Vocabulary Quiz",
    description:
      "Want a quick timed challenge? Start a Random Quiz across all sets or a specific corpus anytime.",
    icon: HiSparkles,
  },
];

export const SPELLING_GUIDE_STEPS = [
  {
    id: "spelling-parts",
    target: "spelling-parts",
    badge: "1 · Spelling Categories",
    title: "Browse Sets or Drill Mistakes",
    description:
      "Choose an IELTS vocabulary category or open your Mistakes tab to immediately re-practice words you previously misspelled.",
    icon: HiFolder,
  },
  {
    id: "spelling-sets",
    target: "spelling-sets",
    badge: "2 · Acoustic Dictation",
    title: "Listen First, Then Spell From Memory",
    description:
      "Each set plays crisp pronunciation audio without showing the spelling first, training true orthographic recall for IELTS Listening & Writing.",
    icon: HiSpeakerWave,
  },
  {
    id: "spelling-quiz",
    target: "spelling-quiz",
    badge: "3 · Timed Dictation",
    title: "Test Yourself Under Time Pressure",
    description:
      "Use Random Spelling Quiz to run a customizable timed dictation check across your chosen word count.",
    icon: HiPencilSquare,
  },
];

export const UPLOAD_GUIDE_STEPS = [
  {
    id: "upload-tabs",
    target: "upload-tabs",
    badge: "1 · Upload Workspace",
    title: "Import Your Personal Word Lists",
    description:
      "Use Vocabulary Upload to add custom IELTS or reading word lists straight into your personal workspace.",
    icon: HiCloudArrowUp,
  },
  {
    id: "upload-input",
    target: "upload-input",
    badge: "2 · Sheets, TSV or CSV",
    title: "Copy-Paste Directly or Upload CSV",
    description:
      "Highlight cells in Google Sheets or Excel and paste them directly here, or upload a .csv/.tsv file for live preview before importing.",
    icon: HiDocumentArrowUp,
  },
  {
    id: "upload-destination",
    target: "upload-destination",
    badge: "3 · Destination & Topic",
    title: "Pick Your Target Collection",
    description:
      "Members import into the Uploaded tab (up to 200 words per 24h) under any custom topic name so you can drill them in Flashcards and Spelling.",
    icon: HiShieldCheck,
  },
  {
    id: "upload-format-guide",
    target: "upload-format-guide",
    badge: "4 · Format & Samples",
    title: "Need Sample Rows or Column Rules?",
    description:
      "Open Upload Guide & Examples anytime to copy ready-made TSV/CSV sample data or check column ordering.",
    icon: HiQuestionMarkCircle,
  },
];

export const GRAMMAR_GUIDE_STEPS = [
  {
    id: "grammar-categories",
    target: "grammar-categories",
    badge: "1 · Grammar Categories",
    title: "Focus on Weak Structural Areas",
    description:
      "Filter modules across Sentence Structure, Morphology & Nouns, and Voice & Style to target high-impact IELTS writing accuracy.",
    icon: HiFolder,
  },
  {
    id: "grammar-topics",
    target: "grammar-topics",
    badge: "2 · Lessons & Practice",
    title: "Study Rules, Identify Errors & Drill",
    description:
      "Open Lesson on any topic card to review formulas and common mistakes, then launch the Identification or Practice drill.",
    icon: HiAcademicCap,
  },
  {
    id: "grammar-quiz",
    target: "grammar-quiz",
    badge: "3 · Mixed Exam Check",
    title: "Run a Random Grammar Quiz",
    description:
      "Challenge yourself with mixed questions and an optional countdown timer using Random Grammar Quiz.",
    icon: HiSparkles,
  },
];

export const IS_IT_ENGLISH_GUIDE_STEPS = [
  {
    id: "is-english-setup",
    target: "is-english-setup",
    badge: "1 · Distraction-Free Session",
    title: "Pick Word Count & Intensity",
    description:
      "Choose how many words to judge and your pace (Basic, Medium, or Advanced). The countdown timer auto-calculates from your settings, and words are never saved.",
    icon: HiSparkles,
  },
];

export const GAP_FILL_GUIDE_STEPS = [
  {
    id: "gapfill-controls",
    target: "gapfill-controls",
    badge: "1 · Customize Practice",
    title: "Configure Mode, Scope & Level",
    description:
      "Switch between partial-word letter completion or whole-word blanks, choose Sentence or Paragraph, pick Basic/Medium/Advanced, and toggle Timed or Untimed.",
    icon: HiCog6Tooth,
  },
  {
    id: "gapfill-exercise",
    target: "gapfill-exercise",
    badge: "2 · Complete & Check",
    title: "Fill the Blanks & Check Score",
    description:
      "Type the missing letters or words inline, then click Check Answers to review corrections and accuracy.",
    icon: HiPencilSquare,
  },
];
