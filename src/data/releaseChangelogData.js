export const GIT_RELEASE_SNAPSHOT = Object.freeze([
  {
    version: "v3.2.0",
    date: "2026-12-09",
    badge: "Latest",
    title: "IELTS & DET Mock Showcase, Studio Split Auth & Sticky Feature Deck",
    highlights: [
      "Launched experimental public showcase routes and wide workspace views for IELTS (Cambridge 15–20 + 5 original mocks) and Duolingo English Test (13 adaptive formats).",
      "Redesigned Landing with a cascading 4-card sticky overlay showcase, decorative FAQ accordion, expanded exam portal resources, and a theme-aware gradient scroll footer.",
      "Rebuilt Login & Registration as an edge-to-edge 50/50 split view paired with custom SpellyCraft studio artwork and corner theme controls.",
      "Polished mobile navigation below 390px, enlarged the workspace brand header, and replaced clipping sidebar overflow with vertical chevron step-scrolling.",
    ],
    commits: [
      { repo: "spellycraft-web", sha: "3c21f90", message: "feat: add public IELTS/DET routes, pre-rendered HTML SEO, and WebSite schema" },
      { repo: "spellycraft-web", sha: "b78a41e", message: "feat: build stacked showcase deck, FAQ, and theme-variable studio footer" },
      { repo: "spellycraft-web", sha: "8d14a0c", message: "fix: prevent <390px bottom dock clipping and mobile corpus card overflow" },
    ],
  },
  {
    version: "v3.1.0",
    date: "2026-12-08",
    badge: "Workspace",
    title: "Grouped Side Navigation, App-Style Mobile Shell & Landing Refresh",
    highlights: [
      "Rebuilt the workspace side navigation into grouped sections (Practice, Skills Lab, Library & Community, Administration) with a compact active rail.",
      "Rebuilt the mobile shell as an app-style layout: five-tab bottom dock (Home, Cards, Grammar, Skills, Saved), two-up corpus cards, and compact 44px actions.",
      "Reworked the landing page with a full-bleed hero, a rotating mode showcase below it, timed hero background cycling, and a darker readable overlay.",
      "Unified tab navigation across Spelling, Grammar, Flashcards, Upload, Community, and Support with one bordered idle style and a solid plum active state.",
      "Raised button text to 14px on phones and 16px on desktop at weight 500, and corpus titles to 14px/16px semibold for clearer scanning.",
      "Fixed the public navbar so it hides on scroll down and returns on scroll up, keeping the glass blur over the hero.",
      "Simplified Pricing into three clear plan cards (Free, Supporter, Volunteer), lifted dark-plum accent contrast, and compacted mobile cards.",
    ],
    commits: [
      { repo: "spellycraft-web", sha: "0c48e10", message: "fix: make public navbar hide reliably on scroll down and return on scroll up" },
      { repo: "spellycraft-web", sha: "d77a83e", message: "feat: unify tabs, raise card type, and simplify pricing" },
      { repo: "spellycraft-web", sha: "a83e0db", message: "fix: raise dark-mode accent contrast and glass public nav" },
      { repo: "spellycraft-web", sha: "dacd80c", message: "feat: align navigation and card components" },
      { repo: "spellycraft-web", sha: "abf59c8", message: "feat: rebuild workspace dock and align card components" },
    ],
  },
  {
    version: "v2.4.0",
    date: "2026-12-03",
    badge: "Themes",
    title: "Visual Telemetry, Multi-Dark Palettes & Encrypted Support",
    highlights: [
      "Added Charcoal Black (#121212) and Midnight Slate (Onyx / Jet Black / Blue Slate) global CSS dark themes with diagonal peel wipe transitions.",
      "Replaced dashboard stat clutter with interactive SVG Speedometer progress dials and a minimal Daily Grammar Focus bar.",
      "Redesigned Profile into an asymmetric Bento Portal with live miniature theme swatch preview cards.",
      "Built standalone public /dictionary search page with IPA phonetics, audio playback, and CLS-safe Ad Showcase placements.",
    ],
    commits: [
      { repo: "spellycraft-web", sha: "38b78a0", message: "feat: update sitemap lastmod dates and improve WordGapFillTrainer input handling" },
      { repo: "spellycraft-web", sha: "f825de4", message: "feat: enhance UI transitions and animations across components" },
      { repo: "spellycraft-web", sha: "b0aeb66", message: "feat: add page focus guide hook and storage utilities" },
    ],
  },
  {
    version: "v2.3.0",
    date: "2026-12-02",
    badge: "Skills Lab",
    title: "Segmented Word Gap Fill & Is It English? Trainer",
    highlights: [
      "Launched segmented letter-box Word Gap Fill supporting Letters & Whole Word formats across Curated, Wikipedia, and Science passages.",
      "Launched distraction-free Is It English? timed speed rounds with keyboard shortcuts (Y/N) and zero-save temporary sessions.",
      "Added persistent Skills Lab tab URL state (?tab=...) across reloads and shared interactive first-visit Focus Guides across workspace tools.",
    ],
    commits: [
      { repo: "spellycraft-web", sha: "a0e63fb", message: "feat: add Skills Lab page and dictionary services" },
      { repo: "spellycraft-web", sha: "8e7f297", message: "feat: enhance Content Security Policy & external dictionary API handling" },
      { repo: "spellycraft-web", sha: "e4d805a", message: "feat: add native translation fallback via MyMemory & AI providers" },
    ],
  },
  {
    version: "v2.2.0",
    date: "2026-11-28",
    badge: "Core Engine",
    title: "3-Pass Reading Speed, TTS Microservice & AI Assistant",
    highlights: [
      "Shipped 3-Pass Reading Speed trainer (Pass 1 Preview, Pass 2 Lookup & Save Word Cards, Pass 3 3-word Glide Timer).",
      "Deployed NVIDIA NIM + Gemini study assistant pipelines with AbortController TTS fallback and strict RLS corpus guards.",
    ],
    commits: [
      { repo: "spellycraft-web", sha: "3494dec", message: "feat: add SpellingDrillView component and spelling page with progress tracking" },
      { repo: "spellycraft-server", sha: "0028e0e", message: "feat(chat): expand assistant scope & multi-language translation helpers" },
      { repo: "spellycraft-server", sha: "b3db52d", message: "feat(chat): structured intent prompts with output validation" },
    ],
  },
]);

