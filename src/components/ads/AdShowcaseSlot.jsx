import { Link } from "react-router";
import { HiMegaphone } from "react-icons/hi2";

const SLOT_VARIANTS = {
  leaderboard: {
    dimensions: "728 × 90 · Leaderboard",
    containerClass: "min-h-[92px] w-full flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3",
    title: "Showcase Banner Placement",
    copy: "Fixed-height CLS-safe container reserved for AdSense display units or education partners.",
  },
  rectangle: {
    dimensions: "300 × 250 · Medium Rectangle",
    containerClass: "min-h-[250px] w-full flex-col justify-between p-5",
    title: "Sticky Dictionary Sponsor Slot",
    copy: "High-visibility sidebar placement calibrated for grammar, reading, or exam-prep partners.",
  },
  inline: {
    dimensions: "Native Content Card",
    containerClass: "min-h-[120px] w-full flex-col sm:flex-row sm:items-center justify-between gap-4 p-5",
    title: "Sponsored Learning Partner",
    copy: "Clean native sponsor placement positioned below definitions without interrupting reading flow.",
  },
};

export default function AdShowcaseSlot({
  slotId = "dictionary-slot",
  variant = "leaderboard",
  className = "",
}) {
  const cfg = SLOT_VARIANTS[variant] || SLOT_VARIANTS.leaderboard;

  return (
    <aside
      aria-label={`Advertisement showcase (${cfg.dimensions})`}
      data-ad-slot={slotId}
      className={`theme-card-soft rounded-2xl border border-dashed border-plum/30 flex ${cfg.containerClass} ${className}`}
    >
      <div className="space-y-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-plum-light px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-plum">
            <HiMegaphone className="h-3 w-3" aria-hidden="true" />
            <span>Ad Showcase</span>
          </span>
          <span className="font-mono text-[10px] font-semibold text-muted-label">
            {cfg.dimensions}
          </span>
        </div>
        <p className="text-xs sm:text-sm font-bold text-body-dark">{cfg.title}</p>
        <p className="text-xs text-muted-label leading-snug">{cfg.copy}</p>
      </div>

      <Link
        to="/contact"
        className="imlaa-btn-secondary min-h-11 shrink-0 px-3.5 text-xs font-bold whitespace-nowrap"
      >
        Sponsor / Partner
      </Link>
    </aside>
  );
}
