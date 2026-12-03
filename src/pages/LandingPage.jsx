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
      "Import CSV/TSV vocabulary sets into your workspace, track progress dials and mistake queues, and export a verified study certificate.",
    label: "Personalize & Track",
  },
];

function HeroVisualBrief() {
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
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="theme-card rounded-3xl p-4 sm:p-5 shadow-2xl space-y-4 overflow-hidden"
      aria-label="Visual showcase of SpellyCraft learning tools"
    >
      {/* Generated Editorial Artwork Header */}
      <div className="relative overflow-hidden rounded-2xl border border-plum/15 aspect-16/9">
        <img
          src={heroShowcaseImg}
          alt="SpellyCraft studio preview showing audio phoneme waveforms, segmented letter tiles, reading timer, and flashcard"
          className="h-full w-full object-cover"
        />
        <button
          type="button"
          onClick={() => speakWithMicrosoftTTS("SpellyCraft sharpens English orthography and fluency.")}
          aria-label="Play pronunciation sample"
          className="absolute bottom-3 right-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-plum/95 px-3.5 text-xs font-bold text-white shadow-lg backdrop-blur-xs hover:bg-plum transition active:scale-95 cursor-pointer"
        >
          <HiSpeakerWave className="h-4 w-4" aria-hidden="true" />
          <span>Hear Sample</span>
        </button>
      </div>

      {/* Interactive Mode Switcher Strip */}
      <div className="grid grid-cols-4 gap-1.5" role="tablist" aria-label="Workspace modes">
        {HERO_MODES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={activeSlide === idx}
            onClick={() => setActiveSlide(idx)}
            className={`min-h-11 rounded-xl px-2 text-[11px] sm:text-xs font-bold transition-all cursor-pointer active:scale-95 ${
              activeSlide === idx
                ? "bg-plum text-white shadow-xs"
                : "theme-card-soft text-muted-label hover:text-body-dark"
            }`}
          >
            {item.tab}
          </button>
        ))}
      </div>

      {/* Animated Brief Readout */}
      <div
        key={active.id}
        className="theme-card-soft rounded-2xl p-4 space-y-1.5 animate-tab-enter"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-plum">
            {active.tag}
          </span>
          <span className="rounded-full bg-plum-light px-2.5 py-0.5 font-mono text-[11px] font-bold text-plum">
            {active.badge}
          </span>
        </div>
        <h2 className="text-base sm:text-lg font-bold text-body-dark leading-snug">
          {active.headline}
        </h2>
        <p className="text-xs sm:text-sm text-muted-label leading-relaxed">
          {active.detail}
        </p>
      </div>
    </div>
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
    <section className="theme-card mx-auto max-w-6xl rounded-3xl p-6 sm:p-10 lg:p-12 my-4">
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
              <p className="font-bold text-body-dark">Instant Dictionary Integration</p>
              <p className="mt-0.5 text-xs text-muted-label">
                Tap any unfamiliar word while reading to view IPA, examples, and save cards.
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

      <main className="flex-1 pt-24">
        <section className="theme-hero">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-10 lg:py-16">
            <div className="lg:col-span-6">
              <p className="theme-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                English Orthography, Pronunciation &amp; Reading
              </p>
              <h1 className="mt-5 text-3xl font-black leading-[1.08] tracking-tight text-body-dark sm:text-4xl lg:text-5xl">
                Master English spelling, sound recall, and rapid reading.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-label sm:text-lg">
                Train ear-to-spelling recall across 2,000+ academic words, practise
                segmented gap completion, build 210+ WPM reading speed, and strengthen
                grammar—all in one unified workspace.
              </p>
              <p className="mt-3 max-w-xl text-sm font-medium text-body-dark/80">
                100% free core study platform with eye-comfort dark palettes included.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/workspace/flashcard"
                  className="imlaa-btn-primary min-h-12 justify-center gap-2 px-6 text-base font-bold shadow-lg shadow-plum/20"
                >
                  Enter Workspace
                  <HiArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
                <Link
                  to="/register"
                  className="imlaa-btn-secondary min-h-12 justify-center px-6 text-base font-bold"
                >
                  Create Free Account
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroVisualBrief />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-18">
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
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-18">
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

        <section className="px-4 py-14 text-center sm:px-6 lg:py-18">
          <div className="theme-spotlight mx-auto max-w-3xl rounded-3xl px-5 py-10 shadow-sm sm:px-10 sm:py-14">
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
