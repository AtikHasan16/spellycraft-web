import { useState } from "react";
import { Link } from "react-router";
import {
  HiArrowUpRight,
  HiBookOpen,
  HiCheckCircle,
  HiMusicalNote,
  HiSparkles,
  HiSpeakerWave,
} from "react-icons/hi2";
import { speakWithMicrosoftTTS } from "../../utils/speechTts";

const OVERLAY_FEATURES = [
  {
    step: "01",
    badge: "IELTS Reading test",
    icon: HiBookOpen,
    accentRing: "border-plum/30",
    badgeBg: "bg-plum/10 text-plum",
    title: "The same split screen you'll sit on test day.",
    summary:
      "Read multi-paragraph academic passages alongside numbered question sheets. After marking, inspect exact evidence highlights and explanation notes.",
    bullets: [
      "Split-screen Passage + Questions layout",
      "True / False / Not Given & Matching headings",
      "Instant answer review with passage anchors",
    ],
    ctaLabel: "Explore IELTS Reading",
    ctaTo: "/ielts",
    stickyOffset: "lg:top-18",
    zClass: "z-10",
    url: "spellycraft.com/ielts-workspace/reading-mock",
    modes: ["Strict mode", "Practice mode", "Review mode"],
    defaultMode: 2,
  },
  {
    step: "02",
    badge: "IELTS Listening test",
    icon: HiMusicalNote,
    accentRing: "border-amber-500/35",
    badgeBg: "bg-amber-500/12 text-amber-600",
    title: "Answer while the recording plays, just like the exam.",
    summary:
      "Relax timing when learning: pause, rewind tricky accents, jump cleanly across Sections 1 to 4, and tune playback speed before timed runs.",
    bullets: [
      "Pause, rewind and seek across parts",
      "Variable playback speed control (0.85×–1.25×)",
      "One-click jump across Parts 1 to 4",
    ],
    ctaLabel: "Preview Listening studio",
    ctaTo: "/ielts",
    stickyOffset: "lg:top-22",
    zClass: "z-20",
    url: "spellycraft.com/ielts-workspace/listening-mock",
    modes: ["Strict mode", "Practice mode", "Review mode"],
    defaultMode: 1,
  },
  {
    step: "03",
    badge: "Duolingo English Test",
    icon: HiSparkles,
    accentRing: "border-emerald-500/35",
    badgeBg: "bg-emerald-500/12 text-emerald-600",
    title: "Adaptive DET tasks routed around your live band.",
    summary:
      "Train all 13 official Duolingo English Test item types—from Read & Complete letter boxes to Listen & Type—mapped to the 10–160 integrated score scale.",
    bullets: [
      "5-tier computer-adaptive item selection",
      "Read & Complete, Listen & Type, Interactive Reading",
      "10–160 subscores with CEFR concordance",
    ],
    ctaLabel: "Open DET preview",
    ctaTo: "/det",
    stickyOffset: "lg:top-26",
    zClass: "z-30",
    url: "spellycraft.com/det-workspace",
    modes: ["Adaptive Pool", "Task Practice", "Score View"],
    defaultMode: 0,
  },
  {
    step: "04",
    badge: "Spelling & Skills Lab",
    icon: HiSpeakerWave,
    accentRing: "border-plum/30",
    badgeBg: "bg-plum/10 text-plum",
    title: "Hear cleanly first, then build pure orthographic recall.",
    summary:
      "Combine blind neural audio dictation, C-test segmented word completion, and 3-Pass paced reading inside one calm workspace built for lasting memory.",
    bullets: [
      "Blind acoustic dictation without visual hints",
      "Segmented letter-box Gap Fill & Yes/No speed decks",
      "3-Pass timed reading ramp (140 → 220+ WPM)",
    ],
    ctaLabel: "Enter Spelling workspace",
    ctaTo: "/workspace/spelling",
    stickyOffset: "lg:top-30",
    zClass: "z-40",
    url: "spellycraft.com/workspace/skills",
    modes: ["Dictation", "Gap Fill", "3-Pass WPM"],
    defaultMode: 0,
  },
];

