import { useEffect, useState } from "react";
import {
  HiBolt,
  HiChevronLeft,
  HiChevronRight,
  HiSpeakerWave,
} from "react-icons/hi2";
import heroShowcaseImg from "../../assets/generated/hero-showcase.jpg";
import slideGapfillImg from "../../assets/generated/slide-gapfill.jpg";
import slideOrthographyImg from "../../assets/generated/slide-orthography.jpg";
import SpeedometerGauge from "../dashboard/SpeedometerGauge";

const SLIDES = [
  {
    id: "orthography",
    badge: "01 · Acoustic Spelling",
    title: "Master Orthography by Ear",
    caption:
      "Listen to natural pronunciation first, retrieve the exact spelling without visual hints, and lock double letters into memory.",
    image: slideOrthographyImg,
    imageAlt: "Acoustic spelling tiles and audio phoneme soundwave illustration",
    hasAudioDemo: true,
  },
  {
    id: "gapfill",
    badge: "02 · Word Completion & Discrimination",
    title: "Segmented Gap Fill & Word Check",
    caption:
      "Fill context-driven segmented letter boxes and test vocabulary instincts in distraction-free Yes/No English rounds.",
    image: slideGapfillImg,
    imageAlt: "Segmented letter boxes and English verification pills illustration",
  },
  {
    id: "reading",
    badge: "03 · Active Reading Fluency",
    title: "3-Pass Reading Speed & Word Cards",
    caption:
      "Train from 140 to 220+ WPM using timed reading passes, instant IPA dictionary popups, and reviewable saved word cards.",
    image: null,
  },
  {
    id: "suite",
    badge: "04 · All-in-One Workspace",
    title: "Vocabulary, Grammar & Speed Analytics",
    caption:
      "Track mastery dials, multi-language word meanings, syntax drills, and custom word lists inside one focused study shell.",
    image: heroShowcaseImg,
    imageAlt: "SpellyCraft unified study studio collage",
  },
];

export default function AuthFeatureCarousel({ playingAudio, onPlaySample }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReducedMotion) return undefined;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const current = SLIDES[activeIndex];

  const handleStep = (delta) => {
    setActiveIndex((prev) => (prev + delta + SLIDES.length) % SLIDES.length);
  };

  return (
    <section
      aria-label="SpellyCraft feature showcase carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="theme-card rounded-3xl p-5 sm:p-7 shadow-lg space-y-5 overflow-hidden"
    >
      {/* Visual Stage */}
      <div
        key={current.id}
        className="animate-tab-enter space-y-5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="imlaa-badge text-xs font-bold tracking-wide">
            {current.badge}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous feature slide"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-plum/20 text-plum hover:bg-plum/10 transition active:scale-95 cursor-pointer"
            >
              <HiChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next feature slide"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-plum/20 text-plum hover:bg-plum/10 transition active:scale-95 cursor-pointer"
            >
              <HiChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Clean Image / Dial Frame */}
        {current.image ? (
          <div className="overflow-hidden rounded-2xl border border-plum/15 bg-plum-light/20 aspect-16/10">
            <img
              src={current.image}
              alt={current.imageAlt}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="theme-card-accent rounded-2xl border border-plum/20 p-6 sm:p-8 aspect-16/10 flex flex-col items-center justify-center gap-3">
            <SpeedometerGauge
              value={78}
              valueText="215 WPM"
              label="Target Reading Pace"
              badge="Pass 3 Drill"
              sublabel="Adaptive timing · Quick Dictionary & Saved Word Cards"
            />
            <div className="inline-flex items-center gap-2 rounded-full bg-plum-light px-3 py-1 text-xs font-semibold text-plum">
              <HiBolt className="h-3.5 w-3.5" />
              <span>Look up any word &amp; save clean review cards</span>
            </div>
          </div>
        )}

        {/* Brief Caption + Optional Sound Check */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-body-dark">
              {current.title}
            </h2>
            <p className="text-sm text-muted-label leading-relaxed">
              {current.caption}
            </p>
          </div>

          {current.hasAudioDemo && (
            <button
              type="button"
              onClick={onPlaySample}
              aria-label="Listen to /ˈspɛl.i.kræft/ pronunciation sample"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-plum px-3.5 text-xs font-bold text-white shadow-xs hover:bg-plum-hover transition active:scale-95 cursor-pointer"
            >
              <HiSpeakerWave
                className={`h-4 w-4 ${playingAudio ? "animate-pulse" : ""}`}
              />
              <span>Hear /ˈspɛl.i.kræft/</span>
            </button>
          )}
        </div>
      </div>

      {/* Carousel Progress Bar Indicators */}
      <div className="flex items-center justify-between gap-3 border-t border-plum/10 pt-3">
        <div className="flex items-center gap-2" role="tablist" aria-label="Feature slides">
          {SLIDES.map((slide, idx) => {
            const selected = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`Slide ${idx + 1}: ${slide.title}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  selected ? "w-8 bg-plum" : "w-2.5 bg-plum/25 hover:bg-plum/45"
                }`}
              />
            );
          })}
        </div>
        <span className="font-mono text-xs font-semibold text-muted-label">
          0{activeIndex + 1} / 0{SLIDES.length}
        </span>
      </div>
    </section>
  );
}
