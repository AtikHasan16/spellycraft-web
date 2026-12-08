/**
 * Shared configuration & experimental Coming Soon content for IELTS & DET Mock suites.
 * Used by NavigationDock (contextual sidebar) and MockShowcasePage (public & workspace views).
 */
export const MOCK_EXAMS = {
  ielts: {
    id: "ielts",
    name: "IELTS Mock Suite",
    shortName: "IELTS",
    badge: "Coming Soon · Experimental",
    tagline:
      "Cambridge 15–20 + 5 Unique Original Full Mocks across Academic & General Training.",
    workspaceBase: "/ielts-workspace",
    publicPath: "/ielts",
    summaryStats: [
      { label: "Target Overall", value: 80, valueText: "7.5", detail: "Band Scale 0–9" },
      { label: "Listening & Reading", value: 78, valueText: "40 Qs", detail: "Practice & CD Mode" },
      { label: "Mock Library", value: 85, valueText: "29 Tests", detail: "Cam 15–20 + 5 Unique" },
    ],
    navGroups: [
      {
        id: "ielts-overview",
        label: "Overview",
        items: [{ to: "/ielts-workspace/dashboard", label: "Overview", iconKey: "overview" }],
      },
      {
        id: "ielts-mocks",
        label: "Mock Exams",
        items: [
          { to: "/ielts-workspace/full-mock", label: "Full Mock", iconKey: "full" },
          { to: "/ielts-workspace/listening-mock", label: "Listening Mock", iconKey: "listening" },
          { to: "/ielts-workspace/reading-mock", label: "Reading Mock", iconKey: "reading" },
          { to: "/ielts-workspace/writing-mock", label: "Writing Mock", iconKey: "writing" },
          { to: "/ielts-workspace/speaking-mock", label: "Speaking Mock", iconKey: "speaking" },
        ],
      },
      {
        id: "ielts-drills",
        label: "Question Types & Stats",
        items: [
          { to: "/ielts-workspace/listening-question-type", label: "Listening Types", iconKey: "types" },
          { to: "/ielts-workspace/reading-question-type", label: "Reading Types", iconKey: "types" },
          { to: "/ielts-workspace/progress-report", label: "Progress Report", iconKey: "progress" },
          { to: "/ielts-workspace/global-score-board", label: "Global Score Board", iconKey: "board" },
        ],
      },
    ],
    sections: {
      hub: {
        title: "IELTS Academic & GT Mock Studio",
        subtitle:
          "Cambridge 15–20 full tests, 5 original SpellyCraft mock exams, and targeted question-type drills.",
        cards: [
          {
            title: "29 Complete Mock Tests",
            badge: "Cam 15–20 + 5 Unique",
            description: "Switch between Guided Practice Mode and timed Real CD IELTS Exam Mode.",
            to: "/ielts-workspace/full-mock",
          },
          {
            title: "Listening & Reading Split-Screen",
            badge: "Audio + Highlighting",
            description: "Lazy-streamed MP3 parts, synced transcripts, passage zoom, and inline Dictionary.",
            to: "/ielts-workspace/reading-mock",
          },
          {
            title: "AI Writing & Speaking Review",
            badge: "4-Criterion Band 0–9",
            description: "Task 1 & 2 rubrics plus 3-part Speaking room with live cue card countdowns.",
            to: "/ielts-workspace/writing-mock",
          },
          {
            title: "Question-Type Mastery",
            badge: "21+ Question Families",
            description: "Focused drills for T/F/NG, Matching Headings, Maps, Form Completion, and more.",
            to: "/ielts-workspace/reading-question-type",
          },
        ],
      },
      dashboard: {
        title: "Overview",
        subtitle:
          "Track Listening, Reading, Writing, and Speaking band scores across Cambridge 15–20 and SpellyCraft Original mocks.",
        cards: [
          { title: "Full Mock Tests", badge: "2h 45m Exam", description: "Complete 4-skill sequence with Band 0–9 report.", to: "/ielts-workspace/full-mock" },
          { title: "Listening Mock", badge: "4 Parts · 40 Qs", description: "Cambridge 15–20 & 5 unique audio tests.", to: "/ielts-workspace/listening-mock" },
          { title: "Reading Mock", badge: "3 Passages · 60m", description: "Academic & GT split-screen passages.", to: "/ielts-workspace/reading-mock" },
          { title: "Writing & Speaking", badge: "AI Rubric", description: "Task 1/2 essays & 3-part interview room.", to: "/ielts-workspace/writing-mock" },
        ],
      },
      "full-mock": {
        title: "Full Mock Exams",
        subtitle: "24 Cambridge IELTS 15–20 tests plus 5 SpellyCraft Original full mocks.",
        items: ["Cambridge IELTS 15 (Tests 1–4)", "Cambridge IELTS 16 (Tests 1–4)", "Cambridge IELTS 17 (Tests 1–4)", "Cambridge IELTS 18 (Tests 1–4)", "Cambridge IELTS 19 (Tests 1–4)", "Cambridge IELTS 20 (Tests 1–4)", "SpellyCraft Unique Mocks 01–05"],
      },
      "listening-mock": {
        title: "Listening Mocks",
        subtitle: "Part 1–4 stereo/mono byte-range audio streaming (~30m per test).",
        items: ["Part 1: Everyday Social Dialogue", "Part 2: Everyday Monologue", "Part 3: Academic Discussion", "Part 4: Academic Lecture"],
      },
      "reading-mock": {
        title: "Reading Mocks",
        subtitle: "Resizable split-screen passages in Geist font with text zoom & highlighting.",
        items: ["Academic Reading (3 Long Passages · 60m)", "General Training Reading (Sections 1–3 · 60m)", "Timed CD IELTS Mode", "Untimed Practice + Inline Dictionary"],
      },
      "writing-mock": {
        title: "Writing Mocks",
        subtitle: "Split-screen prompt and live word-counter workspace for Task 1 (20m) & Task 2 (40m).",
        items: ["Academic Task 1 (Charts, Maps & Process)", "General Training Task 1 (Letters)", "Task 2 Opinion, Discussion & Problem-Solution", "4-Criterion Band Feedback Preview"],
      },
      "speaking-mock": {
        title: "Speaking Mocks",
        subtitle: "Interactive 3-part speaking room modeled on live examiner pacing.",
        items: ["Part 1: Personal Interview (4–5 min)", "Part 2: Cue Card (1m Prep · 2m Talk)", "Part 3: Analytical Discussion (4–5 min)", "Fluency & Pronunciation Rubric"],
      },
      "listening-question-type": {
        title: "Listening Question-Type Practice",
        subtitle: "Targeted audio drills across all 11 IELTS Listening formats.",
        items: ["Form Completion", "Note Completion", "Table Completion", "Flow-Chart Completion", "Summary Completion", "Sentence Completion", "Short-Answer Questions", "Multiple Choice (Single)", "Multiple Choice (Multiple)", "Matching Features", "Plan / Map / Diagram Labelling"],
      },
      "reading-question-type": {
        title: "Reading Question-Type Practice",
        subtitle: "Focused passage-evidence drills across all 10+ IELTS Reading formats.",
        items: ["True / False / Not Given", "Yes / No / Not Given", "Matching Headings", "Matching Information", "Matching Features", "Matching Sentence Endings", "Multiple Choice", "Summary Completion", "Diagram Label Completion", "Short-Answer Questions"],
      },
      "progress-report": {
        title: "Progress Report",
        subtitle: "Band score progression, per-question-type accuracy, and error logs.",
        items: ["4-Skill Band Trajectory", "Question-Type Accuracy Breakdown", "Mistake & Evidence Replay", "Recommended Next Drills"],
      },
      "global-score-board": {
        title: "Global Score Board",
        subtitle: "Opt-in community rankings across completed IELTS Full Mocks.",
        items: ["Weekly Top Academic Bands", "Consistent Streak Achievers", "Listening & Reading Accuracy Leaders", "Verified Original Mock Rankings"],
      },
    },
  },
  det: {
    id: "det",
    name: "DET Mock Suite",
    shortName: "DET",
    badge: "Coming Soon · Experimental",
    tagline:
      "Adaptive Reading & Listening + Timed Writing & Speaking across all 13 Duolingo English Test tasks.",
    workspaceBase: "/det-workspace",
    publicPath: "/det",
    summaryStats: [
      { label: "Score Scale", value: 82, valueText: "130", detail: "Target 10–160 Scale" },
      { label: "Integrated Subscores", value: 75, valueText: "4 Skills", detail: "Lit · Comp · Conv · Prod" },
      { label: "Task Coverage", value: 100, valueText: "13 Types", detail: "Full Adaptive + Drills" },
    ],
    navGroups: [
      {
        id: "det-overview",
        label: "Overview",
        items: [{ to: "/det-workspace/dashboard", label: "Overview", iconKey: "overview" }],
      },
      {
        id: "det-practice",
        label: "Mock & Modules",
        items: [
          { to: "/det-workspace/full-mock", label: "Full Mock", iconKey: "full" },
          { to: "/det-workspace/reading-practice", label: "Reading Practice", iconKey: "reading" },
          { to: "/det-workspace/listening-practice", label: "Listening Practice", iconKey: "listening" },
          { to: "/det-workspace/writing-practice", label: "Writing Practice", iconKey: "writing" },
          { to: "/det-workspace/speaking-practice", label: "Speaking Practice", iconKey: "speaking" },
        ],
      },
      {
        id: "det-types",
        label: "Question Types & Stats",
        items: [
          { to: "/det-workspace/question-type-practice", label: "13 Question Types", iconKey: "types" },
          { to: "/det-workspace/progress-report", label: "Progress Report", iconKey: "progress" },
          { to: "/det-workspace/global-score-board", label: "Global Score Board", iconKey: "board" },
        ],
      },
    ],
    sections: {
      hub: {
        title: "Duolingo English Test Mock Studio",
        subtitle:
          "Adaptive CAT mock tests (10–160 scale) and focused drills for all 13 DET question formats.",
        cards: [
          {
            title: "Adaptive Full Mock (~60m)",
            badge: "CAT Engine",
            description: "Dynamic 5-tier Reading & Listening difficulty + timed Writing & Speaking sections.",
            to: "/det-workspace/full-mock",
          },
          {
            title: "All 13 DET Question Types",
            badge: "LumeTest Reference",
            description: "Read & Select, C-Test, Interactive Reading, Listen & Type, Photo & Dialogue tasks.",
            to: "/det-workspace/question-type-practice",
          },
          {
            title: "4-Subscore Breakdown",
            badge: "10–160 Scale",
            description: "Track Literacy, Comprehension, Conversation, and Production with CEFR mapping.",
            to: "/det-workspace/dashboard",
          },
          {
            title: "AI Speaking & Writing Scoring",
            badge: "Instant Feedback",
            description: "Inline grammar/lexis suggestions across Grammar, Vocabulary, Detail & Length.",
            to: "/det-workspace/writing-practice",
          },
        ],
      },
      dashboard: {
        title: "Overview",
        subtitle:
          "Monitor overall 10–160 score readiness across Literacy, Comprehension, Conversation, and Production.",
        cards: [
          { title: "Full Adaptive Mock", badge: "~60 Min Test", description: "Simulated adaptive flow & 10–160 estimate.", to: "/det-workspace/full-mock" },
          { title: "Reading & Listening", badge: "Adaptive Pool", description: "Read & Complete, Interactive Reading, Listen & Type.", to: "/det-workspace/reading-practice" },
          { title: "Writing & Speaking", badge: "AI Scoring", description: "Photo prompts, samples & 6-turn dialogue.", to: "/det-workspace/writing-practice" },
          { title: "13 Question Types", badge: "Targeted Drills", description: "Master every single DET format individually.", to: "/det-workspace/question-type-practice" },
        ],
      },
      "full-mock": {
        title: "Full DET Adaptive Mock",
        subtitle: "Tier-calibrated ~60m exam with Reading, Listening, Writing, and Speaking.",
        items: ["Calibration Onboarding Check", "Adaptive Reading & Listening Engine", "Timed Writing Prompts + Live Word Count", "Timed Speaking + Unscored University Samples"],
      },
      "reading-practice": {
        title: "DET Reading Practice",
        subtitle: "Fast orthographic recognition, letter boxes, and 6-part Interactive Reading.",
        items: ["Read and Select (5s / word)", "Fill in the Blanks (20s / sentence)", "Read and Complete C-Test (3m)", "Interactive Reading (6 sub-questions · 7–8m)"],
      },
      "listening-practice": {
        title: "DET Listening Practice",
        subtitle: "Strict 3-replay dictation and multi-turn Interactive Listening dialogues.",
        items: ["Listen and Type (60s · 3 replays max)", "Interactive Listening Dialogue (6m 30s)", "75-Second Conversation Summary"],
      },
      "writing-practice": {
        title: "DET Writing Practice",
        subtitle: "Timed prompts with AI evaluation across Grammar, Vocabulary, Detail & Length.",
        items: ["Write about the Photo (60s)", "Interactive Writing (5m Part 1 + 3m Part 2)", "Writing Sample (30s prep · 5m essay)"],
      },
      "speaking-practice": {
        title: "DET Speaking Practice",
        subtitle: "20s–30s prep countdowns and Web MediaRecorder practice.",
        items: ["Speak about the Photo (20s prep / 90s)", "Read, then Speak (20s prep / 90s)", "Speaking Sample (30s prep / 1–3m)", "Interactive Speaking (6 turns × 35s)"],
      },
      "question-type-practice": {
        title: "13 DET Question Types",
        subtitle: "Launch isolated practice drills for any individual Duolingo English Test format.",
        items: [
          "1. Read and Select",
          "2. Fill in the Blanks",
          "3. Read and Complete",
          "4. Interactive Reading",
          "5. Listen and Type",
          "6. Interactive Listening",
          "7. Write about the Photo",
          "8. Interactive Writing",
          "9. Writing Sample",
          "10. Speak about the Photo",
          "11. Read, then Speak",
          "12. Speaking Sample",
          "13. Interactive Speaking",
        ],
      },
      "progress-report": {
        title: "DET Progress Report",
        subtitle: "Subscore balance across Literacy, Comprehension, Conversation, and Production.",
        items: ["Literacy (Reading + Writing)", "Comprehension (Reading + Listening)", "Conversation (Speaking + Listening)", "Production (Speaking + Writing)"],
      },
      "global-score-board": {
        title: "DET Global Score Board",
        subtitle: "Leaderboard benchmarks & 2026 CEFR / IELTS / TOEFL concordance reference.",
        items: ["DET 150–160 (CEFR C2 · IELTS 8.0–9.0)", "DET 130–145 (CEFR C1 · IELTS 7.0–7.5)", "DET 105–125 (CEFR B2 · IELTS 5.5–6.5)", "DET 75–100 (CEFR B1 · IELTS 4.5–5.0)"],
      },
    },
  },
};
