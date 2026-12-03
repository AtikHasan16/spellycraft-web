import { HiArrowRight, HiCheck, HiFire } from "react-icons/hi2";

export default function StreakSummaryCard({ streak, loading = false, onOpen }) {
  const current = streak?.currentStreak || 0;
  const practicedToday = Boolean(streak?.practicedToday);
  const weekStrip = streak?.weekStrip || [];
  const nextMilestone = streak?.nextMilestone;

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={loading}
      aria-label={`Current study streak: ${current} ${current === 1 ? "day" : "days"}. Click to open streak details and heatmap.`}
      className="theme-card group relative w-full overflow-hidden rounded-3xl border border-amber-500/30 p-4 sm:px-6 sm:py-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-500/60 hover:shadow-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum disabled:opacity-60"
    >
      {/* Subtle warm ember accent wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-amber-500/10 via-orange-500/5 to-transparent"
      />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Flame Crest + Day Counter + Explicit Click Prompt */}
        <div className="flex items-center gap-3.5 min-w-0">
          <span
            className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border shadow-xs ${
              current > 0 || practicedToday
                ? "border-orange-300/60 bg-linear-to-br from-amber-400 via-orange-500 to-rose-500 text-white"
                : "border-plum/20 bg-plum/10 text-plum"
            }`}
          >
            <HiFire
              className={`h-7 w-7 ${current > 0 || practicedToday ? "animate-streak-flame" : ""}`}
              aria-hidden="true"
            />
          </span>

          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg sm:text-xl font-black tracking-tight text-body-dark font-mono">
                {loading ? "—" : `${current} Day${current === 1 ? "" : "s"} Streak`}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  practicedToday
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-amber-300 bg-amber-50 text-amber-900"
                }`}
              >
                {practicedToday ? (
                  <>
                    <HiCheck className="h-3 w-3" aria-hidden="true" />
                    <span>Active Today</span>
                  </>
                ) : (
                  <span>Practice today to extend</span>
                )}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-muted-label truncate">
              Click this streak card to open your 30-day heatmap, best record
              {nextMilestone ? ` & ${nextMilestone.title} progress` : " & milestones"}.
            </p>
          </div>
        </div>

        {/* Right: 7-Day Mini Cadence Dots + CTA Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end shrink-0">
          <div
            className="flex items-center gap-1.5"
            aria-label="Last 7 days study activity"
          >
            {weekStrip.map((day) => (
              <div
                key={day.key}
                title={`${day.shortLabel} ${day.dayNum}: ${day.active ? `${day.count} session(s)` : "No study logged"}`}
                className="flex flex-col items-center gap-1"
              >
                <span className="text-[10px] font-bold uppercase text-muted-label">
                  {day.shortLabel.slice(0, 1)}
                </span>
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-bold transition ${
                    day.active
                      ? "border-orange-400 bg-linear-to-br from-amber-400 to-orange-500 text-white shadow-2xs"
                      : day.isToday
                        ? "border-dashed border-amber-500 text-amber-700"
                        : "border-plum/15 bg-plum/5 text-muted-label"
                  }`}
                >
                  {day.active ? (
                    <HiCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    day.dayNum
                  )}
                </span>
              </div>
            ))}
          </div>

          <span className="imlaa-btn-secondary min-h-11 px-3.5 text-xs font-bold gap-1.5 group-hover:border-plum group-hover:bg-plum group-hover:text-white transition">
            <span>View Streak</span>
            <HiArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </button>
  );
}
