import { useMemo, useState } from "react";
import {
  HiArrowRight,
  HiBugAnt,
  HiChatBubbleLeftRight,
  HiCpuChip,
  HiHandRaised,
  HiLightBulb,
  HiShieldCheck,
  HiUsers,
} from "react-icons/hi2";
import SpeedometerGauge from "../../components/dashboard/SpeedometerGauge";
import { computeAdminOverviewMetrics } from "./adminOverviewMetrics";

const INSPECTOR_META = {
  tickets: { title: "Support & Feature Tickets", targetTab: "community", cta: "Open Community Desk" },
  users: { title: "Users & Online Roster", targetTab: "users", cta: "Open Users & Access" },
  audits: { title: "Recent Security Audits", targetTab: "audits", cta: "Open Security Audits" },
  ai: { title: "AI Usage & Volunteers", targetTab: "ai-usage", cta: "Open AI Usage" },
};

function ProgressRow({ label, count, total, barClass = "bg-plum" }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-body-dark">{label}</span>
        <span className="font-mono font-bold text-muted-label">
          {count} ({pct}%)
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-plum/10">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barClass}`}
          style={{ width: `${Math.max(count > 0 ? 4 : 0, pct)}%` }}
        />
      </div>
    </div>
  );
}

export default function AdminOverviewShowcase({
  auditStats,
  users = [],
  auditLogs = [],
  tickets = [],
  ticketSummaries = {},
  volunteerCount = 0,
  aiAnalytics = null,
  onNavigateTab,
  onSelectTicket,
  onSelectUser,
  onSelectAuditLog,
}) {
  const [focusPanel, setFocusPanel] = useState("tickets");

  const metrics = useMemo(
    () =>
      computeAdminOverviewMetrics({
        auditStats,
        users,
        auditLogs,
        tickets,
        volunteerCount,
        aiAnalytics,
      }),
    [auditStats, users, auditLogs, tickets, volunteerCount, aiAnalytics],
  );

  const meta = INSPECTOR_META[focusPanel] || INSPECTOR_META.tickets;
  const recentTickets = tickets.slice(0, 8);
  const prioritizedUsers = useMemo(
    () =>
      [...users]
        .sort((a, b) => Number(Boolean(b.isOnline)) - Number(Boolean(a.isOnline)))
        .slice(0, 8),
    [users],
  );
  const recentAudits = auditLogs.slice(0, 8);

  return (
    <div className="flex h-full min-h-0 flex-col lg:grid lg:grid-cols-12 gap-3.5">
      {/* Left/Center Visual Telemetry & Progress Graphs */}
      <div className="lg:col-span-7 flex min-h-0 flex-col gap-3 lg:overflow-y-auto pr-0.5">
        {/* Speedometer Gauge Trio (2-grid mobile/tablet, 3-up xl) */}
        <section
          aria-label="Interactive admin speedometer metrics"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3"
        >
          <button
            type="button"
            onClick={() => setFocusPanel("users")}
            className={`theme-card rounded-2xl border p-3.5 text-left transition cursor-pointer ${
              focusPanel === "users"
                ? "border-plum ring-1 ring-plum/25 shadow-sm"
                : "border-plum/15 hover:border-plum/35"
            }`}
          >
            <SpeedometerGauge
              value={metrics.users.onlinePct}
              valueText={`${metrics.users.online}`}
              label="Active Sessions"
              badge={`${metrics.users.total} Users`}
              sublabel={`${metrics.users.admins} admins · ${metrics.users.general} free`}
            />
          </button>

          <button
            type="button"
            onClick={() => setFocusPanel("tickets")}
            className={`theme-card rounded-2xl border p-3.5 text-left transition cursor-pointer ${
              focusPanel === "tickets"
                ? "border-plum ring-1 ring-plum/25 shadow-sm"
                : "border-plum/15 hover:border-plum/35"
            }`}
          >
            <SpeedometerGauge
              value={metrics.tickets.resolutionPct}
              label="Ticket Resolution"
              badge={`${metrics.tickets.open} Open`}
              sublabel={`${metrics.tickets.completed}/${metrics.tickets.total} resolved or closed`}
              color="#059669"
            />
          </button>

          <button
            type="button"
            onClick={() => setFocusPanel("audits")}
            className={`theme-card sm:col-span-2 xl:col-span-1 rounded-2xl border p-3.5 text-left transition cursor-pointer ${
              focusPanel === "audits"
                ? "border-plum ring-1 ring-plum/25 shadow-sm"
                : "border-plum/15 hover:border-plum/35"
            }`}
          >
            <SpeedometerGauge
              value={metrics.audits.activityPct}
              valueText={`${metrics.audits.total}`}
              label="Audit Events"
              badge={`${metrics.audits.last24h} / 24h`}
              sublabel="90-day security trail active"
              color="#0284c7"
            />
          </button>
        </section>

        {/* Interactive Progress Showcase Cards (Clean 2-Grid) */}
        <section
          aria-label="Admin progress breakdown"
          className="grid grid-cols-1 md:grid-cols-2 gap-3"
        >
          {/* Card 1: Tickets Pipeline */}
          <div
            onClick={() => setFocusPanel("tickets")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setFocusPanel("tickets");
              }
            }}
            className={`theme-card rounded-2xl border p-4 space-y-3 transition cursor-pointer ${
              focusPanel === "tickets"
                ? "border-plum ring-1 ring-plum/25 shadow-sm"
                : "border-plum/15 hover:border-plum/35"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-plum/10 text-plum">
                  <HiChatBubbleLeftRight className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-black text-body-dark">
                    Tickets Pipeline
                  </h2>
                  <p className="text-[11px] text-muted-label">
                    {metrics.tickets.total} total submissions
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                {metrics.tickets.open} Open
              </span>
            </div>

            <div className="space-y-2">
              <ProgressRow
                label="Pending Review"
                count={metrics.tickets.pending}
                total={metrics.tickets.total}
                barClass="bg-amber-500"
              />
              <ProgressRow
                label="In Progress"
                count={metrics.tickets.active}
                total={metrics.tickets.total}
                barClass="bg-sky-500"
              />
              <ProgressRow
                label="Resolved & Closed"
                count={metrics.tickets.completed}
                total={metrics.tickets.total}
                barClass="bg-emerald-600"
              />
            </div>
          </div>

          {/* Card 2: Users & Access Balance */}
          <div
            onClick={() => setFocusPanel("users")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setFocusPanel("users");
              }
            }}
            className={`theme-card rounded-2xl border p-4 space-y-3 transition cursor-pointer ${
              focusPanel === "users"
                ? "border-plum ring-1 ring-plum/25 shadow-sm"
                : "border-plum/15 hover:border-plum/35"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-plum/10 text-plum">
                  <HiUsers className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-black text-body-dark">
                    Members &amp; Roles
                  </h2>
                  <p className="text-[11px] text-muted-label">
                    Live presence &amp; permissions
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                {metrics.users.online} Live
              </span>
            </div>

            <div className="space-y-2">
              <ProgressRow
                label="General Members"
                count={metrics.users.general}
                total={metrics.users.total}
                barClass="bg-plum"
              />
              <ProgressRow
                label="Platform Admins"
                count={metrics.users.admins}
                total={metrics.users.total}
                barClass="bg-indigo-600"
              />
              <ProgressRow
                label="Online Right Now"
                count={metrics.users.online}
                total={metrics.users.total}
                barClass="bg-emerald-500"
              />
            </div>
          </div>

          {/* Card 3: Security Audit Pulse */}
          <div
            onClick={() => setFocusPanel("audits")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setFocusPanel("audits");
              }
            }}
            className={`theme-card rounded-2xl border p-4 space-y-3 transition cursor-pointer ${
              focusPanel === "audits"
                ? "border-plum ring-1 ring-plum/25 shadow-sm"
                : "border-plum/15 hover:border-plum/35"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                  <HiShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-black text-body-dark">
                    Security &amp; Audits
                  </h2>
                  <p className="text-[11px] text-muted-label">
                    Role changes &amp; moderation logs
                  </p>
                </div>
              </div>
              <span className="font-mono text-sm font-black text-body-dark">
                {metrics.audits.total}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="theme-card-soft rounded-xl p-2.5">
                <span className="text-[10px] font-bold uppercase text-muted-label">
                  Last 24h Events
                </span>
                <p className="mt-0.5 font-mono text-base font-black text-body-dark">
                  {metrics.audits.last24h}
                </p>
              </div>
              <div className="theme-card-soft rounded-xl p-2.5">
                <span className="text-[10px] font-bold uppercase text-muted-label">
                  Retention Window
                </span>
                <p className="mt-0.5 font-mono text-base font-black text-plum">
                  90 days
                </p>
              </div>
            </div>
          </div>

          {/* Card 4: AI & Volunteers Summary */}
          <div
            onClick={() => setFocusPanel("ai")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setFocusPanel("ai");
              }
            }}
            className={`theme-card rounded-2xl border p-4 space-y-3 transition cursor-pointer ${
              focusPanel === "ai"
                ? "border-plum ring-1 ring-plum/25 shadow-sm"
                : "border-plum/15 hover:border-plum/35"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                  <HiCpuChip className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-black text-body-dark">
                    AI &amp; Volunteers
                  </h2>
                  <p className="text-[11px] text-muted-label">
                    Daily provider load &amp; inbox
                  </p>
                </div>
              </div>
              {metrics.volunteers.pendingNew > 0 && (
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-black text-white">
                  {metrics.volunteers.pendingNew} New Vol
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="theme-card-soft rounded-xl p-2.5">
                <span className="text-[10px] font-bold uppercase text-muted-label">
                  AI Requests Today
                </span>
                <p className="mt-0.5 font-mono text-base font-black text-body-dark">
                  {metrics.ai.requestsToday}
                </p>
              </div>
              <div className="theme-card-soft rounded-xl p-2.5">
                <span className="text-[10px] font-bold uppercase text-muted-label">
                  Volunteer Queue
                </span>
                <p className="mt-0.5 font-mono text-base font-black text-plum">
                  {metrics.volunteers.pendingNew} pending
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Right-Side Interactive Context Details Window */}
      <aside
        aria-label="Admin overview details window"
        className="lg:col-span-5 theme-card flex min-h-80 lg:min-h-0 flex-col overflow-hidden rounded-2xl border border-plum/15"
      >
        <header className="flex items-center justify-between gap-2 border-b border-plum/10 px-4 py-3 shrink-0">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-wider text-plum">
              Live Inspector
            </p>
            <h2 className="truncate text-sm sm:text-base font-black text-body-dark">
              {meta.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab?.(meta.targetTab)}
            className="imlaa-btn-secondary min-h-10 shrink-0 gap-1.5 px-3 text-xs font-bold"
          >
            <span>{meta.cta}</span>
            <HiArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </header>

        <div
          key={focusPanel}
          className="animate-tab-enter flex-1 min-h-0 overflow-y-auto p-3 space-y-2"
        >
          {focusPanel === "tickets" && (
            recentTickets.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted-label">
                No community tickets submitted yet.
              </p>
            ) : (
              recentTickets.map((ticket) => {
                const isBug = ticket.request_type === "bug";
                const summary = ticketSummaries[ticket.id];
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => {
                      onSelectTicket?.(ticket.id);
                      onNavigateTab?.("community");
                    }}
                    className="theme-card-soft w-full rounded-xl border border-plum/15 p-3 text-left transition hover:border-plum/40 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1 font-bold text-body-dark">
                        {isBug ? (
                          <HiBugAnt className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                        ) : (
                          <HiLightBulb className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        )}
                        <span className="font-mono text-muted-label">
                          REQ-{String(ticket.id).slice(0, 8).toUpperCase()}
                        </span>
                      </span>
                      <span className="rounded-full bg-plum/10 px-2 py-0.5 text-[10px] font-bold uppercase text-plum">
                        {ticket.status}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm font-bold text-body-dark">
                      {ticket.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-label">
                      {summary?.last_body
                        ? `${summary.last_sender_role === "admin" ? "Admin" : "Reporter"}: ${summary.last_body}`
                        : ticket.description}
                    </p>
                  </button>
                );
              })
            )
          )}

          {focusPanel === "users" && (
            prioritizedUsers.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted-label">
                Loading registered users…
              </p>
            ) : (
              prioritizedUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    onSelectUser?.(u);
                    onNavigateTab?.("users");
                  }}
                  className="theme-card-soft w-full rounded-xl border border-plum/15 p-3 text-left transition hover:border-plum/40 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-body-dark">
                        {u.name || "Candidate"}
                      </p>
                      <p className="truncate text-xs text-muted-label">
                        {u.email || u.id}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {u.isOnline && (
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          Online
                        </span>
                      )}
                      <span className="rounded-full bg-plum/10 px-2 py-0.5 text-[10px] font-bold uppercase text-plum">
                        {u.role || "general"}
                      </span>
                    </div>
                  </div>
                </button>
              ))
            )
          )}

          {focusPanel === "audits" && (
            recentAudits.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted-label">
                No security audit events recorded.
              </p>
            ) : (
              recentAudits.map((log) => (
                <button
                  key={log.id || `${log.action}-${log.timestamp}`}
                  type="button"
                  onClick={() => {
                    onSelectAuditLog?.(log);
                    onNavigateTab?.("audits");
                  }}
                  className="theme-card-soft w-full rounded-xl border border-plum/15 p-3 text-left transition hover:border-plum/40 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-bold text-plum">
                      {log.action}
                    </span>
                    <time className="text-[10px] text-muted-label">
                      {new Date(log.timestamp).toLocaleString()}
                    </time>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-body-dark truncate">
                    {log.userName || "System"}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-label">
                    {log.details}
                  </p>
                </button>
              ))
            )
          )}

          {focusPanel === "ai" && (
            <div className="space-y-3 p-1">
              <div className="theme-card-soft rounded-xl border border-plum/15 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-body-dark">
                    AI Provider Requests Today
                  </span>
                  <span className="font-mono text-sm font-black text-plum">
                    {metrics.ai.requestsToday}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-label">
                  <span>Tokens consumed today</span>
                  <span className="font-mono font-bold text-body-dark">
                    {new Intl.NumberFormat().format(metrics.ai.tokensToday)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-label">
                  <span>Errors recorded today</span>
                  <span className="font-mono font-bold text-rose-700">
                    {metrics.ai.errorsToday}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab?.("ai-usage")}
                  className="imlaa-btn-secondary w-full min-h-10 text-xs font-bold mt-2"
                >
                  Inspect AI Provider Logs →
                </button>
              </div>

              <div className="theme-card-soft rounded-xl border border-plum/15 p-3.5 space-y-2">
                <div className="flex items-center gap-2">
                  <HiHandRaised className="h-4 w-4 text-plum" aria-hidden="true" />
                  <span className="text-xs font-bold text-body-dark">
                    Volunteer Queue
                  </span>
                </div>
                <p className="text-xs text-muted-label">
                  {metrics.volunteers.pendingNew} new volunteer application
                  {metrics.volunteers.pendingNew === 1 ? "" : "s"} awaiting review.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab?.("volunteer")}
                  className="imlaa-btn-primary w-full min-h-10 text-xs font-bold"
                >
                  Open Volunteer Queue →
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
