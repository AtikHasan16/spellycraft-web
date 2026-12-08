import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  HiArrowRight,
  HiArrowTopRightOnSquare,
  HiBookOpen,
  HiSpeakerWave,
} from "react-icons/hi2";
import heroShowcaseImg from "../assets/generated/hero-showcase.jpg";
import heroGapFillImg from "../assets/generated/slide-gapfill.jpg";
import heroOrthographyImg from "../assets/generated/slide-orthography.jpg";
import MinimalFooter from "../components/MinimalFooter";
import PublicNavbar from "../components/PublicNavbar";
import DecorativeFaqSection from "../components/landing/DecorativeFaqSection";
import StackedFeatureDeck from "../components/landing/StackedFeatureDeck";
import { CURATED_STUDY_RESOURCES } from "../data/externalResourcesData";
import { speakWithMicrosoftTTS } from "../utils/speechTts";

const HERO_BACKGROUNDS = [heroShowcaseImg, heroOrthographyImg, heroGapFillImg];

const INTERNAL_HUBS = [
  {
    to: "/resources",
    tag: "Printable & Curated",
    title: "Free Study Resource Library",
    detail: "Academic word packs, audio-linked sheets, and member study sets.",
  },
  {
    to: "/dictionary",
    tag: "Live Phonetics",
    title: "Open IPA Dictionary",
    detail: "Look up syllables, phonetic stress, definitions, and synonyms anytime.",
  },
  {
    to: "/ielts",
    tag: "Coming Soon",
    title: "IELTS Academic & GT Hub",
    detail: "Cambridge 15–20 + 5 original mocks with CD-mode & Practice-mode rooms.",
  },
  {
    to: "/det",
    tag: "Coming Soon",
    title: "Duolingo English Test Hub",
    detail: "Adaptive 10–160 practice mocks and all 13 individual DET question types.",
  },
];

function ScrimmedHeroStage() {
  const [bgIndex, setBgIndex] = useState(0);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReducedMotion) return undefined;

    const timer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % HERO_BACKGROUNDS.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      aria-label="Hero showcase"
      className="relative flex min-h-dvh w-full flex-col justify-center overflow-hidden bg-[#120b0e] px-4 pt-24 pb-16 text-center sm:px-8 sm:pt-28 sm:pb-20"
    >
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {HERO_BACKGROUNDS.map((src, index) => (
          <img
            key={src}
            src={src}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
              index === bgIndex ? "opacity-65 animate-hero-kenburns" : "opacity-0"
            }`}
          />
        ))}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 35%, rgba(72, 42, 50, 0.45) 0%, rgba(14, 8, 11, 0.84) 62%, rgba(9, 5, 7, 0.97) 100%)",
          }}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-black/30" />
      </div>

      <div className="relative z-20 mx-auto my-auto max-w-3xl space-y-5 animate-slide-up">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-3.5 py-1 text-xs uppercase tracking-[0.14em] text-white backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
          <span>Academic English Mastery</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-black leading-[1.05] tracking-tight text-white drop-shadow-md">
          Precision English spelling,
          <br className="hidden sm:inline" /> vocabulary, and fluency.
        </h1>

        <p className="mx-auto max-w-xl text-sm sm:text-lg leading-relaxed text-white/90 drop-shadow">
          Train acoustic recall, active reading speed, and exam readiness inside one distraction-free studio.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            to="/workspace/flashcard"
            className="imlaa-btn-primary min-h-12 gap-2 rounded-xl px-7 text-sm sm:text-base shadow-xl"
          >
            <span>Start learning free</span>
            <HiArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() =>
              speakWithMicrosoftTTS("SpellyCraft sharpens English orthography and fluency.")
            }
            aria-label="Play spoken sample"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/25 bg-black/35 px-5 text-sm text-white backdrop-blur-md transition hover:bg-white/15 active:scale-95 cursor-pointer"
          >
            <HiSpeakerWave className="h-4 w-4 text-emerald-300" aria-hidden="true" />
            <span>Hear sample</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function ResourcesEcosystemSection() {
  return (
    <section aria-label="Study resources and official exam portals" className="theme-section">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Study Resources &amp; Official Guides
            </p>
            <h2 className="text-3xl font-black tracking-tight text-body-dark sm:text-4xl">
              Direct tools, academic wordlists &amp; official exam portals.
            </h2>
          </div>
          <Link
            to="/resources"
            className="imlaa-btn-secondary min-h-11 gap-2 rounded-xl px-5 text-sm font-bold"
          >
            <HiBookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Open all resources</span>
          </Link>
        </div>

        {/* SpellyCraft Studio Hubs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INTERNAL_HUBS.map((hub) => (
            <Link
              key={hub.to}
              to={hub.to}
              className="group theme-card flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-plum/40 hover:shadow-md min-h-11"
            >
              <div className="space-y-2">
                <span className="inline-block rounded-full bg-plum/10 px-2.5 py-0.5 text-xs font-bold text-plum">
                  {hub.tag}
                </span>
                <h3 className="text-base font-bold text-body-dark group-hover:text-plum">
                  {hub.title}
                </h3>
                <p className="text-xs leading-relaxed text-muted-label">{hub.detail}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-plum">
                <span>Explore</span>
                <HiArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>

        {/* External Exam Bodies & Dictionaries */}
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {CURATED_STUDY_RESOURCES.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group theme-card-soft flex items-start justify-between gap-3 rounded-2xl p-4 transition hover:border-plum/35 min-h-11"
            >
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-plum">{item.tag}</p>
                <h3 className="text-sm font-bold text-body-dark group-hover:text-plum">
                  {item.name}
                </h3>
                <p className="text-xs leading-relaxed text-muted-label line-clamp-2">
                  {item.description}
                </p>
              </div>
              <HiArrowTopRightOnSquare
                className="mt-1 h-4 w-4 shrink-0 text-muted-label transition group-hover:text-plum"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-body-dark">
      <PublicNavbar flush />

      <main className="flex-1">
        <ScrimmedHeroStage />
        <StackedFeatureDeck />
        <ResourcesEcosystemSection />
        <DecorativeFaqSection />
      </main>

      <MinimalFooter />
    </div>
  );
}
