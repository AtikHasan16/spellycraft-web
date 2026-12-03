import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  HiArrowRight,
  HiBolt,
  HiBookOpen,
  HiCheckBadge,
  HiOutlineAcademicCap,
  HiHeart,
  HiPencilSquare,
  HiSparkles,
  HiSpeakerWave,
} from "react-icons/hi2";
import heroShowcaseImg from "../assets/generated/hero-showcase.jpg";
import MinimalFooter from "../components/MinimalFooter";
import PublicNavbar from "../components/PublicNavbar";
import { speakWithMicrosoftTTS } from "../utils/speechTts";

const HERO_MODES = [
  {
    id: "spelling",
    tab: "Dictation",
    tag: "Acoustic Orthography",
    headline: "Hear the word cleanly, then spell from pure recall",
    detail: "Natural neural speech playback trains accurate double consonants & silent letters.",
    badge: "/ˈspɛl.i.kræft/",
  },
  {
    id: "gapfill",
    tab: "Gap Fill",
    tag: "Segmented Word Completion",
    headline: "Complete words letter by letter inside academic paragraphs",
    detail: "Adaptive C-test letter tiles and whole-word banks at Basic, Medium, or Advanced.",
    badge: "bel[i][e][v][e][s]",
  },
  {
    id: "reading",
    tab: "3-Pass Reading",
    tag: "Timed Comprehension Pace",
    headline: "Ramp from 140 to 220+ WPM across structured passes",
    detail: "Look up any word inline via IPA Quick Dictionary and save study cards cleanly.",
    badge: "01:45 · 210 WPM",
  },
  {
    id: "yesno",
    tab: "Is It English?",
    tag: "Distraction-Free Judgment",
    headline: "Train rapid orthographic recognition against tricky pseudowords",
    detail: "Timed Yes/No decks auto-tuned to your word count and difficulty intensity.",
    badge: "Yes (Y) / No (N)",
  },
];

const features = [
  {
    icon: HiSpeakerWave,
    title: "Blind Acoustic Spelling Recall",
    description:
      "Hear high-frequency vocabulary pronounced naturally without seeing the word first, building lasting orthographic memory under real timing.",
    label: "Listen. Recall. Spell.",
  },
  {
    icon: HiBookOpen,
    title: "Flip Decks & Native Meaning Support",
    description:
      "Review 2,000+ academic words with phonetics, examples, confidence sorting (Known, Forgot, Missed), and multi-language definitions.",
    label: "Understand in Context",
  },
  {
    icon: HiBolt,
    title: "3-Pass Reading Speed & Saved Cards",
    description:
      "Practise timed reading fluency from Wikipedia, science articles, or pasted text while saving unknown vocabulary straight to review cards.",
    label: "Read. Unlock. Glide.",
  },
  {
    icon: HiPencilSquare,
    title: "Segmented Gap Fill & Real-Word Checks",
    description:
      "Complete partial-letter word boxes inside connected prose and sharpen orthographic intuition with fast Is It English? sessions.",
    label: "Complete & Discriminate",
  },
  {
    icon: HiOutlineAcademicCap,
    title: "Interactive Grammar & Syntax Drills",
    description:
      "Study focused micro-lessons covering sentence structure, modifiers, and punctuation, then test speed and precision in timed quizzes.",
    label: "Write with Precision",
  },
  {
    icon: HiSparkles,
    title: "Private Word Lists & Speed Telemetry",
    description:
      "Import CSV/TSV vocabulary sets into your workspace, track progress dials and mistake queues, and explore the open Dictionary anytime.",
    label: "Personalize & Track",
  },
];

