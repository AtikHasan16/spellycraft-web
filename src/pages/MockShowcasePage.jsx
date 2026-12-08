import { Link, Navigate, useParams } from "react-router";
import {
  HiArrowRight,
  HiCheckCircle,
  HiClock,
  HiSparkles,
} from "react-icons/hi2";
import MinimalFooter from "../components/MinimalFooter";
import PublicNavbar from "../components/PublicNavbar";
import SpeedometerGauge from "../components/dashboard/SpeedometerGauge";
import { MOCK_EXAMS } from "../data/mockShowcaseData";
import DetMockWorkspaceView from "../features/mock/DetMockWorkspaceView";
import IeltsMockWorkspaceView from "../features/mock/IeltsMockWorkspaceView";

export default function MockShowcasePage({ exam = "ielts", publicMode = false }) {
  const { sectionId } = useParams();
  const suite = MOCK_EXAMS[exam] || MOCK_EXAMS.ielts;
  const resolvedKey = sectionId || (publicMode ? "hub" : "dashboard");
  const pageData = suite.sections[resolvedKey];

  if (!pageData) {
    return (
      <Navigate
        to={publicMode ? suite.publicPath : `${suite.workspaceBase}/dashboard`}
        replace
      />
    );
  }

  if (!publicMode) {
    return exam === "det" ? (
      <DetMockWorkspaceView sectionKey={resolvedKey} />
    ) : (
      <IeltsMockWorkspaceView sectionKey={resolvedKey} />
    );
  }

  const publicNavTabs = [
    { to: suite.publicPath, label: `${suite.shortName} Overview`, active: resolvedKey === "hub" },
    ...suite.navGroups
      .flatMap((group) => group.items)
      .filter((item) => {
        const slug = item.to.replace(`${suite.workspaceBase}/`, "");
        return !["dashboard", "progress-report", "global-score-board"].includes(slug);
      })
      .map((item) => {
        const slug = item.to.replace(`${suite.workspaceBase}/`, "");
        return {
          to: `${suite.publicPath}/${slug}`,
          label: item.label,
          active: resolvedKey === slug,
        };
      }),
  ];

  const content = (
    <div className="space-y-6 animate-fade-in">
      {/* Prominent Coming Soon Banner */}
      <div
        role="status"
        className="theme-card-accent rounded-2xl border border-plum/25 px-4 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-plum text-white shadow-xs">
            <HiClock className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-plum px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
                <HiSparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Coming Soon</span>
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-plum">
                {suite.name}
              </span>
            </div>
            <p className="text-sm text-body-dark leading-relaxed">
              This section is an active route preview while audio pipelines and full mock datasets are wired in.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to={`${suite.workspaceBase}/${resolvedKey === "hub" ? "dashboard" : resolvedKey}`}
            className="imlaa-btn-primary min-h-11 gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold"
          >
            <span>Open Workspace Preview</span>
            <HiArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Public Crawl & Section Navigation Pills */}
      <nav aria-label={`${suite.shortName} public sections`} className="flex flex-wrap gap-2">
        {publicNavTabs.map((tab) => (
          <Link
            key={tab.to}
            to={tab.to}
            aria-current={tab.active ? "page" : undefined}
            className={`min-h-11 inline-flex items-center rounded-xl px-3.5 text-xs sm:text-sm font-semibold transition ${
              tab.active
                ? "bg-plum text-white shadow-xs"
                : "theme-card text-body-dark hover:border-plum/40 hover:text-plum"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {/* Header Card */}
      <header className="theme-card rounded-2xl p-5 sm:p-7 space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-plum">
          {suite.name} · {suite.badge}
        </p>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-body-dark">
          {pageData.title}
        </h1>
        <p className="max-w-3xl text-sm sm:text-base text-muted-label leading-relaxed">
          {pageData.subtitle}
        </p>
      </header>

      {/* Half-Round Score Visuals on Overview & Public Hub */}
      {(resolvedKey === "dashboard" || resolvedKey === "hub") && (
        <section
          aria-label={`${suite.shortName} preview scores`}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {suite.summaryStats.map((stat) => (
            <div
              key={stat.label}
              className="theme-card rounded-2xl p-4 sm:p-5 flex flex-col items-center justify-between gap-2"
            >
              <SpeedometerGauge
                value={stat.value}
                valueText={stat.valueText}
                label={stat.label}
              />
              <span className="text-xs text-muted-label">{stat.detail}</span>
            </div>
          ))}
        </section>
      )}

      {/* Navigation Preview Cards (Overview & Hub) */}
      {pageData.cards && (
        <section
          aria-label="Available modules"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {pageData.cards.map((card) => (
            <article
              key={card.title}
              className="theme-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 hover:shadow-md transition"
            >
              <div className="space-y-2">
                <span className="imlaa-badge text-xs">{card.badge}</span>
                <h2 className="text-base sm:text-lg font-bold text-body-dark leading-snug">
                  {card.title}
                </h2>
                <p className="text-xs sm:text-sm text-muted-label leading-relaxed">
                  {card.description}
                </p>
              </div>
              <Link
                to={card.to.replace(suite.workspaceBase, suite.publicPath)}
                className="imlaa-btn-secondary min-h-11 w-full justify-between rounded-xl px-4 text-xs sm:text-sm font-bold"
              >
                <span>Preview Route</span>
                <HiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </section>
      )}

      {/* Module / Question-Type Checklist (Sub-pages) */}
      {pageData.items && (
        <section
          aria-label={`${pageData.title} planned modules`}
          className="theme-card rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-plum/10 pb-3">
            <h2 className="text-base sm:text-lg font-bold text-body-dark">
              Included in this route
            </h2>
            <span className="text-xs font-semibold text-muted-label">
              {pageData.items.length} planned tracks
            </span>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pageData.items.map((item) => (
              <li
                key={item}
                className="theme-card-soft rounded-xl px-4 py-3 flex items-center gap-2.5 text-sm text-body-dark"
              >
                <HiCheckCircle className="h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );

  if (!publicMode) {
    return content;
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-body-dark">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {content}
      </main>
      <MinimalFooter />
    </div>
  );
}

export function IeltsPublicShowcase() {
  return <MockShowcasePage exam="ielts" publicMode />;
}

export function DetPublicShowcase() {
  return <MockShowcasePage exam="det" publicMode />;
}

export function IeltsWorkspaceShowcase() {
  return <MockShowcasePage exam="ielts" />;
}

export function DetWorkspaceShowcase() {
  return <MockShowcasePage exam="det" />;
}
