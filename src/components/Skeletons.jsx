import { useEffect, useState } from "react";

/**
 * Skeleton screens shaped like the real cards they stand in for.
 *
 * Every placeholder is built from the same theme tokens as the live UI
 * (`theme-card`, `theme-card-soft`, plum tints) so it matches the light and dark
 * palettes instead of hard-coding white/grey boxes. Each root exposes
 * role="status" plus screen-reader text, because a shimmering box tells assistive
 * tech nothing.
 */

/**
 * Delayed animated loader for public routes — stays transparent during fast (<180ms)
 * transitions and reveals an animated crest pulse only when loading takes longer.
 */
export function PublicRouteLoader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 180);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      role="status"
      aria-label="Loading page"
      className={`min-h-screen w-full flex flex-col items-center justify-center bg-[var(--surface-page)] text-body-dark transition-opacity duration-300 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <span className="sr-only">Loading page</span>
      {visible && (
        <div className="flex flex-col items-center gap-4 px-4 text-center">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl border-2 border-plum/30 animate-ping"
            />
            <span
              aria-hidden="true"
              className="absolute -inset-1.5 rounded-3xl border border-plum/20 border-t-plum animate-spin"
            />
            <img
              src="/logo192.png"
              alt=""
              width="44"
              height="44"
              className="relative h-11 w-11 rounded-xl shadow-sm"
            />
          </div>
          <p className="font-logo text-base tracking-tight text-body-dark">
            SpellyCraft<span className="text-plum">.</span>
          </p>
        </div>
      )}
    </div>
  );
}

function SkeletonFrame({ label = "Loading", className = "", children }) {
  return (
    <div role="status" aria-label={label} className={`animate-pulse ${className}`}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Bar primitive: one line of placeholder text. `soft` is the quieter tone. */
function Bar({ className = "", soft = false }) {
  return <div className={`rounded-full ${soft ? "bg-plum/20" : "bg-plum/30"} ${className}`} />;
}

/** Dashboard telemetry card: icon + label + speedometer arc + two soft sub-cards. */
export function SkeletonStat() {
  return (
    <SkeletonFrame
      label="Loading learning metrics"
      className="theme-card flex flex-col gap-4 rounded-3xl p-5 sm:p-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-plum/10" />
          <Bar className="h-3 w-28" />
        </div>
        <Bar className="h-3 w-12" soft />
      </div>

      {/* Compact half-circle arc matching SpeedometerGauge */}
      <div className="relative mx-auto h-20 w-36">
        <div className="absolute inset-x-0 bottom-0 h-20 rounded-t-full border-[8px] border-b-0 border-plum/10" />
        <Bar className="absolute bottom-3 left-1/2 h-4 w-16 -translate-x-1/2" />
      </div>

      <div className="grid grid-cols-2 gap-2.5 border-t border-plum/10 pt-3">
        {[0, 1].map((slot) => (
          <div key={slot} className="theme-card-soft space-y-2 rounded-xl px-3 py-2">
            <Bar className="h-2.5 w-20" soft />
            <Bar className="h-4 w-10" />
          </div>
        ))}
      </div>
    </SkeletonFrame>
  );
}

/** Corpus directory card: category + status pill, title, corpus chip, progress bar. */
export function SkeletonCorpusGrid({ count = 3 }) {
  return (
    <SkeletonFrame
      label="Loading corpus sets"
      className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex min-h-[180px] flex-col justify-between space-y-4 rounded-xl border border-plum/20 bg-plum/5 p-5"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Bar className="h-3 w-20" soft />
              <Bar className="h-4 w-16 rounded-md" />
            </div>
            <Bar className="h-5 w-3/4" />
            <Bar className="h-4 w-32 rounded-md" soft />
          </div>
          <div className="space-y-2 border-t border-plum/10 pt-2">
            <div className="flex items-center justify-between">
              <Bar className="h-2.5 w-28" soft />
              <Bar className="h-2.5 w-8" soft />
            </div>
            <Bar className="h-2 w-full" soft />
            <div className="flex items-center justify-between pt-2">
              <Bar className="h-3 w-16" soft />
              <div className="h-7 w-20 rounded-lg bg-plum/15" />
            </div>
          </div>
        </div>
      ))}
    </SkeletonFrame>
  );
}

/** Saved word cards: word + part-of-speech pill, meaning lines, synonym chips. */
export function SkeletonWordCards({ count = 3 }) {
  return (
    <SkeletonFrame
      label="Loading saved word cards"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="theme-card flex flex-col justify-between gap-4 rounded-2xl p-5"
        >
          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <Bar className="h-6 w-28" />
              <Bar className="h-4 w-12 rounded-full" soft />
            </div>
            <div className="space-y-2">
              <Bar className="h-3 w-full" soft />
              <Bar className="h-3 w-4/5" soft />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <Bar className="h-5 w-14 rounded-full" soft />
              <Bar className="h-5 w-16 rounded-full" soft />
              <Bar className="h-5 w-12 rounded-full" soft />
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-plum/10 pt-3">
            <Bar className="h-3 w-24" soft />
            <Bar className="h-7 w-20 rounded-lg" soft />
          </div>
        </div>
      ))}
    </SkeletonFrame>
  );
}

/** Dictionary result: word + IPA header, definition block, example card, synonym columns. */
export function SkeletonDictionaryEntry() {
  return (
    <SkeletonFrame
      label="Looking up the word"
      className="theme-card space-y-5 rounded-3xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-plum/15 pb-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <Bar className="h-9 w-40" />
            <Bar className="h-5 w-14 rounded-full" soft />
          </div>
          <Bar className="h-4 w-28" soft />
        </div>
        <div className="h-11 w-32 rounded-xl bg-plum/10" />
      </div>

      <div className="space-y-2">
        <Bar className="h-3 w-36" soft />
        <Bar className="h-4 w-full" />
        <Bar className="h-4 w-11/12" soft />
        <Bar className="h-4 w-2/3" soft />
      </div>

      <div className="theme-card-soft space-y-2 rounded-2xl p-4">
        <Bar className="h-3 w-28" soft />
        <Bar className="h-4 w-5/6" soft />
      </div>

      <div className="grid gap-4 border-t border-plum/15 pt-2 sm:grid-cols-2">
        {[0, 1].map((column) => (
          <div key={column} className="space-y-2">
            <Bar className="h-3 w-24" soft />
            <div className="flex flex-wrap gap-1.5">
              <Bar className="h-6 w-16 rounded-full" soft />
              <Bar className="h-6 w-20 rounded-full" soft />
              <Bar className="h-6 w-14 rounded-full" soft />
            </div>
          </div>
        ))}
      </div>
    </SkeletonFrame>
  );
}

/** Compact word card used by the Quick Dictionary popup. */
export function SkeletonWordMeaning({ compact = true }) {
  return (
    <SkeletonFrame
      label="Looking up the word"
      className={`theme-card space-y-3 rounded-2xl ${compact ? "p-4" : "p-5"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bar className="h-5 w-24" />
          <Bar className="h-4 w-12 rounded-full" soft />
          <Bar className="h-3 w-16" soft />
        </div>
        <div className="flex shrink-0 gap-1.5">
          <div className="h-11 w-11 rounded-xl bg-plum/15" />
          <div className="h-11 w-24 rounded-xl bg-plum/15" />
        </div>
      </div>

      <div className="space-y-2">
        <Bar className="h-2.5 w-28" soft />
        <Bar className="h-3 w-full" soft />
        <Bar className="h-3 w-5/6" soft />
      </div>

      <div className="theme-card-soft space-y-2 rounded-xl p-3">
        <Bar className="h-2.5 w-24" soft />
        <Bar className="h-3 w-3/4" soft />
      </div>
    </SkeletonFrame>
  );
}