function ReadingMockScreen({ modeIndex }) {
  const isReview = modeIndex === 2;
  const isStrict = modeIndex === 0;
  return (
    <div className="theme-card grid grid-cols-12 gap-3 p-4 text-left text-xs">
      <div className="col-span-12 flex items-center justify-between border-b border-plum/15 pb-2.5">
        <span className="font-bold text-body-dark">Cambridge 18 · Reading Part 1</span>
        <span
          className={`rounded-full px-2.5 py-0.5 font-semibold ${
            isReview
              ? "bg-emerald-500/15 text-emerald-600"
              : isStrict
                ? "bg-rose-500/15 text-rose-600"
                : "bg-plum/12 text-plum"
          }`}
        >
          {isReview ? "Band 8.0 · 35/40" : isStrict ? "42:18 Left · Strict" : "Hints Enabled"}
        </span>
      </div>

      <div className="col-span-7 space-y-2 rounded-xl border border-plum/10 p-3 font-reading text-xs leading-relaxed text-muted-label">
        <p className="font-bold text-body-dark">Urban Microclimates</p>
        <p>
          Dense street canyons alter radiative cooling after sunset,{" "}
          <span
            className={
              isReview
                ? "rounded bg-emerald-500/15 px-1 font-semibold text-body-dark"
                : ""
            }
          >
            requiring permeable pavements
          </span>{" "}
          to lower nocturnal heat islands.
        </p>
      </div>

      <div className="col-span-5 space-y-2">
        <div className="theme-card-soft rounded-xl p-2.5">
          <p className="font-semibold text-body-dark">Q1 · Permeable stone?</p>
          <p className="mt-1 font-mono text-xs text-plum">
            {isReview ? "TRUE ✓ (Para B)" : isStrict ? "Selected: TRUE" : "Check Para B"}
          </p>
        </div>
        <div className="theme-card-soft rounded-xl p-2.5">
          <p className="font-semibold text-body-dark">Q2 · Thermal lag</p>
          <p className="mt-1 font-mono text-xs text-muted-label">
            {isReview ? "NOCTURNAL ✓" : "nocturnal"}
          </p>
        </div>
      </div>
    </div>
  );
}

