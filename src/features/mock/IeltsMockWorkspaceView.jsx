import { useState } from "react";
import { Link } from "react-router";
import {
  HiAcademicCap,
  HiArrowLeft,
  HiArrowRight,
  HiBookOpen,
  HiCheckCircle,
  HiClock,
  HiMicrophone,
  HiPencilSquare,
  HiSparkles,
  HiSpeakerWave,
} from "react-icons/hi2";
import SpeedometerGauge from "../../components/dashboard/SpeedometerGauge";
import { useAuth } from "../../context/AuthContext";
import { MOCK_EXAMS } from "../../data/mockShowcaseData";

const IELTS_MODULES = [
  {
    key: "listening",
    title: "Listening",
    meta: "4 Parts · 40 Qs · ~30m",
    band: "— / 8.0",
    progress: 70,
    icon: HiSpeakerWave,
    to: "/ielts-workspace/listening-mock",
  },
  {
    key: "reading",
    title: "Reading",
    meta: "3 Passages · 40 Qs · 60m",
    band: "— / 7.5",
    progress: 65,
    icon: HiBookOpen,
    to: "/ielts-workspace/reading-mock",
  },
  {
    key: "writing",
    title: "Writing",
    meta: "Task 1 & Task 2 · 60m",
    band: "— / 7.0",
    progress: 55,
    icon: HiPencilSquare,
    to: "/ielts-workspace/writing-mock",
  },
  {
    key: "speaking",
    title: "Speaking",
    meta: "Parts 1–3 · 11–14m",
    band: "— / 7.5",
    progress: 60,
    icon: HiMicrophone,
    to: "/ielts-workspace/speaking-mock",
  },
];

const CAMBRIDGE_SERIES = [
  "Cambridge 20",
  "Cambridge 19",
  "Cambridge 18",
  "Cambridge 17",
  "Cambridge 16",
  "Cambridge 15",
  "SpellyCraft 01–05",
];

function ComingSoonBanner({ title }) {
  return (
    <div
      role="status"
      className="theme-card-accent rounded-2xl border border-plum/20 px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-plum text-white">
          <HiSparkles className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-xl bg-plum px-2.5 py-0.5 text-xs font-bold text-white">
              Coming Soon
            </span>
            <span className="text-xs sm:text-sm font-semibold text-body-dark truncate">
              {title} · Experimental Showcase
            </span>
          </div>
          <p className="text-xs text-muted-label truncate">
            Full Cambridge 15–20 tracks, 5 original mocks &amp; AI rubric scoring are on the roadmap.
          </p>
        </div>
      </div>

      <Link
        to="/workspace/dashboard"
        className="imlaa-btn-secondary min-h-11 gap-1.5 rounded-xl px-3.5 text-xs sm:text-sm font-semibold shrink-0"
      >
        <HiArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to SpellyCraft</span>
      </Link>
    </div>
  );
}

