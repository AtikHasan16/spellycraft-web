import { useState } from "react";
import { Link } from "react-router";
import {
  HiArrowLeft,
  HiArrowRight,
  HiBolt,
  HiBookOpen,
  HiCheckCircle,
  HiMicrophone,
  HiPencilSquare,
  HiSparkles,
  HiSpeakerWave,
} from "react-icons/hi2";
import SpeedometerGauge from "../../components/dashboard/SpeedometerGauge";
import { MOCK_EXAMS } from "../../data/mockShowcaseData";

const DET_MOCK_SETS = [
  { id: 1, title: "DET Mock Test 1", desc: "Balanced Tier 3 adaptive entry with all 13 formats.", tag: "~60 min" },
  { id: 2, title: "DET Mock Test 2", desc: "Academic emphasis on Interactive Reading & Listening.", tag: "All 13 types" },
  { id: 3, title: "DET Mock Test 3", desc: "High-difficulty lexical & dictation calibration set.", tag: "Adaptive" },
  { id: 4, title: "DET Mock Test 4", desc: "Photo-rich Writing & 6-turn Interactive Speaking.", tag: "~60 min" },
  { id: 5, title: "DET Mock Test 5", desc: "Full 10–160 subscore diagnostic simulation.", tag: "AI Rubric" },
  { id: 6, title: "Adaptive Sandbox Pool", desc: "Mix targeted formats without waiting on full exam timing.", tag: "Untimed" },
];

const DET_SECTIONS = [
  {
    id: "reading",
    label: "Reading",
    icon: HiBookOpen,
    tasks: ["Read & Select (5s)", "Fill in the Blanks (20s)", "Read & Complete (3m)", "Interactive Reading (6 Qs)"],
    to: "/det-workspace/reading-practice",
  },
  {
    id: "listening",
    label: "Listening",
    icon: HiSpeakerWave,
    tasks: ["Listen & Type (3 replays · 60s)", "Interactive Listening Dialogue", "75s Conversation Summary"],
    to: "/det-workspace/listening-practice",
  },
  {
    id: "writing",
    label: "Writing",
    icon: HiPencilSquare,
    tasks: ["Write about the Photo (60s)", "Interactive Writing (5m + 3m)", "Writing Sample (5m)"],
    to: "/det-workspace/writing-practice",
  },
  {
    id: "speaking",
    label: "Speaking",
    icon: HiMicrophone,
    tasks: ["Speak about the Photo (90s)", "Read, then Speak (90s)", "Speaking Sample (1–3m)", "Interactive Speaking (6 turns)"],
    to: "/det-workspace/speaking-practice",
  },
];

const DET_SUBSCORES = [
  { name: "Literacy", formula: "Reading + Writing", value: 84 },
  { name: "Comprehension", formula: "Reading + Listening", value: 88 },
  { name: "Conversation", formula: "Speaking + Listening", value: 78 },
  { name: "Production", formula: "Speaking + Writing", value: 76 },
];