/**
 * Table body rows. Rendered inside an existing <tbody>, so the caller keeps the
 * real <thead> and column widths.
 */
export function SkeletonTableRows({ rows = 6, columns = 4 }) {
  return Array.from({ length: rows }).map((_, rowIndex) => (
    <tr key={rowIndex} className="animate-pulse" aria-hidden="true">
      {Array.from({ length: columns }).map((__, columnIndex) => (
        <td key={columnIndex} className="px-3 py-3">
          <Bar className={`h-3.5 ${columnIndex === 0 ? "w-32" : "w-24"}`} soft />
        </td>
      ))}
    </tr>
  ));
}

/** Stacked list rows used by admin queues and provider/error feeds. */
export function SkeletonListRows({ count = 5, label = "Loading list" }) {
  return (
    <SkeletonFrame label={label} className="space-y-2">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="theme-card-soft flex items-center justify-between gap-3 rounded-xl border border-plum/15 p-3"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <Bar className="h-3.5 w-2/5" />
            <Bar className="h-3 w-3/5" soft />
          </div>
          <Bar className="h-3 w-14" soft />
        </div>
      ))}
    </SkeletonFrame>
  );
}

/** Volunteer application queue cards: status pill + track, name, designation line. */
export function SkeletonApplicationRows({ count = 5 }) {
  return (
    <SkeletonFrame label="Loading volunteer applications" className="space-y-2">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="theme-card-soft space-y-2 rounded-xl border border-transparent p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Bar className="h-4 w-16 rounded-full" />
              <Bar className="h-4 w-12 rounded-full" soft />
            </div>
            <Bar className="h-2.5 w-14" soft />
          </div>
          <Bar className="h-4 w-2/5" />
          <Bar className="h-3 w-1/2" soft />
        </div>
      ))}
    </SkeletonFrame>
  );
}