function ScrimmedHeroStage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReducedMotion) return undefined;

    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_MODES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [paused]);

  const active = HERO_MODES[activeSlide];

  return (
    <section
      aria-label="Hero showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mx-auto w-full max-w-7xl px-4 pt-3 pb-4 sm:px-6"
    >
      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#151114] shadow-2xl min-h-[500px] lg:min-h-[540px] flex flex-col justify-between p-6 sm:p-10 lg:p-12">
        {/* Background Animated Visual Layer */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <img
            src={heroShowcaseImg}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-center opacity-45 animate-hero-kenburns"
          />
        </div>

        {/* Multi-Layered Scrim Shadow Overlay for AAA Overlaid Legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-linear-to-r from-[#110d10]/95 via-[#181317]/88 to-[#112124]/82"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-linear-to-t from-[#0b110d]/90 via-transparent to-[#110d10]/40"
        />

        {/* Overlaid Hero Copy + Dual CTAs */}
        <div className="relative z-20 grid gap-8 lg:grid-cols-12 lg:items-end my-auto">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>English Orthography, Pronunciation &amp; Reading</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black leading-[1.06] tracking-tight text-white">
              Master English spelling, sound recall, and rapid reading.
            </h1>

            <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-slate-200/90">
              Train ear-to-spelling recall across 2,000+ academic words, complete
              segmented word tiles inside real passages, build 210+ WPM fluency, and
              sharpen grammar—zero subscription required.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/workspace/flashcard"
                className="imlaa-btn-primary min-h-12 gap-2 px-6 text-sm sm:text-base font-bold shadow-lg"
              >
                <span>Enter Workspace</span>
                <HiArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link
                to="/register"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 text-sm sm:text-base font-bold text-white backdrop-blur-md transition hover:bg-white/20 active:scale-95"
              >
                Create Free Account
              </Link>
              <button
                type="button"
                onClick={() =>
                  speakWithMicrosoftTTS("SpellyCraft sharpens English orthography and fluency.")
                }
                aria-label="Play spoken sample"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/20 bg-black/25 px-4 text-xs sm:text-sm font-semibold text-white/95 backdrop-blur-md transition hover:bg-white/15 active:scale-95 cursor-pointer"
              >
                <HiSpeakerWave className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                <span>Hear Sample</span>
              </button>
            </div>
          </div>

          {/* Floating Glassmorphic Interactive Mode Spotlight */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-black/45 p-4 sm:p-5 backdrop-blur-xl shadow-2xl space-y-3.5 text-white">
              <div className="grid grid-cols-4 gap-1.5" role="tablist" aria-label="Workspace modes">
                {HERO_MODES.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={activeSlide === idx}
                    onClick={() => setActiveSlide(idx)}
                    className={`min-h-10 rounded-lg px-1.5 text-[11px] font-bold transition cursor-pointer ${
                      activeSlide === idx
                        ? "bg-[#f8f5f6] text-[#171316] shadow-xs"
                        : "bg-black/35 text-slate-200 hover:bg-black/50"
                    }`}
                  >
                    {item.tab}
                  </button>
                ))}
              </div>

              <div key={active.id} className="space-y-1.5 animate-tab-enter pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-emerald-300">
                    {active.tag}
                  </span>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                    {active.badge}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold leading-snug text-white">
                  {active.headline}
                </h2>
                <p className="text-xs sm:text-sm text-slate-200/85 leading-relaxed">
                  {active.detail}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ icon: Icon, title, description, label }) {
  return (
    <article className="group theme-card rounded-2xl p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-plum/35 hover:shadow-lg">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-plum/10 text-plum transition group-hover:bg-plum group-hover:text-white">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.15em] text-plum">
        {label}
      </p>
      <h3 className="mt-2 text-xl font-bold leading-snug text-body-dark">{title}</h3>
      <p className="mt-3 text-sm sm:text-base leading-relaxed text-muted-label">{description}</p>
    </article>
  );
}

function ComparisonPanel() {
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const isCorrect = answer.trim().toLocaleLowerCase() === "definitely";

  const handleCheck = (event) => {
    event.preventDefault();
    if (answer.trim()) setChecked(true);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <article className="theme-card-soft rounded-2xl p-5 sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-label">
          Passive correction
        </p>
        <h3 className="mt-2 text-xl font-bold text-body-dark">
          Silent Autocorrect (No Retention)
        </h3>
        <p className="mt-2 leading-relaxed text-muted-label">
          Red squiggles and silent auto-fix hide recurring vowel and consonant errors
          before you ever consciously retrieve the word pattern.
        </p>
        <div className="theme-card mt-5 rounded-xl p-4">
          <label
            htmlFor="passive-example"
            className="text-sm font-semibold text-body-dark"
          >
            Example input
          </label>
          <input
            id="passive-example"
            className="imlaa-input mt-2"
            value="The result was definately clear."
            readOnly
            aria-describedby="passive-hint"
          />
          <p id="passive-hint" className="mt-2 text-xs text-rose-700">
            Passive auto-fix masks mistakes without building recall speed.
          </p>
        </div>
      </article>

      <article className="theme-card-accent rounded-2xl p-5 sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-plum">
          Active mastery
        </p>
        <h3 className="mt-2 text-xl font-bold text-body-dark">
          SpellyCraft (Sound-to-Spelling Retrieval)
        </h3>
        <p className="mt-2 leading-relaxed text-muted-label">
          Listen cleanly first, reconstruct the spelling from phonetic memory, and log
          tricky words directly into targeted review rounds.
        </p>
        <div className="theme-card mt-5 rounded-xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="active-example"
              className="text-sm font-semibold text-body-dark"
            >
              Listen, then recall
            </label>
            <button
              type="button"
              onClick={() => speakWithMicrosoftTTS("definitely")}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-plum/25 px-3 text-sm font-semibold text-plum transition hover:bg-plum/5 cursor-pointer"
            >
              <HiSpeakerWave className="h-4 w-4" aria-hidden="true" />
              Play audio
            </button>
          </div>
          <form onSubmit={handleCheck}>
            <input
              id="active-example"
              className="imlaa-input mt-3"
              value={answer}
              onChange={(event) => {
                setAnswer(event.target.value);
                setChecked(false);
              }}
              placeholder="Type the word you heard"
              autoComplete="off"
              aria-describedby="active-hint"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p id="active-hint" className="text-xs text-muted-label">
                Recall first &middot; verify orthography immediately
              </p>
              <button
                type="submit"
                disabled={!answer.trim()}
                className="imlaa-btn-primary min-h-11 px-4 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
              >
                Check spelling
              </button>
            </div>
            {checked && (
              <p
                role="status"
                className={`mt-3 text-sm font-semibold ${
                  isCorrect ? "text-emerald-700" : "text-rose-700"
                }`}
              >
                {isCorrect
                  ? "Correct — definitely."
                  : "Not quite. The correct spelling is definitely."}
              </p>
            )}
          </form>
        </div>
      </article>
    </div>
  );
}