export default function DetMockWorkspaceView({ sectionKey = "dashboard" }) {
  const [activeTab, setActiveTab] = useState("reading");
  const suite = MOCK_EXAMS.det;
  const pageData = suite.sections[sectionKey] || suite.sections.dashboard;
  const currentSection = DET_SECTIONS.find((s) => s.id === activeTab) || DET_SECTIONS[0];

  return (
    <div className="w-full space-y-5 animate-fade-in">
      {/* Coming Soon Banner */}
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
                {pageData.title} · DET Adaptive Preview
              </span>
            </div>
            <p className="text-xs text-muted-label truncate">
              Full 10–160 adaptive scoring and all 13 DET question drills are scheduled next.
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

      {/* DET Stat Strip (detmocktests.com flavour) */}
      <section className="rounded-2xl bg-plum text-white p-5 sm:p-6 shadow-md grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-white/75">Mock Library</p>
          <p className="mt-1 text-2xl sm:text-3xl font-black font-mono">6 Sets</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-white/75">Question Types</p>
          <p className="mt-1 text-2xl sm:text-3xl font-black font-mono">13 Formats</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-white/75">Exam Duration</p>
          <p className="mt-1 text-2xl sm:text-3xl font-black font-mono">~60 Min</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-white/75">Adaptive Scale</p>
          <p className="mt-1 text-2xl sm:text-3xl font-black font-mono">10–160</p>
        </div>
      </section>

      {sectionKey === "dashboard" || sectionKey === "full-mock" ? (
        <>
          {/* 3-Column DET Mock Test Cards */}
          <section aria-label="DET mock test sets" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-body-dark">
                {sectionKey === "full-mock" ? "Full DET Adaptive Mock Tests" : "DET Overview & Mock Sets"}
              </h1>
              <Link
                to="/det-workspace/question-type-practice"
                className="imlaa-btn-secondary min-h-11 rounded-xl px-3.5 text-xs sm:text-sm font-semibold"
              >
                Explore All 13 Question Types
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {DET_MOCK_SETS.map((mock) => (
                <article
                  key={mock.id}
                  className="theme-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-plum">
                      FULL TEST
                    </span>
                    <h2 className="text-lg font-bold text-body-dark">{mock.title}</h2>
                    <p className="text-xs sm:text-sm text-muted-label leading-relaxed">
                      {mock.desc}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="imlaa-badge text-xs">{mock.tag}</span>
                      <span className="imlaa-badge text-xs">10–160 Score</span>
                      <span className="imlaa-badge text-xs">Coming Soon</span>
                    </div>
                  </div>
                  <Link
                    to="/det-workspace/question-type-practice"
                    className="imlaa-btn-primary min-h-11 w-full rounded-xl text-xs sm:text-sm font-bold"
                  >
                    Preview Tasks &rarr;
                  </Link>
                </article>
              ))}
            </div>
          </section>

          {/* Section Practice Tabs + Integrated Subscore Report Preview */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <section className="xl:col-span-7 theme-card rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-plum/10 pb-3">
                <h2 className="text-base sm:text-lg font-bold text-body-dark">
                  Section Practice Breakdown
                </h2>
                <div className="flex flex-wrap gap-1">
                  {DET_SECTIONS.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setActiveTab(sec.id)}
                      className={`min-h-10 rounded-xl px-3 text-xs font-semibold transition cursor-pointer ${
                        activeTab === sec.id
                          ? "bg-plum text-white"
                          : "border border-plum/20 text-body-dark hover:bg-plum/10"
                      }`}
                    >
                      {sec.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentSection.tasks.map((task) => {
                  const Icon = currentSection.icon;
                  return (
                    <div
                      key={task}
                      className="theme-card-soft rounded-xl p-3.5 flex items-center gap-3"
                    >
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-plum-light text-plum">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-body-dark truncate">{task}</p>
                        <span className="text-xs text-muted-label">Adaptive / Timed</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Link
                to={currentSection.to}
                className="imlaa-btn-secondary min-h-11 w-full justify-between rounded-xl px-4 text-xs sm:text-sm font-bold"
              >
                <span>Open {currentSection.label} Practice</span>
                <HiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </section>

            {/* Sample Score Report Preview */}
            <aside className="xl:col-span-5 theme-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-body-dark">Sample Score Preview</h2>
                  <p className="text-xs text-muted-label">CEFR C1/C2 · Concordance scale</p>
                </div>
                <span className="imlaa-badge text-xs">10–160</span>
              </div>

              <SpeedometerGauge value={84} valueText="135" label="Target DET Overall" />

              <div className="space-y-2.5 border-t border-plum/10 pt-3">
                {DET_SUBSCORES.map((sub) => (
                  <div key={sub.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-body-dark">
                        {sub.name}{" "}
                        <span className="font-normal text-muted-label">({sub.formula})</span>
                      </span>
                      <span className="font-mono text-plum">Soon</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-plum/10">
                      <div className="h-full rounded-full bg-plum" style={{ width: `${sub.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </>
      ) : (
        <section className="theme-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-plum/10 pb-3">
            <div>
              <h1 className="text-2xl font-black text-body-dark">{pageData.title}</h1>
              <p className="text-sm text-muted-label">{pageData.subtitle}</p>
            </div>
            <Link
              to="/det-workspace/dashboard"
              className="imlaa-btn-secondary min-h-11 rounded-xl px-4 text-xs sm:text-sm font-semibold"
            >
              DET Overview
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {(pageData.items || []).map((item) => (
              <div
                key={item}
                className="theme-card-soft rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-plum-light text-plum">
                    <HiBolt className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-semibold text-body-dark">{item}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-label">
                  <HiCheckCircle className="h-4 w-4 text-plum" aria-hidden="true" />
                  <span>Coming Soon · Adaptive Track</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