/** Community board grid: type icon, status, request id, title, description, footer. */
export function SkeletonBoardGrid({ count = 4 }) {
  return (
    <SkeletonFrame
      label="Loading community board"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="theme-card flex h-full flex-col justify-between rounded-2xl border border-plum/15 p-4"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                <div className="h-6 w-6 rounded-lg bg-plum/10" />
                <Bar className="h-4 w-14 rounded-full" soft />
                <Bar className="h-2.5 w-16" soft />
              </div>
              <Bar className="h-2.5 w-12" soft />
            </div>
            <Bar className="h-4 w-4/5" />
            <Bar className="h-3 w-full" soft />
            <Bar className="h-3 w-2/3" soft />
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-plum/10 pt-2.5">
            <Bar className="h-3 w-16" soft />
            <Bar className="h-3 w-20" soft />
          </div>
        </div>
      ))}
    </SkeletonFrame>
  );
}

/** Compact stat tiles, e.g. the four usage counters in the user inspector. */
export function SkeletonTileGrid({ count = 4, className = "grid grid-cols-2 gap-3 sm:grid-cols-4" }) {
  return (
    <SkeletonFrame label="Loading statistics" className={className}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="space-y-2 rounded-xl border border-plum/20 p-3">
          <Bar className="h-2.5 w-20" soft />
          <Bar className="h-5 w-12" />
        </div>
      ))}
    </SkeletonFrame>
  );
}

/** Community metric cards: label + icon, big value, detail line. */
export function SkeletonMetricGrid({ count = 8 }) {
  return (
    <SkeletonFrame
      label="Loading community statistics"
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex min-h-32 flex-col justify-between rounded-xl border border-plum-border/40 p-5 shadow-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <Bar className="h-3.5 w-28" soft />
            <div className="h-5 w-5 rounded-md bg-plum/10" />
          </div>
          <div className="space-y-2">
            <Bar className="h-8 w-14" />
            <Bar className="h-3 w-32" soft />
          </div>
        </div>
      ))}
    </SkeletonFrame>
  );
}

/** Drill surface shared by flashcard, spelling, and grammar practice screens. */
export function SkeletonDrillCard() {
  return (
    <SkeletonFrame label="Loading practice drill" className="w-full space-y-6">
      <div className="flex items-center justify-between px-1">
        <Bar className="h-8 w-36 rounded-xl" soft />
        <Bar className="h-3.5 w-20" soft />
      </div>

      <div className="theme-card flex min-h-80 flex-col items-center justify-center gap-6 rounded-2xl p-8 text-center sm:p-12">
        <div className="h-20 w-20 rounded-2xl bg-plum/10" />
        <div className="flex w-full max-w-md flex-col items-center gap-3">
          <Bar className="h-8 w-48" />
          <Bar className="h-3.5 w-64" soft />
          <div className="mt-2 h-14 w-full rounded-xl bg-plum/10" />
        </div>
      </div>
    </SkeletonFrame>
  );
}

/** GitHub activity feed: repo header, commit rows with hashes and timestamps. */
export function SkeletonFeedCards({ count = 2 }) {
  return (
    <SkeletonFrame label="Loading activity feed" className="grid gap-5 lg:grid-cols-2">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="space-y-3 rounded-xl border border-plum-border/35 p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-plum-border/30 pb-3">
            <Bar className="h-4 w-40" />
            <Bar className="h-3 w-16" soft />
          </div>
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <Bar className="h-3.5 w-4/5" />
                <Bar className="h-3 w-24" soft />
              </div>
              <Bar className="h-3 w-12" soft />
            </div>
          ))}
        </div>
      ))}
    </SkeletonFrame>
  );
}

/** Route-level fallback: page title, hero block, and a card grid. */
export function SkeletonPage() {
  return (
    <SkeletonFrame
      label="Loading page"
      className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-10"
    >
      <div className="flex items-center justify-between">
        <Bar className="h-8 w-48" />
        <Bar className="h-10 w-28 rounded-xl" soft />
      </div>
      <div className="theme-card space-y-3 rounded-3xl p-6 sm:p-10">
        <Bar className="h-3 w-32" soft />
        <Bar className="h-9 w-2/3" />
        <Bar className="h-4 w-1/2" soft />
        <div className="flex gap-2 pt-2">
          <div className="h-11 w-36 rounded-xl bg-plum/10" />
          <div className="h-11 w-32 rounded-xl bg-plum/10" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((card) => (
          <div key={card} className="theme-card space-y-3 rounded-2xl p-5">
            <div className="h-9 w-9 rounded-xl bg-plum/10" />
            <Bar className="h-4 w-3/4" />
            <Bar className="h-3 w-full" soft />
            <Bar className="h-3 w-5/6" soft />
          </div>
        ))}
      </div>
    </SkeletonFrame>
  );
}
