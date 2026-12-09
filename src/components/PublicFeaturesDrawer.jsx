import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  HiArrowRight,
  HiChevronLeft,
  HiChevronRight,
  HiSparkles,
  HiXMark,
} from "react-icons/hi2";
import { GIT_RELEASE_SNAPSHOT } from "../data/releaseChangelogData";

const SPOTLIGHT_DROPS = [
  {
    tag: "IELTS Mock Suite · Coming Soon",
    title: "Cambridge 15–20 + 5 Original Mock Rooms",
    summary: "Preview Listening, Reading Split-Screen, Writing Task 1/2, and Speaking routes publicly.",
    to: "/ielts",
    cta: "Preview IELTS Hub",
  },
  {
    tag: "Duolingo English Test · Coming Soon",
    title: "Adaptive 13 Question Types & 10–160 Scale",
    summary: "Explore Read & Complete, Listen & Type, and Integrated Literacy/Production tracks.",
    to: "/det",
    cta: "Preview DET Hub",
  },
  {
    tag: "Core Practice · Live Now",
    title: "Acoustic Spelling & 3-Pass Reading Lab",
    summary: "Build recall from neural speech audio, C-test letter tiles, and timed reading passes.",
    to: "/workspace/skills",
    cta: "Open Skills Lab",
  },
  {
    tag: "Open Dictionary · Live Now",
    title: "Instant IPA Phonetics & Pronunciation Lookup",
    summary: "Look up spoken pronunciations, syllables, and definitions anytime without signing in.",
    to: "/dictionary",
    cta: "Search Dictionary",
  },
];

export default function PublicFeaturesDrawer({ open, onClose }) {
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReducedMotion) return undefined;

    const timer = window.setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % SPOTLIGHT_DROPS.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [open]);

  if (!open) return null;

  const activeDrop = SPOTLIGHT_DROPS[spotlightIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Latest SpellyCraft features"
      className="fixed inset-0 z-[70] flex justify-end"
    >
      <button
        type="button"
        aria-label="Close latest features drawer"
        onClick={onClose}
        className="flex-1 bg-black/70 backdrop-blur-md cursor-pointer"
      />

      <aside className="theme-drawer-panel relative flex h-full w-full max-w-md flex-col border-l border-plum/20 shadow-2xl animate-tab-enter">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-plum/15 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-plum/10 text-plum">
              <HiSparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-black text-body-dark">Latest Features</h2>
              <p className="text-xs text-muted-label">Periodic studio spotlight &amp; releases</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close latest features"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-plum/15 text-muted-label hover:bg-plum/10 hover:text-plum transition cursor-pointer"
          >
            <HiXMark className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-6">
          {/* Auto-Rotating Periodic Feature Spotlight */}
          <div className="theme-card-accent rounded-2xl border border-plum/25 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-plum px-2.5 py-0.5 text-xs font-bold text-white">
                {activeDrop.tag}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous spotlight feature"
                  onClick={() =>
                    setSpotlightIndex(
                      (prev) => (prev - 1 + SPOTLIGHT_DROPS.length) % SPOTLIGHT_DROPS.length,
                    )
                  }
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-plum/20 text-plum hover:bg-plum/10 cursor-pointer"
                >
                  <HiChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next spotlight feature"
                  onClick={() =>
                    setSpotlightIndex((prev) => (prev + 1) % SPOTLIGHT_DROPS.length)
                  }
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-plum/20 text-plum hover:bg-plum/10 cursor-pointer"
                >
                  <HiChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div key={activeDrop.title} className="animate-tab-enter space-y-1.5">
              <h3 className="text-lg font-black leading-snug text-body-dark">
                {activeDrop.title}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-muted-label">
                {activeDrop.summary}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <Link
                to={activeDrop.to}
                onClick={onClose}
                className="imlaa-btn-primary min-h-11 gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold"
              >
                <span>{activeDrop.cta}</span>
                <HiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <span className="font-mono text-xs text-muted-label">
                {spotlightIndex + 1} / {SPOTLIGHT_DROPS.length}
              </span>
            </div>
          </div>

          {/* Release Changelog Feed */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-muted-label">
              Recent Release History
            </h3>

            {GIT_RELEASE_SNAPSHOT.slice(0, 3).map((release) => (
              <article
                key={release.version}
                className="theme-card rounded-2xl p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2">
                    <span className="rounded-lg bg-plum/10 px-2 py-0.5 font-mono text-xs font-bold text-plum">
                      {release.version}
                    </span>
                    <span className="text-xs font-semibold text-muted-label">
                      {release.badge}
                    </span>
                  </span>
                  <time className="text-xs text-muted-label">{release.date}</time>
                </div>

                <h4 className="text-sm font-bold text-body-dark leading-snug">
                  {release.title}
                </h4>

                <ul className="space-y-1.5 text-xs leading-relaxed text-muted-label">
                  {release.highlights.slice(0, 2).map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-plum" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