function MethodologySection() {
  return (
    <section className="theme-card mx-auto max-w-7xl rounded-3xl p-6 sm:p-10 lg:p-12 my-4">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
            Built for genuine fluency
          </p>
          <h2 className="mt-3 text-3xl font-black leading-tight text-body-dark sm:text-4xl">
            From spoken phonemes to fluent academic reading.
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-muted-label">
            SpellyCraft combines auditory dictation, visual segmented gap completion,
            rapid real-word discrimination, and progressive reading timers inside a
            distraction-free workspace with zero paywalls.
          </p>
          <div className="mt-7 grid grid-cols-2 gap-3">
            <div className="theme-card-soft rounded-2xl p-4">
              <p className="text-xl sm:text-2xl font-black text-plum font-mono">3-Pass</p>
              <p className="mt-1 text-xs sm:text-sm text-muted-label">
                Decode words first, then accelerate reading WPM
              </p>
            </div>
            <div className="theme-card-soft rounded-2xl p-4">
              <p className="text-xl sm:text-2xl font-black text-plum font-mono">Active</p>
              <p className="mt-1 text-xs sm:text-sm text-muted-label">
                Audio recall, C-test tiles &amp; mistake queues
              </p>
            </div>
          </div>
        </div>

        <div className="theme-card-accent rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-plum">
            <HiCheckBadge className="h-5 w-5" />
            <span>Why Learners Stay Consistent</span>
          </div>
          <p className="text-2xl sm:text-3xl font-black leading-tight text-body-dark">
            Every skill reinforces the next: hear clearly, spell accurately, read effortlessly.
          </p>
          <div className="grid gap-3 pt-2 border-t border-plum/15 text-sm">
            <div className="theme-card rounded-xl p-3.5">
              <p className="font-bold text-body-dark">Distraction-Free Word Practice</p>
              <p className="mt-0.5 text-xs text-muted-label">
                Timed &amp; untimed drills plus dark palettes engineered for long study sessions.
              </p>
            </div>
            <div className="theme-card rounded-xl p-3.5">
              <p className="font-bold text-body-dark">Dedicated Public Dictionary</p>
              <p className="mt-0.5 text-xs text-muted-label">
                Explore IPA phonetics, definitions, and synonyms anytime cleanly on /dictionary.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-hidden bg-white text-body-dark">
      <PublicNavbar />

      <main className="flex-1">
        <ScrimmedHeroStage />

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mx-auto mb-8 max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-plum">
              Move beyond spell-check
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Fixing a word is not the same as knowing it.
            </h2>
            <p className="mt-3 text-base sm:text-lg leading-relaxed text-muted-label">
              Silent red underlines mask recurring errors. Active retrieval strengthens
              how you hear, spell, read, and recognize words under time pressure.
            </p>
          </div>
          <ComparisonPanel />
        </section>

        <section className="theme-section">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-plum">
                Six connected training engines
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                Every tool you need to command written &amp; spoken English.
              </h2>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <FeatureCard key={feature.title} {...feature} />
              ))}
            </div>
          </div>
        </section>

        <div className="px-4 sm:px-6">
          <MethodologySection />
        </div>

        <section className="px-4 py-12 text-center sm:px-6 lg:py-16">
          <div className="theme-spotlight mx-auto max-w-4xl rounded-3xl px-5 py-10 shadow-sm sm:px-10 sm:py-14">
            <HiHeart className="mx-auto h-8 w-8 text-plum" aria-hidden="true" />
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              Start a sharper English practice routine today.
            </h2>
            <p className="mx-auto mt-3 max-w-xl leading-relaxed text-muted-label">
              Explore audio flashcards, blind spelling dictation, segmented gap fill,
              and 3-Pass reading drills in seconds.
            </p>
            <Link
              to="/workspace/flashcard"
              className="imlaa-btn-primary mt-7 min-h-14 justify-center gap-2 px-8 text-lg font-black shadow-lg shadow-plum/25"
            >
              Enter Workspace
              <HiArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <MinimalFooter />
    </div>
  );
}
