import { Link } from "react-router";
import { HiBolt, HiBookOpen, HiSparkles } from "react-icons/hi2";
import QuickDictionaryLookup from "../components/QuickDictionaryLookup";
import ReadingSpeedBuilder from "../features/skills/ReadingSpeedBuilder";

const SKILL_MODULES = [
  {
    id: "reading-speed",
    label: "3-Pass Reading",
    status: "active",
    icon: HiBolt,
  },
  {
    id: "det-word-check",
    label: "DET Word Check",
    status: "soon",
    icon: HiSparkles,
  },
];

export default function SkillsLabPage() {
  return (
    <div className="flex flex-col gap-3 lg:h-full lg:min-h-0">
      {/* Compact Top Bar + Top Navigation Tabs */}
      <header className="theme-card shrink-0 rounded-2xl px-3.5 py-2 sm:px-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 pr-2 sm:border-r sm:border-plum/15">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-plum hidden sm:inline">
              Skills Lab
            </span>
            <h1 className="text-base sm:text-lg font-black tracking-tight text-body-dark">
              3-Pass Reading Speed
            </h1>
          </div>

          <nav aria-label="Skills Lab modules" className="flex flex-wrap items-center gap-1.5">
            {SKILL_MODULES.map(({ id, label, status, icon: Icon }) => (
              <span
                key={id}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-bold border ${
                  status === "active"
                    ? "bg-plum text-white border-plum shadow-xs"
                    : "theme-card-soft text-muted-label opacity-80"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
                {status === "soon" && (
                  <span className="rounded-full bg-plum-light px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-plum">
                    Soon
                  </span>
                )}
              </span>
            ))}
            <Link
              to="/workspace/saved-words"
              className="theme-card-soft inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-body-dark hover:border-plum hover:text-plum transition"
            >
              <HiBookOpen className="h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
              <span>Saved Words</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <QuickDictionaryLookup variant="navbar" />
        </div>
      </header>

      <div className="lg:flex-1 lg:min-h-0">
        <ReadingSpeedBuilder />
      </div>
    </div>
  );
}
