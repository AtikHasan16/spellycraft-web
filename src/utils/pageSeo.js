import { GRAMMAR_TOPICS } from "../data/grammarTopics.js";

const SITE_ORIGIN = "https://www.spellycraft.com";
const BRAND = "SpellyCraft";

const PAGE_METADATA = {
  "/": {
    title: "English Spelling, Vocabulary & Reading Practice",
    description:
      "Practice English spelling with audio dictation, build academic vocabulary and reading fluency, and strengthen grammar alongside free IELTS and Duolingo English Test mock previews.",
  },
  "/dictionary": {
    title: "English Dictionary, IPA Phonetics & Pronunciation",
    description:
      "Search English definitions, IPA phonetic transcriptions, spoken audio pronunciation, synonyms, and antonyms on SpellyCraft.",
  },
  "/login": {
    title: "Sign In",
    description: "Sign in securely to continue your SpellyCraft spelling, reading speed, and English mastery practice.",
    robots: "noindex, nofollow",
  },
  "/register": {
    title: "Create Your Account",
    description: "Create a free SpellyCraft account to track orthographic precision, vocabulary recall, and reading fluency.",
    robots: "noindex, nofollow",
  },
  "/about": {
    title: "About SpellyCraft | English Orthography, Pronunciation & Reading Studio",
    description:
      "Learn about SpellyCraft — a studio for mastering English orthography, spoken pronunciation recall, active reading pace, and grammatical precision.",
  },
  "/resources": {
    title: "Free English Orthography & Reading Resources",
    description:
      "Explore free phonetic spelling lists, reading guides, and academic vocabulary packs inside the SpellyCraft study library.",
  },
  "/pricing": {
    title: "Free Pricing | SpellyCraft",
    description: "SpellyCraft learning tools are free. See what is included and support our mission if you can.",
  },
  "/ielts": {
    title: "IELTS Mock Tests (Cambridge 15–20 & Original Mocks) | SpellyCraft",
    description:
      "Experimental IELTS Academic and General Training mock suite preview — Listening, Reading, Writing, Speaking, and question-type practice coming soon.",
  },
  "/ielts/full-mock": {
    title: "IELTS Full Mock Exams (Cambridge 15–20 & Unique Tests) | SpellyCraft",
    description:
      "Preview 24 Cambridge IELTS 15–20 tests and 5 unique full-length Academic & General Training mock exams with instant Band 0–9 diagnostics.",
  },
  "/ielts/listening-mock": {
    title: "IELTS Listening Mock Tests (Parts 1–4 Audio Practice) | SpellyCraft",
    description:
      "Train IELTS Listening Part 1–4 mock tests with synced transcripts, variable audio speed, and Cambridge-style note completion sheets.",
  },
  "/ielts/reading-mock": {
    title: "IELTS Reading Mock Tests (Academic & GT Split Screen) | SpellyCraft",
    description:
      "Practice computer-delivered IELTS Reading mocks in split-screen passages with highlighting, inline dictionary lookup, and T/F/NG drills.",
  },
  "/ielts/writing-mock": {
    title: "IELTS Writing Task 1 & Task 2 Practice Studio | SpellyCraft",
    description:
      "Draft Academic & GT IELTS Writing Task 1 reports and Task 2 essays with live word count and 4-criterion Band 0–9 feedback previews.",
  },
  "/ielts/speaking-mock": {
    title: "IELTS Speaking Mock Tests (Parts 1, 2 & 3 Room) | SpellyCraft",
    description:
      "Prepare for IELTS Speaking Parts 1, 2, and 3 with realistic cue card countdowns and fluency rubric feedback.",
  },
  "/ielts/listening-question-type": {
    title: "IELTS Listening Question Types (11 Practice Formats) | SpellyCraft",
    description:
      "Drill every IELTS Listening question format including Form Completion, Note Completion, Multiple Choice, and Map Labelling.",
  },
  "/ielts/reading-question-type": {
    title: "IELTS Reading Question Types (T/F/NG & Matching Headings) | SpellyCraft",
    description:
      "Master IELTS Reading question types including True/False/Not Given, Matching Headings, Summary Completion, and Multiple Choice.",
  },
  "/det": {
    title: "Duolingo English Test (DET) Adaptive Mock Suite | SpellyCraft",
    description:
      "Experimental DET adaptive mock suite preview covering all 13 question formats and Literacy, Comprehension, Conversation, and Production subscores.",
  },
  "/det/full-mock": {
    title: "Duolingo English Test (DET) Full Adaptive Mock | SpellyCraft",
    description:
      "Experience adaptive Duolingo English Test full mocks calibrated to the 10–160 integrated band scale across all four subscores.",
  },
  "/det/reading-practice": {
    title: "DET Reading Practice (Read & Complete, Interactive Reading) | SpellyCraft",
    description:
      "Train Duolingo English Test Reading items: Read & Select, Fill in the Blanks, Read & Complete C-tests, and 6-part Interactive Reading.",
  },
  "/det/listening-practice": {
    title: "DET Listening Practice (Listen & Type, Interactive Listening) | SpellyCraft",
    description:
      "Sharpen Duolingo English Test Listening accuracy with 60-second Listen & Type dictation and multi-turn campus dialogues.",
  },
  "/det/writing-practice": {
    title: "DET Writing Practice (Write About Photo & Essays) | SpellyCraft",
    description:
      "Practice Duolingo English Test Writing formats including Write About the Photo, Interactive Writing, and 5-minute Writing Samples.",
  },
  "/det/speaking-practice": {
    title: "DET Speaking Practice (Speak About Photo & Read Then Speak) | SpellyCraft",
    description:
      "Rehearse Duolingo English Test Speaking tasks with timed prep countdowns across Photo, Read-then-Speak, and Interactive Speaking.",
  },
  "/det/question-type-practice": {
    title: "All 13 Duolingo English Test (DET) Question Types | SpellyCraft",
    description:
      "Browse isolated skill drills for all 13 official Duolingo English Test question formats with CEFR & IELTS concordance benchmarks.",
  },
  "/contact": {
    title: "Contact SpellyCraft",
    description:
      "Reach the SpellyCraft team for learner support, technical questions, or curriculum collaboration.",
  },
  "/support-us": {
    title: "Support SpellyCraft | Donate or Volunteer",
    description:
      "Support SpellyCraft's mission to provide free English orthography, pronunciation, reading speed, and vocabulary mastery tools worldwide.",
  },
  "/terms": {
    title: "Terms of Service",
    description: "Read the terms for using SpellyCraft learning tools.",
  },
  "/privacy": {
    title: "Privacy Policy",
    description: "Learn how SpellyCraft handles account, learning, and technical data.",
  },
  "/help": {
    title: "SpellyCraft Help",
    description:
      "Get help with English vocabulary, grammar practice, and using the SpellyCraft learning platform.",
    robots: "noindex, nofollow",
  },
  "/reset-password": {
    title: "Reset Your Password",
    description: "Securely reset your SpellyCraft account password.",
    robots: "noindex, nofollow",
  },
};

