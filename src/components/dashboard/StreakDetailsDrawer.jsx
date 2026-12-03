import { createPortal } from "react-dom";
import {
  HiBolt,
  HiCalendarDays,
  HiCheck,
  HiFire,
  HiSparkles,
  HiTrophy,
  HiXMark,
} from "react-icons/hi2";

const HEATMAP_CELL_CLASSES = [
  "bg-plum/10 border-plum/15 text-muted-label",
  "bg-amber-200/80 border-amber-300 text-amber-950",
  "bg-orange-400 border-orange-500 text-white",
  "bg-linear-to-br from-orange-500 to-rose-600 border-rose-500 text-white shadow-2xs",
];

function MilestoneRing({ progressPct = 0, target = 7 }) {
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, Number(progressPct) || 0));
  const offset = circumference * (1 - clamped / 100);

  return (
    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
      <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90" aria-hidden="true">
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="var(--brand-tint, rgba(109, 78, 86, 0.14))"
          strokeWidth="7"
        />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="#f97316"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-mono text-sm font-black text-body-dark">{clamped}%</span>
        <span className="text-[9px] font-bold uppercase text-muted-label">/{target}d</span>
      </div>
    </div>
  );
}

export default function StreakDetailsDrawer({
  isOpen,
  streak,
  onClose,
  onStartPractice,
}) {
  if (!isOpen) return null;

  const current = streak?.currentStreak || 0;
  const longest = streak?.longestStreak || 0;
  const totalActive = streak?.totalActiveDays || 0;
  const practicedToday = Boolean(streak?.practicedToday);
  const weekStrip = streak?.weekStrip || [];
  const heatmap30 = streak?.heatmap30 || [];
  const nextMilestone = streak?.nextMilestone || {
    target: 7,
    title: "7-Day Rhythm",
    progressPct: 0,
    daysRemaining: 7,
  };

  const drawerNode = (
    <div
      className="fixed inset-0 z-70 flex items-center justify-end bg-black/55 backdrop-blur-xs animate-backdrop-fade"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="streak-drawer-title"
        className="theme-card animate-card-next flex h-full w-full max-w-md flex-col justify-between border-l border-plum/25 shadow-2xl"
      >
        {/* Animated Ember Hero Header */}
        <header className="relative overflow-hidden border-b border-plum/15 p-5 sm:p-6 shrink-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-linear-to-br from-amber-400/25 via-orange-500/20 to-rose-500/10 blur-2xl"
          />

          <div className="relative flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border shadow-md ${
                  current > 0 || practicedToday
                    ? "border-orange-300 bg-linear-to-br from-amber-400 via-orange-500 to-rose-600 text-white"
                    : "border-plum/20 bg-plum/10 text-plum"
                }`}
              >
                <HiFire
                  className={`h-9 w-9 ${current > 0 || practicedToday ? "animate-streak-flame" : ""}`}
                  aria-hidden="true"
                />
              </div>

              <div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                    practicedToday
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : "border-amber-300 bg-amber-50 text-amber-900"
                  }`}
                >
                  <HiSparkles className="h-3 w-3" aria-hidden="true" />
                  <span>{practicedToday ? "Streak Secured Today" : "Keep Your Flame Lit"}</span>
                </span>
                <h2
                  id="streak-drawer-title"
                  className="mt-1.5 text-2xl sm:text-3xl font-black tracking-tight text-body-dark font-mono"
                >
                  {current} Day{current === 1 ? "" : "s"}
                </h2>
                <p className="text-xs text-muted-label">
                  Current consecutive study streak
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close streak details"
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-plum/20 text-muted-label hover:bg-plum/10 hover:text-body-dark transition cursor-pointer"
            >
              <HiXMark className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Scrollable Visual Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* 2-Grid Core Streak Records */}
          <div className="grid grid-cols-2 gap-3">
            <div className="theme-card-soft rounded-2xl border border-plum/15 p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-label">
                <HiTrophy className="h-4 w-4 text-amber-500" aria-hidden="true" />
                <span>Best Streak</span>
              </div>
              <p className="font-mono text-2xl font-black text-body-dark">
                {longest} <span className="text-xs font-semibold text-muted-label">days</span>
              </p>
            </div>

            <div className="theme-card-soft rounded-2xl border border-plum/15 p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-label">
                <HiCalendarDays className="h-4 w-4 text-plum" aria-hidden="true" />
                <span>Active Days</span>
              </div>
              <p className="font-mono text-2xl font-black text-body-dark">
                {totalActive} <span className="text-xs font-semibold text-muted-label">total</span>
              </p>
            </div>
          </div>

          {/* Next Milestone Progress Ring */}
          <div className="theme-card-soft rounded-2xl border border-plum/15 p-4 flex items-center gap-4">
            <MilestoneRing
              progressPct={nextMilestone.progressPct}
              target={nextMilestone.target}
            />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
                Next Streak Milestone
              </p>
              <h3 className="text-base font-black text-body-dark">
                {nextMilestone.title}
              </h3>
              <p className="text-xs text-muted-label leading-relaxed">
                {nextMilestone.daysRemaining === 0
                  ? "Milestone unlocked! Keep compounding your daily recall."
                  : `${nextMilestone.daysRemaining} more active ${nextMilestone.daysRemaining === 1 ? "day" : "days"} to unlock this tier.`}
              </p>
            </div>
          </div>

          {/* 7-Day Rolling Cadence */}
          <section aria-label="Last 7 days cadence" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-muted-label">
                7-Day Cadence
              </h3>
              <span className="text-[11px] font-semibold text-muted-label">
                {weekStrip.filter((d) => d.active).length} / 7 days active
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {weekStrip.map((day) => (
                <div
                  key={day.key}
                  className={`flex flex-col items-center gap-1 rounded-xl border py-2 px-1 ${
                    day.active
                      ? "border-orange-300 bg-orange-500/10"
                      : day.isToday
                        ? "border-dashed border-amber-500 bg-amber-500/5"
                        : "theme-card-soft border-plum/15"
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase text-muted-label">
                    {day.shortLabel}
                  </span>
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      day.active
                        ? "bg-linear-to-br from-amber-400 to-orange-500 text-white"
                        : "text-body-dark"
                    }`}
                  >
                    {day.active ? (
                      <HiCheck className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      day.dayNum
                    )}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 30-Day Activity Intensity Heatmap */}
          <section aria-label="30-day study heatmap" className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-muted-label">
                30-Day Activity Heatmap
              </h3>
              <div className="flex items-center gap-1 text-[10px] text-muted-label">
                <span>Less</span>
                {HEATMAP_CELL_CLASSES.map((cls, idx) => (
                  <span
                    key={idx}
                    className={`h-2.5 w-2.5 rounded-xs border ${cls}`}
                    aria-hidden="true"
                  />
                ))}
                <span>More</span>
              </div>
            </div>

            <div className="theme-card-soft rounded-2xl border border-plum/15 p-3">
              <div className="grid grid-cols-10 gap-1.5">
                {heatmap30.map((cell) => (
                  <div
                    key={cell.key}
                    title={`${cell.label}: ${cell.count} ${cell.count === 1 ? "session" : "sessions"}`}
                    aria-label={`${cell.label}: ${cell.count} study sessions`}
                    className={`aspect-square rounded-md border flex items-center justify-center text-[9px] font-mono font-bold transition ${
                      HEATMAP_CELL_CLASSES[cell.level]
                    } ${cell.isToday ? "ring-2 ring-plum ring-offset-1" : ""}`}
                  >
                    {cell.isToday ? "•" : ""}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Footer CTA */}
        <footer className="border-t border-plum/15 p-4 flex items-center justify-between gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="imlaa-btn-secondary min-h-11 px-4 text-xs sm:text-sm font-semibold"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onStartPractice}
            className="imlaa-btn-primary min-h-11 flex-1 gap-2 px-4 text-xs sm:text-sm font-bold"
          >
            <HiBolt className="h-4 w-4" aria-hidden="true" />
            <span>{practicedToday ? "Keep Practicing" : "Practice Today"}</span>
          </button>
        </footer>
      </aside>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(drawerNode, document.body)
    : drawerNode;
}