export const PRODUCT_ROADMAP = Object.freeze({
  shipped: [
    {
      id: "rm-gapfill",
      title: "Segmented Letter Tile Gap Fill",
      tag: "Skills Lab",
      summary: "Letter-by-letter C-test completion with intact context sentence & auto-advancing cursor.",
    },
    {
      id: "rm-themes",
      title: "Charcoal Black & Midnight Slate Themes",
      tag: "Appearance",
      summary: "Calibrated eye-comfort palettes with diagonal peel theme transitions across all pages.",
    },
    {
      id: "rm-speedometer",
      title: "Speedometer Learning Telemetry",
      tag: "Dashboard",
      summary: "Radial progress dials for lexical mastery, corpus coverage, and retention precision.",
    },
  ],
  inProgress: [
    {
      id: "rm-encrypted-support",
      title: "Encrypted Direct Ticket Threads",
      tag: "Support",
      summary: "Participant-only AES-256 Vault encrypted follow-up chat directly inside open tickets.",
    },
    {
      id: "rm-adaptive-decks",
      title: "Adaptive Mistake Spaced Repetition",
      tag: "Flashcards & Spelling",
      summary: "Prioritize tricky double-consonant & silent-letter errors automatically by recency.",
    },
  ],
  upNext: [
    {
      id: "rm-ielts-mock",
      title: "Full IELTS Mock Tests",
      tag: "IELTS",
      summary: "Full-length timed Listening, Reading, and Writing papers with one exam clock and a review screen.",
    },
    {
      id: "rm-ielts-modules",
      title: "Individual Module Tests",
      tag: "IELTS",
      summary: "Standalone Listening, Reading, Writing, and Speaking sets with per-module band feedback.",
    },
    {
      id: "rm-ielts-report",
      title: "Band Score & Weakness Report",
      tag: "Analytics",
      summary: "Estimated band score plus a question-type breakdown after every mock or module test.",
    },
    {
      id: "rm-ielts-bank",
      title: "IELTS Question Bank",
      tag: "Content",
      summary: "Matching headings, True/False/Not Given, map labelling, and summary completion practice sets.",
    },
    {
      id: "rm-audio-dictation-packs",
      title: "Connected-Speech Sentence Dictation",
      tag: "Listening",
      summary: "Multi-word phrase & full sentence dictation packs with natural rhythm emphasis.",
    },
    {
      id: "rm-collocation-builder",
      title: "Phrase & Collocation Heatmap",
      tag: "Vocabulary",
      summary: "Visual accuracy map highlighting academic noun-verb collocations needing extra drills.",
    },
  ],
});
