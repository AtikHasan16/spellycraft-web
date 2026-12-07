import { useEffect, useMemo, useState } from "react";
import {
  HiArrowTopRightOnSquare,
  HiBolt,
  HiCheckCircle,
  HiClock,
  HiCommandLine,
  HiSparkles,
} from "react-icons/hi2";
import {
  GIT_RELEASE_SNAPSHOT,
  PRODUCT_ROADMAP,
} from "../../data/releaseChangelogData";
import { getCommunityStats } from "../../services/communityService";
import { loadRecentCommunityActivity } from "./GitHubActivity";

export default function CommunityShowcase({ onSuggestFeature, onReportIssue }) {
  const [metrics, setMetrics] = useState(null);
  const [liveFeeds, setLiveFeeds] = useState([]);
  const [loadingGit, setLoadingGit] = useState(true);

  useEffect(() => {
    let active = true;
    getCommunityStats()
      .then((res) => {
        if (active) setMetrics(res);
      })
      .catch(() => {
        // Non-blocking metrics summary
      });

    loadRecentCommunityActivity()
      .then(({ feeds }) => {
        if (active) setLiveFeeds(feeds || []);
      })
      .catch(() => {
        // Fallback to curated git snapshot cleanly
      })
      .finally(() => {
        if (active) setLoadingGit(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const liveCommits = useMemo(
    () =>
      liveFeeds
        .flatMap(({ repository, commits }) =>
          commits.map((commit) => ({ ...commit, repo: repository.name })),
        )
        .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
        .slice(0, 6),
    [liveFeeds],
  );

  const fallbackCommits = useMemo(
    () => GIT_RELEASE_SNAPSHOT.flatMap((rel) => rel.commits).slice(0, 6),
    [],
  );

  const displayedCommits = liveCommits.length > 0 ? liveCommits : fallbackCommits;
  const latestVersion = GIT_RELEASE_SNAPSHOT[0]?.version || "v3.1.0";

  return (
    <div className="space-y-4 animate-tab-enter">
      {/* Mobile-First 2-Grid Telemetry Strip (expands cleanly to 4 on lg) */}
      <section aria-label="Community support metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total Tickets", value: metrics?.requests ?? "—", accent: "text-body-dark" },
          { label: "Open / Active", value: metrics?.underReview ?? "—", accent: "text-plum" },
          { label: "Shipped Fixes", value: metrics?.resolvedProblems ?? "—", accent: "text-emerald-700" },
          { label: "Current Build", value: latestVersion, accent: "text-body-dark font-mono" },
        ].map((card) => (
          <div
            key={card.label}
            className="theme-card rounded-2xl border border-plum/15 px-4 py-3 flex items-center justify-between gap-2"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-label">
              {card.label}
            </span>
            <span className={`font-mono text-lg sm:text-xl font-black ${card.accent}`}>
              {card.value}
            </span>
          </div>
        ))}
      </section>

      {/* Main Split: Release Changelog Timeline (7 cols) + Feature Roadmap & Git Pulse (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section
          aria-label="Recent improvements and release timeline"
          className="lg:col-span-7 theme-card rounded-2xl border border-plum/15 p-4 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-plum/15 pb-3">
            <div className="flex items-center gap-2">
              <HiSparkles className="h-5 w-5 text-plum" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-black text-body-dark">
                What&apos;s Been Improved
              </h2>
            </div>
            <span className="imlaa-badge text-[11px] font-bold">
              Release History
            </span>
          </div>

          <ol className="relative border-l-2 border-plum/20 ml-3 space-y-5">
            {GIT_RELEASE_SNAPSHOT.map((release) => (
              <li key={release.version} className="pl-5 relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 border-plum bg-white"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-black rounded-md bg-plum text-white px-2 py-0.5">
                    {release.version}
                  </span>
                  <span className="imlaa-badge text-[10px] font-bold uppercase">
                    {release.badge}
                  </span>
                  <time className="text-xs text-muted-label font-mono ml-auto">
                    {release.date}
                  </time>
                </div>
                <h3 className="mt-1.5 text-sm sm:text-base font-bold text-body-dark">
                  {release.title}
                </h3>
                <ul className="mt-1.5 space-y-1 text-xs sm:text-sm text-muted-label leading-relaxed">
                  {release.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <HiCheckCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <div className="lg:col-span-5 space-y-4">
          <section
            aria-label="Upcoming feature roadmap"
            className="theme-card rounded-2xl border border-plum/15 p-4 sm:p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between border-b border-plum/15 pb-2.5">
              <div className="flex items-center gap-2">
                <HiBolt className="h-5 w-5 text-plum" aria-hidden="true" />
                <h2 className="text-base font-black text-body-dark">
                  Feature Roadmap
                </h2>
              </div>
              <button
                type="button"
                onClick={onSuggestFeature}
                className="min-h-10 px-2 text-xs font-bold text-plum hover:underline cursor-pointer"
              >
                + Suggest Idea
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-plum mb-1.5 flex items-center gap-1.5">
                  <HiClock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>In Progress Now</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                  {PRODUCT_ROADMAP.inProgress.map((item) => (
                    <div
                      key={item.id}
                      className="theme-card-soft rounded-xl p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs sm:text-sm font-bold text-body-dark">{item.title}</p>
                        <span className="rounded-full bg-plum-light px-2 py-0.5 text-[10px] font-bold text-plum shrink-0">
                          {item.tag}
                        </span>
                      </div>
                      <p className="text-xs text-muted-label leading-snug">{item.summary}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-label mb-1.5">
                  Up Next on Deck
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                  {PRODUCT_ROADMAP.upNext.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-plum/15 p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs sm:text-sm font-bold text-body-dark">{item.title}</p>
                        <span className="rounded-full border border-plum/20 px-2 py-0.5 text-[10px] font-semibold text-muted-label shrink-0">
                          {item.tag}
                        </span>
                      </div>
                      <p className="text-xs text-muted-label leading-snug">{item.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section
            aria-label="Recent git commit history"
            className="theme-card rounded-2xl border border-plum/15 p-4 sm:p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HiCommandLine className="h-5 w-5 text-plum" aria-hidden="true" />
                <h2 className="text-base font-black text-body-dark">
                  Git Commit Pulse
                </h2>
              </div>
              <span className="text-[11px] font-mono text-muted-label">
                {loadingGit
                  ? "Syncing…"
                  : liveCommits.length > 0
                    ? "Live GitHub"
                    : "Verified Snapshot"}
              </span>
            </div>

            <ul className="space-y-2">
              {displayedCommits.map((commit, index) => (
                <li
                  key={commit.sha || `${commit.message}-${index}`}
                  className="theme-card-soft rounded-xl px-3 py-2 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-body-dark truncate">
                      {commit.message}
                    </p>
                    <p className="text-[11px] text-muted-label font-mono mt-0.5">
                      {(commit.sha || "HEAD").slice(0, 7)}
                      {commit.repo ? ` · ${commit.repo}` : ""}
                      {commit.date
                        ? ` · ${new Date(commit.date).toLocaleDateString()}`
                        : ""}
                    </p>
                  </div>
                  {commit.url && (
                    <a
                      href={commit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View commit ${commit.sha}`}
                      className="text-plum hover:opacity-80 shrink-0 mt-0.5"
                    >
                      <HiArrowTopRightOnSquare className="h-4 w-4" />
                    </a>
                  )}
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={onReportIssue}
              className="w-full imlaa-btn-secondary min-h-11 text-xs font-bold"
            >
              Spot a bug? Open a private support ticket →
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