const WORKSPACE_METADATA = {
  "/workspace": ["Learning Dashboard", "Your personal SpellyCraft learning dashboard."],
  "/workspace/dashboard": ["Learning Dashboard", "Track your SpellyCraft vocabulary and practice progress."],
  "/workspace/flashcard": ["Vocabulary Flashcards", "Practise English vocabulary with SpellyCraft flashcards."],
  "/workspace/spelling": ["Spelling Practice", "Improve English spelling with interactive SpellyCraft dictation practice."],
  "/workspace/grammar": ["Grammar Practice", "Practise English grammar with interactive SpellyCraft quizzes."],
  "/workspace/skills": ["Skills Lab", "Train reading speed with 3-Pass Reading, test word intuition with Is It English?, and complete segmented Word Gap Fill."],
  "/workspace/skills/reading-speed": ["3-Pass Reading Speed", "Practise timed IELTS reading fluency across structured passes with inline vocabulary lookup."],
  "/workspace/skills/is-it-english": ["Is It English?", "Sharpen rapid English word recognition against plausible pseudowords."],
  "/workspace/skills/gap-fill": ["Word Gap Fill", "Complete partial-letter word boxes inside connected academic passages."],
  "/workspace/saved-words": ["Saved Word List", "Review word cards saved from reading passages and Quick Dictionary searches."],
  "/workspace/upload": ["Study Upload", "Upload study materials to your SpellyCraft learning workspace."],
  "/workspace/upload-monitor": ["Upload Monitor", "Manage SpellyCraft vocabulary and grammar learning content."],
  "/workspace/admin": ["Administration", "Manage SpellyCraft platform administration."],
  "/workspace/profile": ["Your Profile", "Manage your SpellyCraft learner profile."],
  "/workspace/resources": ["Member Resources", "Browse free study resources for signed-in SpellyCraft members."],
  "/workspace/community": ["Community & Development", "Review private request statuses, aggregate community activity, and explore developer collaboration."],
  "/workspace/developer": ["Developer Collaboration", "Manage your SpellyCraft developer application, profile, and private project proposals."],
  "/workspace/developer/application": ["Developer Application", "Submit a private application to contribute to SpellyCraft development."],
  "/ielts-workspace/dashboard": ["IELTS Mock Overview", "Preview your IELTS Academic & General Training band readiness across Cambridge 15–20 and SpellyCraft Original mocks."],
  "/ielts-workspace/full-mock": ["IELTS Full Mock", "Complete 4-skill IELTS mock exam workspace (Coming Soon)."],
  "/ielts-workspace/listening-mock": ["IELTS Listening Mock", "Timed 4-part IELTS Listening mocks across Cambridge 15–20 and original audio tests."],
  "/ielts-workspace/reading-mock": ["IELTS Reading Mock", "Split-screen Academic & GT IELTS Reading mock exams (Coming Soon)."],
  "/ielts-workspace/writing-mock": ["IELTS Writing Mock", "Task 1 and Task 2 IELTS Writing mock studio with 4-criterion scoring (Coming Soon)."],
  "/ielts-workspace/speaking-mock": ["IELTS Speaking Mock", "Interactive 3-part IELTS Speaking mock test room (Coming Soon)."],
  "/ielts-workspace/listening-question-type": ["IELTS Listening Question Types", "Targeted drills for all 11 IELTS Listening question formats (Coming Soon)."],
  "/ielts-workspace/reading-question-type": ["IELTS Reading Question Types", "Targeted drills for True/False/Not Given, Matching Headings, and more (Coming Soon)."],
  "/ielts-workspace/progress-report": ["IELTS Progress Report", "Detailed IELTS band score progression and question-type analytics (Coming Soon)."],
  "/ielts-workspace/global-score-board": ["IELTS Global Score Board", "Candidate IELTS mock rankings and benchmarks (Coming Soon)."],
  "/det-workspace/dashboard": ["DET Mock Overview", "Track 10–160 DET subscores across Literacy, Comprehension, Conversation, and Production (Coming Soon)."],
  "/det-workspace/full-mock": ["DET Full Adaptive Mock", "Adaptive Reading & Listening + Timed Writing & Speaking DET mock exam (Coming Soon)."],
  "/det-workspace/reading-practice": ["DET Reading Practice", "Read & Select, Fill in the Blanks, Read & Complete, and Interactive Reading drills (Coming Soon)."],
  "/det-workspace/listening-practice": ["DET Listening Practice", "Listen & Type and Interactive Listening DET drills (Coming Soon)."],
  "/det-workspace/writing-practice": ["DET Writing Practice", "Write about the Photo, Interactive Writing, and Writing Sample drills (Coming Soon)."],
  "/det-workspace/speaking-practice": ["DET Speaking Practice", "Speak about the Photo, Read then Speak, Speaking Sample, and Interactive Speaking drills (Coming Soon)."],
  "/det-workspace/question-type-practice": ["DET 13 Question Types", "Practice all 13 individual Duolingo English Test formats (Coming Soon)."],
  "/det-workspace/progress-report": ["DET Progress Report", "DET 10–160 subscore trajectory and task diagnostics (Coming Soon)."],
  "/det-workspace/global-score-board": ["DET Global Score Board", "DET mock leaderboard and CEFR/IELTS concordance table (Coming Soon)."],
};

