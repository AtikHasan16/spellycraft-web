import { Helmet } from "react-helmet-async";
import { HiCheck } from "react-icons/hi2";
import { Link } from "react-router";
import MinimalFooter from "../components/MinimalFooter";
import PublicNavbar from "../components/PublicNavbar";

const FEATURE_CARDS = [
  {
    title: "2,000+ Vocabulary Words",
    subtitle: "Structured academic English library across IELTS themes.",
    metric: "$0",
    unit: "free forever",
    pill: "Academic Lexicon",
    ctaLabel: "Open Dashboard",
    to: "/workspace/dashboard",
    bullets: ["Listening, Reading, Writing & Speaking sets", "Instant mastery progress"],
  },
  {
    title: "Natural Word Audio",
    subtitle: "Clear neural speech playback for every vocabulary item.",
    metric: "$0",
    unit: "free forever",
    pill: "Microsoft Neural TTS",
    ctaLabel: "Hear Spelling",
    to: "/workspace/spelling",
    bullets: ["Auto-fallback browser voice", "Replay anytime during drills"],
  },
  {
    title: "Spelling Practice",
    subtitle: "Listen, recall from memory, and verify orthography.",
    metric: "$0",
    unit: "free forever",
    pill: "Dictation Mode",
    ctaLabel: "Open Spelling",
    to: "/workspace/spelling",
    bullets: ["Mistake queue tracking", "Keyboard-first drill flow"],
  },
  {
    title: "Vocabulary Flashcards",
    subtitle: "Focused active-recall flip cards with confidence rating.",
    metric: "$0",
    unit: "free forever",
    pill: "Active Recall",
    ctaLabel: "Open Flashcards",
    to: "/workspace/flashcard",
    bullets: ["Known, Forgot & Missed sorting", "IPA & context sentences"],
  },
  {
    title: "Random Quizzes",
    subtitle: "Timed mixed-deck checks across your active library.",
    metric: "$0",
    unit: "free forever",
    pill: "Timed Check",
    ctaLabel: "Start Quiz",
    to: "/workspace/flashcard",
    bullets: ["Customizable card count", "Immediate score breakdown"],
  },
  {
    title: "Upload Your Vocabulary",
    subtitle: "Import CSV/TSV personal word lists into your workspace.",
    metric: "$0",
    unit: "free forever",
    pill: "Custom Lists",
    ctaLabel: "Open Upload",
    to: "/workspace/upload",
    bullets: ["Bulk CSV/TSV parsing", "Private per-account storage"],
  },
  {
    title: "AI Vocabulary Support",
    subtitle: "Generate concise meanings and native translations on demand.",
    metric: "$0",
    unit: "free forever",
    pill: "AI Assisted",
    ctaLabel: "Open Saved Words",
    to: "/workspace/saved-words",
    bullets: ["Multi-language definitions", "One-click study card enrichment"],
  },
  {
    title: "Grammar Assistant",
    subtitle: "Focused syntax micro-lessons paired with timed quizzes.",
    metric: "$0",
    unit: "free forever",
    pill: "5 Core Modules",
    ctaLabel: "Open Grammar",
    to: "/workspace/grammar",
    bullets: ["Interactive rule checks", "Sentence precision drills"],
  },
  {
    title: "3-Pass Reading Speed",
    subtitle: "Build 220+ WPM fluency with Wikipedia, science, or custom text.",
    metric: "$0",
    unit: "free forever",
    pill: "Recommended",
    featured: true,
    ctaLabel: "Open 3-Pass Reading",
    to: "/workspace/skills/reading-speed",
    bullets: ["Untimed, Vocab Unlock & Glide passes", "Adjustable zoom & sidebars"],
  },
  {
    title: "Gap Fill & Is It English?",
    subtitle: "Partial-letter prose completion and real-word discrimination.",
    metric: "$0",
    unit: "free forever",
    pill: "Skills Lab",
    ctaLabel: "Open Gap Fill",
    to: "/workspace/skills/gap-fill",
    bullets: ["Basic, Medium & Advanced tiers", "Rapid Yes/No pseudoword decks"],
  },
  {
    title: "Quick Dictionary Lookup",
    subtitle: "Look up IPA, meanings, synonyms, and antonyms anywhere.",
    metric: "$0",
    unit: "free forever",
    pill: "Public + Workspace",
    ctaLabel: "Open Dictionary",
    to: "/dictionary",
    bullets: ["Instant floating lookup modal", "Public standalone dictionary route"],
  },
  {
    title: "Saved Word Cards",
    subtitle: "Collect reading and dictionary words into clean study decks.",
    metric: "$0",
    unit: "free forever",
    pill: "Personal Deck",
    ctaLabel: "View Saved Words",
    to: "/workspace/saved-words",
    bullets: ["Search & filter saved cards", "Native meaning support"],
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-body-dark">
      <Helmet>
        <title>Free Pricing | SpellyCraft</title>
        <meta
          name="description"
          content="SpellyCraft learning tools are free. Explore every feature card and jump straight into practice."
        />
      </Helmet>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center px-4 py-8 sm:px-6 sm:py-10">
        <PublicNavbar />

        <p className="text-xs font-bold uppercase tracking-[0.16em] text-plum">
          Simple pricing
        </p>
        <h1 className="mt-1 text-center text-3xl font-black tracking-tight sm:text-5xl">
          Every feature included. Always free.
        </h1>
        <p className="mt-2 max-w-2xl text-center text-base leading-relaxed text-muted-label">
          No locked tiers or subscriptions—jump directly into any SpellyCraft tool below.
        </p>

        <section
          aria-label="Free SpellyCraft features"
          className="mt-8 w-full grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {FEATURE_CARDS.map((card) => (
            <article
              key={card.title}
              className={`flex flex-col justify-between rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5 ${
                card.featured
                  ? "bg-plum text-white shadow-xl border border-plum"
                  : "theme-card"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2
                    className={`text-base font-extrabold leading-snug ${
                      card.featured ? "text-white" : "text-body-dark"
                    }`}
                  >
                    {card.title}
                  </h2>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      card.featured
                        ? "bg-white/15 text-white"
                        : "bg-plum-light text-plum"
                    }`}
                  >
                    {card.pill}
                  </span>
                </div>

                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    card.featured ? "text-white/80" : "text-muted-label"
                  }`}
                >
                  {card.subtitle}
                </p>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span
                    className={`text-3xl font-black tracking-tight ${
                      card.featured ? "text-white" : "text-body-dark"
                    }`}
                  >
                    {card.metric}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      card.featured ? "text-white/75" : "text-muted-label"
                    }`}
                  >
                    / {card.unit}
                  </span>
                </div>

                <Link
                  to={card.to}
                  className={`mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full px-4 text-xs font-bold transition ${
                    card.featured
                      ? "bg-[#f8f5f6] text-[#171316] hover:bg-white shadow-sm"
                      : "imlaa-btn-primary"
                  }`}
                >
                  {card.ctaLabel}
                </Link>
              </div>

              <ul
                className={`mt-4 space-y-2 border-t pt-4 text-xs ${
                  card.featured
                    ? "border-white/15 text-white/90"
                    : "border-plum/10 text-muted-label"
                }`}
              >
                {card.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2">
                    <HiCheck
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        card.featured ? "text-emerald-300" : "text-plum"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <p className="mt-8 text-center text-sm text-muted-label">
          We keep learning free through community support.{" "}
          <Link to="/support-us" className="font-semibold text-plum underline">
            Support us
          </Link>{" "}
          if you would like to help.
        </p>
      </main>

      <MinimalFooter />
    </div>
  );
}
