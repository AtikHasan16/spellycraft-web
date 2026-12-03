import { useEffect, useMemo, useState } from "react";
import {
  HiArrowTopRightOnSquare,
  HiBolt,
  HiCheckCircle,
  HiClock,
  HiCommandLine,
  HiRocketLaunch,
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
        // Gracefully rely on curated git snapshot when GitHub API limits requests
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

  return (
    <div className="space-y-8 animate-tab-enter">
      {/* Top Spotlight Banner */}
      <section className="theme-card-accent rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-plum px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <HiRocketLaunch className="h-3.5 w-3.5" aria-hidden="true" />
            <span>SpellyCraft Release Pulse &amp; Support</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-body-dark">
            See what just shipped, explore next builds, or message Admin directly.
          </h2>
          <p className="text-sm text-muted-label leading-relaxed">
            Every update across reading speed, segmented gap completion, dark themes,
            and encrypted support flows is logged here in real time.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="theme-card rounded-2xl px-4 py-3 text-center">
            <p className="font-mono text-2xl font-black text-body-dark">
              {metrics?.requests ?? "—"}
            </p>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-label">
              Total Tickets
            </p>
          </div>
          <div className="theme-card rounded-2xl px-4 py-3 text-center">
            <p className="font-mono text-2xl font-black text-plum">
              {metrics?.underReview ?? "—"}
            </p>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-label">
              Open / Active
            </p>
          </div>
          <div className="theme-card rounded-2xl px-4 py-3 text-center">
            <p className="font-mono text-2xl font-black text-emerald-700">
              {metrics?.resolvedProblems ?? "—"}
            </p>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-label">
              Shipped Fixes
            </p>
          </div>
        </div>
      </section>

      {/* Main Split: Release Changelog Timeline (7 cols) + Next Feature Roadmap (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Editorial Release Timeline */}
        <section
          aria-label="Recent improvements and release timeline"
          className="lg:col-span-7 theme-card rounded-3xl p-5 sm:p-7 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-plum/15 pb-3">
            <div className="flex items-center gap-2">
              <HiSparkles className="h-5 w-5 text-plum" aria-hidden="true" />
              <h3 className="text-lg font-black text-body-dark">
                What&apos;s Been Improved
              </h3>
            </div>
            <span className="imlaa-badge text-[11px] font-bold">
              Release History
            </span>
          </div>

          <ol className="relative border-l-2 border-plum/20 ml-3 space-y-7">
            {GIT_RELEASE_SNAPSHOT.map((release) => (
              <li key={release.version} className="pl-6 relative">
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
                <h4 className="mt-2 text-base sm:text-lg font-bold text-body-dark">
                  {release.title}
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-muted-label leading-relaxed">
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

        {/* Right: Feature Roadmap & Git Feed */}
        <div className="lg:col-span-5 space-y-6">
          {/* Roadmap Columns Stack */}
          <section
            aria-label="Upcoming feature roadmap"
            className="theme-card rounded-3xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-plum/15 pb-3">
              <div className="flex items-center gap-2">
                <HiBolt className="h-5 w-5 text-plum" aria-hidden="true" />
                <h3 className="text-lg font-black text-body-dark">
                  Feature Roadmap
                </h3>
              </div>
              <button
                type="button"
                onClick={onSuggestFeature}
                className="text-xs font-bold text-plum hover:underline cursor-pointer"
              >
                + Suggest Idea
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-plum mb-2 flex items-center gap-1.5">
                  <HiClock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>In Progress Now</span>
                </p>
                <div className="space-y-2">
                  {PRODUCT_ROADMAP.inProgress.map((item) => (
                    <div
                      key={item.id}
                      className="theme-card-soft rounded-2xl p-3.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-body-dark">{item.title}</p>
                        <span className="rounded-full bg-plum-light px-2 py-0.5 text-[10px] font-bold text-plum">
                          {item.tag}
                        </span>
                      </div>
                      <p className="text-xs text-muted-label leading-snug">{item.summary}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-label mb-2">
                  Up Next on Deck
                </p>
                <div className="space-y-2">
                  {PRODUCT_ROADMAP.upNext.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-plum/15 p-3.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-body-dark">{item.title}</p>
                        <span className="rounded-full border border-plum/20 px-2 py-0.5 text-[10px] font-semibold text-muted-label">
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

          {/* Compact Live Git Activity Pulse */}
          <section
            aria-label="Recent git commit history"
            className="theme-card rounded-3xl p-5 sm:p-6 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HiCommandLine className="h-5 w-5 text-plum" aria-hidden="true" />
                <h3 className="text-base font-black text-body-dark">
                  Git Commit Pulse
                </h3>
              </div>
              <span className="text-[11px] font-mono text-muted-label">
                {loadingGit
                  ? "Syncing Git..."
                  : liveCommits.length > 0
                    ? "Live GitHub"
                    : "Verified Snapshot"}
              </span>
            </div>

            <ul className="divide-y divide-plum/10">
              {displayedCommits.map((commit) => (
                <li
                  key={`${commit.repo}-${commit.sha}`}
                  className="py-2.5 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-semibold text-body-dark truncate">
                      {commit.message}
                    </p>
                    <p className="font-mono text-[11px] text-muted-label">
                      {commit.repo} &middot; {commit.sha.slice(0, 7)}
                    </p>
                  </div>
                  {commit.url && (
                    <a
                      href={commit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open commit ${commit.sha}`}
                      className="shrink-0 text-plum hover:opacity-80 p-1"
                    >
                      <HiArrowTopRightOnSquare className="h-4 w-4" />
                    </a>
                  )}
                </li>
              ))}
            </ul>

            <div className="pt-2 border-t border-plum/10 flex items-center justify-between gap-2">
              <span className="text-xs text-muted-label">Found a bug?</span>
              <button
                type="button"
                onClick={onReportIssue}
                className="text-xs font-bold text-plum hover:underline cursor-pointer"
              >
                Open Support Ticket &rarr;
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