export default function IeltsMockWorkspaceView({ sectionKey = "dashboard" }) {
  const { user } = useAuth();
  const [track, setTrack] = useState("academic");
  const suite = MOCK_EXAMS.ielts;
  const pageData = suite.sections[sectionKey] || suite.sections.dashboard;
  const firstName = (user?.name || "Learner").split(/\s+/)[0];

  if (sectionKey !== "dashboard") {
    return (
      <div className="w-full space-y-5 animate-fade-in">
        <ComingSoonBanner title={pageData.title} />

        <header className="theme-card rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-plum">
              IELTS {track === "academic" ? "Academic" : "General Training"}
            </p>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-body-dark">
              {pageData.title}
            </h1>
            <p className="text-sm text-muted-label max-w-3xl">{pageData.subtitle}</p>
          </div>

          <div className="inline-flex rounded-xl border border-plum/20 p-1 gap-1">
            {["academic", "gt"].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTrack(mode)}
                className={`min-h-10 rounded-xl px-3.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  track === mode ? "bg-plum text-white" : "text-body-dark hover:bg-plum/10"
                }`}
              >
                {mode === "academic" ? "Academic" : "General Training"}
              </button>
            ))}
          </div>
        </header>

        <section
          aria-label={`${pageData.title} preview tracks`}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          {(pageData.items || []).map((item, idx) => (
            <article
              key={item}
              className="theme-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="imlaa-badge text-xs">
                    {track === "academic" ? "AC" : "GT"} · #{idx + 1}
                  </span>
                  <span className="text-xs text-muted-label">Soon</span>
                </div>
                <h2 className="text-base font-bold text-body-dark leading-snug">{item}</h2>
                <p className="text-xs text-muted-label">
                  Practice Mode &amp; CD IELTS Exam Mode UI ready for dataset connection.
                </p>
              </div>
              <Link
                to="/ielts-workspace/dashboard"
                className="imlaa-btn-secondary min-h-11 justify-between rounded-xl px-3.5 text-xs sm:text-sm font-semibold"
              >
                <span>Back to Overview</span>
                <HiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </section>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5 animate-fade-in">
      <ComingSoonBanner title="IELTS Mock Overview" />

      {/* IELTSly / OnMock Style Wide Welcome Banner + Academic/GT Toggle */}
      <section className="theme-spotlight rounded-2xl border border-plum/20 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-plum">
            IELTS Mock Dashboard · Experimental
          </p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-body-dark">
            Welcome back, {firstName}.
          </h1>
          <p className="text-sm text-muted-label max-w-2xl">
            Prepare across Cambridge 15–20 and 5 SpellyCraft original full mocks in Practice or Real CD IELTS mode.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              to="/ielts-workspace/full-mock"
              className="imlaa-btn-primary min-h-11 gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold"
            >
              <span>Browse Full Mocks</span>
              <HiArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/ielts-workspace/reading-question-type"
              className="imlaa-btn-secondary min-h-11 rounded-xl px-4 text-xs sm:text-sm font-semibold"
            >
              Question-Type Drills
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start lg:self-center">
          <div className="theme-card inline-flex rounded-xl p-1 gap-1">
            {["academic", "gt"].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTrack(mode)}
                className={`min-h-10 rounded-xl px-3.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  track === mode ? "bg-plum text-white" : "text-body-dark hover:bg-plum/10"
                }`}
              >
                {mode === "academic" ? "Academic" : "General Training"}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Column Metric Strip */}
      <section aria-label="IELTS key metrics" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="theme-card rounded-2xl p-4 sm:p-5 space-y-1">
          <span className="text-xs uppercase tracking-wider text-muted-label">
            Estimated Overall
          </span>
          <div className="text-3xl font-black font-mono text-body-dark">
            7.5 <span className="text-sm font-normal text-muted-label">/ 9.0</span>
          </div>
          <p className="text-xs text-muted-label">Sample benchmark target preview</p>
        </div>

        <div className="theme-card rounded-2xl p-4 sm:p-5 space-y-1">
          <span className="text-xs uppercase tracking-wider text-muted-label">
            Mock Catalog
          </span>
          <div className="text-3xl font-black font-mono text-plum">29 Tests</div>
          <p className="text-xs text-muted-label">Cambridge 15–20 (24) + 5 Unique</p>
        </div>

        <div className="theme-card rounded-2xl p-4 sm:p-5 space-y-1">
          <span className="text-xs uppercase tracking-wider text-muted-label">
            Question Formats
          </span>
          <div className="text-3xl font-black font-mono text-body-dark">21+ Types</div>
          <p className="text-xs text-muted-label">11 Listening · 10+ Reading families</p>
        </div>
      </section>

      {/* Asymmetric 12-Col Wide Bento: Left 8 Cols (Full Mock + 2x2 Modules) | Right 4 Cols (Your Progress) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-5">
          {/* Featured Dark Plum Mock Launch Card */}
          <div className="rounded-2xl bg-plum text-white p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-white/80">
                <HiAcademicCap className="h-4 w-4" aria-hidden="true" />
                <span>Real CD IELTS &amp; Guided Practice</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold">
                Full 4-Skill Mock Examination (~2h 45m)
              </h2>
              <p className="text-sm text-white/80 max-w-xl">
                Sequential Listening, Reading, Writing, and 3-Part Speaking room with synced transcripts and highlighting.
              </p>
            </div>
            <Link
              to="/ielts-workspace/full-mock"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-white px-4 text-xs sm:text-sm font-bold text-[#221d21] hover:bg-white/90 transition"
            >
              <span>Preview Series</span>
              <HiArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* 2x2 Individual Module Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {IELTS_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <article
                  key={mod.key}
                  className="theme-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-plum-light text-plum">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-base font-bold text-body-dark">{mod.title}</h3>
                        <p className="text-xs text-muted-label">{mod.meta}</p>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-plum">{mod.band}</span>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-plum/10">
                    <div className="h-full rounded-full bg-plum" style={{ width: `${mod.progress}%` }} />
                  </div>

                  <Link
                    to={mod.to}
                    className="imlaa-btn-secondary min-h-11 justify-between rounded-xl px-3.5 text-xs sm:text-sm font-semibold"
                  >
                    <span>Open {mod.title} Showcase</span>
                    <HiArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>

          {/* Series Strip (OneIELTS style) */}
          <div className="theme-card rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold text-body-dark">
                Planned Cambridge &amp; Original Series
              </h2>
              <Link to="/ielts-workspace/full-mock" className="text-xs font-semibold text-plum hover:underline">
                View all &rarr;
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {CAMBRIDGE_SERIES.map((series) => (
                <Link
                  key={series}
                  to="/ielts-workspace/full-mock"
                  className="theme-card-soft rounded-xl px-3 py-2 text-xs sm:text-sm font-medium text-body-dark hover:border-plum/40 hover:text-plum transition"
                >
                  {series}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Your Progress Sidebar Panel */}
        <aside
          aria-label="IELTS progress summary"
          className="xl:col-span-4 theme-card rounded-2xl p-5 space-y-4"
        >
          <div>
            <h2 className="text-base font-bold text-body-dark">Your Progress</h2>
            <p className="text-xs text-muted-label">Band readiness preview</p>
          </div>

          <SpeedometerGauge value={82} valueText="7.5" label="Target Overall Band" />

          <div className="space-y-3 border-t border-plum/10 pt-3">
            {IELTS_MODULES.map((mod) => (
              <div key={mod.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-body-dark">{mod.title}</span>
                  <span className="font-mono text-muted-label">Soon</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-plum/10">
                  <div
                    className="h-full rounded-full bg-plum/70"
                    style={{ width: `${mod.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-plum/10 pt-3 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-label">
              Included Workspace Tools
            </p>
            <div className="space-y-1.5 text-xs text-body-dark">
              <div className="flex items-center gap-2">
                <HiCheckCircle className="h-4 w-4 text-plum shrink-0" aria-hidden="true" />
                <span>Resizable Split-Screen Reading &amp; Writing</span>
              </div>
              <div className="flex items-center gap-2">
                <HiClock className="h-4 w-4 text-plum shrink-0" aria-hidden="true" />
                <span>CD IELTS Countdown &amp; Review Flags</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