function ListeningMockScreen({ modeIndex }) {
  const isStrict = modeIndex === 0;
  return (
    <div className="theme-card space-y-3 p-4 text-left text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-plum/15 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-plum text-white font-bold">
            ▶
          </span>
          <span className="font-mono font-semibold text-body-dark">02:14 / 06:40</span>
        </div>
        <span className="rounded-lg border border-plum/20 px-2 py-0.5 font-mono text-plum">
          {isStrict ? "1.0× Locked" : "1.1× · Seekable"}
        </span>
      </div>

      <div className="space-y-2 rounded-xl border border-plum/10 p-3">
        <p className="font-bold text-body-dark">Riverside Community Garden Enquiry</p>
        <div className="grid grid-cols-2 gap-2 text-muted-label">
          <div className="rounded-lg border border-plum/15 px-2.5 py-1.5">
            Plot focus: <span className="font-mono font-bold text-body-dark">herbs</span>
          </div>
          <div className="rounded-lg border border-plum/15 px-2.5 py-1.5">
            Road name: <span className="font-mono font-bold text-plum">Millbank</span>
          </div>
          <div className="rounded-lg border border-plum/15 px-2.5 py-1.5">
            Fee deposit: <span className="font-mono font-bold text-body-dark">£18</span>
          </div>
          <div className="rounded-lg border border-plum/15 px-2.5 py-1.5">
            Session day: <span className="font-mono font-bold text-body-dark">Tuesday</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetMockScreen({ modeIndex }) {
  const showScore = modeIndex === 2;
  return (
    <div className="theme-card space-y-3 p-4 text-left text-xs">
      <div className="flex items-center justify-between border-b border-plum/15 pb-2.5">
        <span className="font-bold text-body-dark">
          {showScore ? "Estimated DET Profile" : "Read & Complete · Adaptive Tier 4"}
        </span>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono font-bold text-emerald-600">
          {showScore ? "135 / 160 · C1" : "02:38"}
        </span>
      </div>

      {showScore ? (
        <div className="grid grid-cols-2 gap-2.5">
          {[
            ["Literacy", "135"],
            ["Comprehension", "140"],
            ["Conversation", "130"],
            ["Production", "125"],
          ].map(([label, score]) => (
            <div key={label} className="theme-card-soft rounded-xl p-2.5 flex items-center justify-between">
              <span className="text-muted-label">{label}</span>
              <span className="font-mono font-black text-plum">{score}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2 rounded-xl border border-plum/10 p-3 font-reading leading-loose text-muted-label">
          <p>
            Early urban observatories required{" "}
            <span className="inline-flex gap-0.5 rounded bg-plum/10 px-1.5 py-0.5 font-mono font-bold text-plum">
              pre·c·i·s·e
            </span>{" "}
            calibration before{" "}
            <span className="inline-flex gap-0.5 rounded bg-plum/10 px-1.5 py-0.5 font-mono font-bold text-plum">
              con·tin·u·ous
            </span>{" "}
            photometric logging could stabilize.
          </p>
        </div>
      )}
    </div>
  );
}

function SpellingMockScreen({ modeIndex }) {
  return (
    <div className="theme-card space-y-3 p-4 text-left text-xs">
      <div className="flex items-center justify-between border-b border-plum/15 pb-2.5">
        <span className="font-bold text-body-dark">
          {modeIndex === 2
            ? "3-Pass Reading Pace"
            : modeIndex === 1
              ? "Segmented C-Test Gap Fill"
              : "Blind Acoustic Dictation"}
        </span>
        <button
          type="button"
          onClick={() => speakWithMicrosoftTTS("accommodate")}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-plum/25 px-2.5 font-semibold text-plum hover:bg-plum/10 cursor-pointer"
        >
          <HiSpeakerWave className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Hear word</span>
        </button>
      </div>

      <div className="theme-card-soft rounded-xl p-3 space-y-2">
        <div className="flex items-center justify-between font-mono text-xs text-muted-label">
          <span>/əˈkɒm.ə.deɪt/ · C1 Academic</span>
          <span className="text-emerald-600 font-bold">210 WPM</span>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {["a", "c", "c", "o", "m", "m", "o", "d", "a", "t", "e"].map((ch, idx) => (
            <span
              key={`${ch}-${idx}`}
              className="flex h-8 w-7 items-center justify-center rounded-lg border border-plum/25 font-mono text-sm font-bold text-body-dark"
            >
              {ch}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ShowcaseOverlayCard({ item }) {
  const [selectedMode, setSelectedMode] = useState(item.defaultMode);
  const Icon = item.icon;

  return (
    <article
      className={`${item.stickyOffset} ${item.zClass} lg:sticky theme-card rounded-3xl border border-plum/15 p-6 shadow-xl sm:p-9 transition-shadow`}
    >
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left Copy */}
        <div className="space-y-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.badgeBg}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-sm font-bold text-body-dark">{item.badge}</span>
            </div>
            <span className="font-mono text-xs font-bold text-muted-label">{item.step}</span>
          </div>

          <h3 className="text-2xl font-black leading-tight tracking-tight text-body-dark sm:text-3xl">
            {item.title}
          </h3>

          <p className="text-sm leading-relaxed text-muted-label sm:text-base">{item.summary}</p>

          <ul className="space-y-2 pt-1">
            {item.bullets.map((line) => (
              <li key={line} className="flex items-start gap-2.5 text-sm text-body-dark">
                <HiCheckCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-plum"
                  aria-hidden="true"
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <div className="pt-1">
            <Link
              to={item.ctaTo}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-plum hover:underline"
            >
              <span>{item.ctaLabel}</span>
              <HiArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Right Browser Preview Frame + Mode Pills */}
        <div className="space-y-3 lg:col-span-7">
          <div
            className="mx-auto flex w-fit flex-wrap items-center gap-1 rounded-full border border-plum/15 bg-plum/5 p-1"
            role="tablist"
            aria-label={`${item.badge} preview modes`}
          >
            {item.modes.map((mode, idx) => (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={selectedMode === idx}
                onClick={() => setSelectedMode(idx)}
                className={`min-h-11 rounded-xl px-3.5 text-xs font-semibold transition cursor-pointer ${
                  selectedMode === idx
                    ? "bg-plum text-white shadow-xs"
                    : "text-muted-label hover:text-body-dark"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div
            className={`overflow-hidden rounded-2xl border-2 ${item.accentRing} shadow-lg`}
          >
            {/* Mini Browser Chrome */}
            <div className="flex items-center justify-between border-b border-plum/15 bg-plum/5 px-3.5 py-2">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-plum/30" />
                <span className="h-2.5 w-2.5 rounded-full bg-plum/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-plum/15" />
              </div>
              <span className="rounded-full border border-plum/15 px-3 py-0.5 font-mono text-xs text-muted-label">
                {item.url}
              </span>
              <span className="w-8" aria-hidden="true" />
            </div>

            {item.step === "01" && <ReadingMockScreen modeIndex={selectedMode} />}
            {item.step === "02" && <ListeningMockScreen modeIndex={selectedMode} />}
            {item.step === "03" && <DetMockScreen modeIndex={selectedMode} />}
            {item.step === "04" && <SpellingMockScreen modeIndex={selectedMode} />}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function StackedFeatureDeck() {
  return (
    <section
      aria-label="Interactive workspace feature previews"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20"
    >
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
          Built Around Real Exam Interfaces
        </p>
        <h2 className="mt-3 text-3xl font-black tracking-tight text-body-dark sm:text-4xl">
          One quiet workspace for orthography, IELTS &amp; DET.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-label sm:text-base">
          Scroll to step through live split-screen views across mock exams and core recall drills.
        </p>
      </div>

      <div className="space-y-8 pb-6">
        {OVERLAY_FEATURES.map((item) => (
          <ShowcaseOverlayCard key={item.step} item={item} />
        ))}
      </div>
    </section>
  );
}