function makeMetadata(title, description, pathname, robots = "index, follow") {
  return {
    title: title.includes(BRAND) ? title : `${title} | ${BRAND}`,
    description,
    robots,
    canonical: new URL(pathname, SITE_ORIGIN).toString(),
  };
}

export const INDEXABLE_PAGE_PATHS = Object.entries(PAGE_METADATA)
  .filter(([, metadata]) => metadata.robots !== "noindex, nofollow")
  .map(([path]) => path);

export const SEO_PAGE_PATHS = [
  ...new Set([
    ...Object.keys(PAGE_METADATA),
    ...Object.keys(WORKSPACE_METADATA),
    "/workspace/grammar/lesson",
    ...GRAMMAR_TOPICS.map(({ id }) => `/workspace/grammar/lesson/${id}`),
  ]),
];

export function getPageSeo(pathname) {
  const path = pathname || "/";
  const publicMetadata = PAGE_METADATA[path];
  if (publicMetadata) {
    return makeMetadata(
      publicMetadata.title,
      publicMetadata.description,
      path,
      publicMetadata.robots,
    );
  }

  if (
    path.startsWith("/workspace") ||
    path.startsWith("/ielts-workspace") ||
    path.startsWith("/det-workspace")
  ) {
    const lessonPrefix = "/workspace/grammar/lesson/";
    if (path.startsWith(lessonPrefix)) {
      const topicId = path.slice(lessonPrefix.length).split("/")[0];
      const topic = GRAMMAR_TOPICS.find(({ id }) => id === topicId);
      return makeMetadata(
        topic ? `${topic.title} Lesson` : "Grammar Lesson",
        topic
          ? `Study ${topic.title.toLowerCase()} with SpellyCraft grammar lessons and practice.`
          : "Study English grammar with SpellyCraft lessons and practice.",
        path,
        "noindex, nofollow",
      );
    }

    const [title, description] = WORKSPACE_METADATA[path] || [
      "Learning Workspace",
      "Your private SpellyCraft English learning workspace.",
    ];
    return makeMetadata(title, description, path, "noindex, nofollow");
  }

  return makeMetadata(
    "Page Not Found",
    "The requested SpellyCraft page could not be found.",
    path,
    "noindex, nofollow",
  );
}
