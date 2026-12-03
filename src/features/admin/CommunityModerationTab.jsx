import { useCallback, useEffect, useMemo, useState } from "react";
import {
  HiBugAnt,
  HiChatBubbleLeftRight,
  HiCheckCircle,
  HiGlobeAlt,
  HiInbox,
  HiLightBulb,
  HiMagnifyingGlass,
} from "react-icons/hi2";
import {
  listAdminTickets,
  listTicketMessageSummaries,
  reviewCommunityTicket,
} from "../../services/communityService";
import { showSuccessToast } from "../../utils/sweetalert";
import TicketConversationPanel from "../community/TicketConversationPanel";
import CommunityAttributionPanel from "./CommunityAttributionPanel";
import { SkeletonListRows } from "../../components/Skeletons";

const TICKET_STATUSES = ["pending", "active", "resolved", "closed"];

const STATUS_BADGE = {
  pending: { label: "Under review", shortLabel: "Pending", cls: "bg-amber-50 text-amber-900 border-amber-200" },
  active: { label: "Active", shortLabel: "Active", cls: "bg-sky-50 text-sky-900 border-sky-200" },
  resolved: { label: "Resolved", shortLabel: "Resolved", cls: "bg-emerald-50 text-emerald-900 border-emerald-200" },
  closed: { label: "Closed", shortLabel: "Closed", cls: "bg-slate-100 text-slate-700 border-slate-200" },
};

function ErrorMessage({ children }) {
  return children ? (
    <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
      {children}
    </p>
  ) : null;
}

function TicketPreviewPane({ ticket, summary, onReviewed, onMessageSent }) {
  const [rightTab, setRightTab] = useState("review");
  const [status, setStatus] = useState(ticket.status);
  const [isPublic, setIsPublic] = useState(Boolean(ticket.is_public));
  const [note, setNote] = useState(ticket.resolution_note || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setStatus(ticket.status);
    setIsPublic(Boolean(ticket.is_public));
    setNote(ticket.resolution_note || "");
    setError("");
  }, [ticket]);

  const isBug = ticket.request_type === "bug";
  const badge = STATUS_BADGE[ticket.status] || {
    label: ticket.status,
    cls: "bg-plum/10 text-plum border-plum/20",
  };
  const msgCount = summary?.message_count || 0;

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await reviewCommunityTicket({
        id: ticket.id,
        status,
        isPublic: status === "pending" ? false : isPublic,
        resolutionNote: note,
      });
      showSuccessToast("Request moderation saved");
      await onReviewed();
    } catch (saveError) {
      console.error("Could not review community request:", saveError);
      setError(saveError.message || "The request could not be updated.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <article
      key={ticket.id}
      className="animate-tab-enter flex h-full min-h-0 flex-col justify-between"
      aria-label={`Ticket preview: ${ticket.title}`}
    >
      {/* Top Preview Mode Switcher & Ticket Header */}
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-plum/10 px-4 py-3 sm:px-5 shrink-0">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 ${
                isBug
                  ? "border-rose-200 bg-rose-50 text-rose-800"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              {isBug ? <HiBugAnt className="h-3 w-3" aria-hidden="true" /> : <HiLightBulb className="h-3 w-3" aria-hidden="true" />}
              <span>{isBug ? "Bug / Support" : "Feature Idea"}</span>
            </span>
            <span className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 ${badge.cls}`}>
              {badge.label}
            </span>
            <span className="rounded-full border border-plum/15 px-2.5 py-0.5 text-muted-label">
              {ticket.category}
            </span>
            <span className="font-mono text-muted-label">
              REQ-{String(ticket.id).slice(0, 8).toUpperCase()}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-black text-body-dark leading-snug">
            {ticket.title}
          </h2>
        </div>

        {/* Inline Toggle: Details/Moderation vs Encrypted Messages */}
        <div className="theme-card-soft inline-flex rounded-xl p-1 gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setRightTab("review")}
            className={`min-h-10 rounded-lg px-3 text-xs font-bold transition cursor-pointer ${
              rightTab === "review"
                ? "bg-plum text-white shadow-xs"
                : "text-muted-label hover:text-body-dark"
            }`}
          >
            Details &amp; Review
          </button>
          <button
            type="button"
            onClick={() => setRightTab("messages")}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition cursor-pointer ${
              rightTab === "messages"
                ? "bg-plum text-white shadow-xs"
                : "text-muted-label hover:text-body-dark"
            }`}
          >
            <HiChatBubbleLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Messages ({msgCount})</span>
          </button>
        </div>
      </header>

      {rightTab === "messages" ? (
        <TicketConversationPanel
          ticket={ticket}
          viewerRole="admin"
          showProfileDetails={false}
          onMessageSent={onMessageSent}
          className="flex-1 min-h-0"
        />
      ) : (
        <>
          <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 sm:px-5 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-muted-label">
                <span className="font-bold uppercase tracking-wider">Ticket Description</span>
                <time dateTime={ticket.created_at}>
                  {new Date(ticket.created_at).toLocaleString([], {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-body-dark">
                {ticket.description}
              </p>
            </div>

            {isBug && (
              <dl className="grid gap-2.5 sm:grid-cols-3 text-xs">
                <div className="theme-card-soft rounded-xl border border-plum/15 p-3">
                  <dt className="font-bold text-body-dark">Steps to Reproduce</dt>
                  <dd className="mt-1 whitespace-pre-line leading-relaxed text-muted-label">
                    {ticket.steps_to_reproduce || "—"}
                  </dd>
                </div>
                <div className="theme-card-soft rounded-xl border border-plum/15 p-3">
                  <dt className="font-bold text-body-dark">Expected</dt>
                  <dd className="mt-1 whitespace-pre-line leading-relaxed text-muted-label">
                    {ticket.expected_behavior || "—"}
                  </dd>
                </div>
                <div className="theme-card-soft rounded-xl border border-plum/15 p-3">
                  <dt className="font-bold text-body-dark">Actual</dt>
                  <dd className="mt-1 whitespace-pre-line leading-relaxed text-muted-label">
                    {ticket.actual_behavior || "—"}
                  </dd>
                </div>
              </dl>
            )}

            {(ticket.affected_page || ticket.related_url) && (
              <div className="flex flex-wrap items-center gap-3 text-xs">
                {ticket.affected_page && (
                  <span className="theme-card-soft rounded-lg border border-plum/15 px-2.5 py-1 text-muted-label">
                    <strong className="text-body-dark">Page/Device:</strong> {ticket.affected_page}
                  </span>
                )}
                {ticket.related_url && (
                  <a
                    className="font-semibold text-plum underline"
                    href={ticket.related_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open related URL
                  </a>
                )}
              </div>
            )}

            <div className="theme-card-soft space-y-3 rounded-2xl border border-plum/15 p-3.5 sm:p-4">
              <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-label">
                  Review Status
                  <select
                    value={status}
                    onChange={(event) => {
                      const next = event.target.value;
                      setStatus(next);
                      if (next === "pending") setIsPublic(false);
                    }}
                    className="imlaa-input mt-1.5 min-h-11 text-sm font-semibold normal-case text-body-dark"
                  >
                    {TICKET_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {STATUS_BADGE[value]?.label || value}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex min-h-11 items-center gap-2.5 rounded-xl border border-plum/15 px-3 py-2 text-xs sm:text-sm font-semibold text-body-dark cursor-pointer">
                  <input
                    type="checkbox"
                    checked={status === "pending" ? false : isPublic}
                    disabled={status === "pending"}
                    onChange={(event) => setIsPublic(event.target.checked)}
                    className="h-4 w-4 rounded accent-plum shrink-0"
                  />
                  <span>Publish to community board</span>
                </label>
              </div>

              <label className="block text-xs font-bold uppercase tracking-wider text-muted-label">
                Resolution / moderator note
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  maxLength={2000}
                  rows={2}
                  placeholder="Visible on ticket resolution card once saved..."
                  className="imlaa-input mt-1.5 resize-y text-sm font-normal normal-case text-body-dark"
                />
              </label>

              <ErrorMessage>{error}</ErrorMessage>
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-plum/10 px-4 py-3 sm:px-5 shrink-0">
            <div className="flex items-center gap-1.5 text-xs text-muted-label">
              <HiGlobeAlt className="h-4 w-4 text-plum" aria-hidden="true" />
              <span>
                {ticket.is_public ? "Published on public board" : "Private to reporter & admins"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRightTab("messages")}
                className="imlaa-btn-secondary min-h-11 gap-1.5 px-3.5 text-xs font-bold"
              >
                <HiChatBubbleLeftRight className="h-3.5 w-3.5 text-plum" aria-hidden="true" />
                <span>Reply ({msgCount})</span>
              </button>
              <button
                type="button"
                onClick={save}
                disabled={busy}
                className="imlaa-btn-primary min-h-11 gap-1.5 px-4 text-xs sm:text-sm font-bold disabled:opacity-50"
              >
                <HiCheckCircle className="h-4 w-4" aria-hidden="true" />
                <span>{busy ? "Saving…" : "Save Review"}</span>
              </button>
            </div>
          </footer>
        </>
      )}
    </article>
  );
}

export default function CommunityModerationTab({
  initialSelectedTicketId = null,
  onTicketsLoaded,
}) {
  const [subView, setSubView] = useState("tickets");
  const [allTickets, setAllTickets] = useState([]);
  const [summaries, setSummaries] = useState({});
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState(initialSelectedTicketId);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialSelectedTicketId) setSelectedId(initialSelectedTicketId);
  }, [initialSelectedTicketId]);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listAdminTickets({ status: "all" });
      setAllTickets(data || []);
      onTicketsLoaded?.(data || []);
      if (data?.length > 0) {
        const map = await listTicketMessageSummaries(data.map((t) => t.id));
        setSummaries(map);
      } else {
        setSummaries({});
      }
    } catch (loadError) {
      console.error("Could not load community requests for moderation:", loadError);
      setError(loadError.message || "Community requests could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [onTicketsLoaded]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleMessageSent = (ticketId, item) => {
    if (!item) return;
    setSummaries((prev) => ({
      ...prev,
      [ticketId]: {
        ticket_id: ticketId,
        last_body: String(item.body || "").slice(0, 240),
        last_sender_role: item.sender_role || "admin",
        last_created_at: item.created_at || new Date().toISOString(),
        last_is_mine: true,
        message_count: (prev[ticketId]?.message_count || 0) + 1,
      },
    }));
  };

  const counts = useMemo(
    () => ({
      all: allTickets.length,
      pending: allTickets.filter((t) => t.status === "pending").length,
      active: allTickets.filter((t) => t.status === "active").length,
      resolved: allTickets.filter((t) => t.status === "resolved").length,
      closed: allTickets.filter((t) => t.status === "closed").length,
    }),
    [allTickets],
  );

  const filteredTickets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allTickets.filter((ticket) => {
      if (statusFilter !== "all" && ticket.status !== statusFilter) return false;
      if (!query) return true;
      const lastBody = summaries[ticket.id]?.last_body || "";
      return `${ticket.title} ${ticket.description} ${ticket.category} REQ-${ticket.id} ${lastBody}`
        .toLowerCase()
        .includes(query);
    });
  }, [allTickets, searchQuery, statusFilter, summaries]);

  useEffect(() => {
    if (filteredTickets.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !filteredTickets.some((t) => t.id === selectedId)) {
      setSelectedId(filteredTickets[0].id);
    }
  }, [filteredTickets, selectedId]);

  const selectedTicket = useMemo(
    () => filteredTickets.find((t) => t.id === selectedId) || null,
    [filteredTickets, selectedId],
  );

  if (subView === "credits") {
    return (
      <div className="flex h-full min-h-0 flex-col gap-3">
        <div className="theme-card flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-plum/15 px-4 py-2.5 shrink-0">
          <div>
            <h2 className="text-sm font-black text-body-dark">Contributor Credits</h2>
            <p className="text-xs text-muted-label">Opt-in recognition entries</p>
          </div>
          <div className="theme-card-soft inline-flex rounded-xl p-1 gap-1">
            <button
              type="button"
              onClick={() => setSubView("tickets")}
              className="min-h-11 rounded-lg px-3 text-xs font-bold text-muted-label hover:text-body-dark cursor-pointer"
            >
              Tickets ({counts.all})
            </button>
            <button
              type="button"
              onClick={() => setSubView("credits")}
              className="min-h-11 rounded-lg bg-plum px-3 text-xs font-bold text-white shadow-xs cursor-pointer"
            >
              Credits
            </button>
          </div>
        </div>
        <div className="flex-1 min-h-0 lg:overflow-y-auto pr-0.5">
          <CommunityAttributionPanel />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col lg:grid lg:grid-cols-12 gap-3.5">
      {/* Left Queue with Recent Message Preview inside each Ticket Card */}
      <section
        aria-label="Support and feature ticket queue"
        className="theme-card flex min-h-80 lg:col-span-5 lg:min-h-0 flex-col overflow-hidden rounded-2xl border border-plum/15"
      >
        <div className="space-y-2.5 border-b border-plum/10 p-3 shrink-0">
          <div className="flex items-center gap-2">
            <label className="relative flex-1">
              <span className="sr-only">Search tickets</span>
              <HiMagnifyingGlass
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-label"
                aria-hidden="true"
              />
              <input
                aria-label="Search tickets or recent messages"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tickets or replies…"
                className="imlaa-input min-h-11 pl-9 text-xs sm:text-sm"
              />
            </label>
            <div className="theme-card-soft inline-flex rounded-xl p-1 gap-0.5 shrink-0">
              <button
                type="button"
                aria-pressed={true}
                onClick={() => setSubView("tickets")}
                className="min-h-11 rounded-lg bg-plum px-2.5 text-[11px] font-bold text-white cursor-pointer"
              >
                Tickets
              </button>
              <button
                type="button"
                aria-pressed={false}
                onClick={() => setSubView("credits")}
                className="min-h-11 rounded-lg px-2.5 text-[11px] font-bold text-muted-label hover:text-body-dark cursor-pointer"
              >
                Credits
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Ticket status filter">
            {[
              ["all", "All"],
              ["pending", "Pending"],
              ["active", "Active"],
              ["resolved", "Resolved"],
              ["closed", "Closed"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={statusFilter === key}
                onClick={() => setStatusFilter(key)}
                className={`min-h-11 rounded-lg px-2.5 text-[11px] font-bold transition cursor-pointer ${
                  statusFilter === key
                    ? "bg-plum text-white shadow-xs"
                    : "theme-card-soft text-muted-label hover:text-body-dark"
                }`}
              >
                {label} ({counts[key]})
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2">
          <ErrorMessage>{error}</ErrorMessage>

          {loading ? (
            <div className="p-3">
              <SkeletonListRows count={6} label="Loading tickets and recent messages" />
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
              <HiInbox className="h-7 w-7 text-plum" aria-hidden="true" />
              <p className="text-sm font-bold text-body-dark">No matching tickets</p>
              <p className="text-xs text-muted-label">
                Adjust your search or status filter.
              </p>
            </div>
          ) : (
            filteredTickets.map((ticket) => {
              const isSelected = selectedTicket?.id === ticket.id;
              const isBug = ticket.request_type === "bug";
              const badge = STATUS_BADGE[ticket.status] || {
                label: ticket.status,
                cls: "bg-plum/10 text-plum border-plum/20",
              };
              const summary = summaries[ticket.id];

              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => setSelectedId(ticket.id)}
                  aria-current={isSelected ? "true" : undefined}
                  className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                    isSelected
                      ? "border-plum bg-plum/8 ring-1 ring-plum/25 shadow-xs"
                      : "theme-card-soft border-transparent hover:border-plum/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${
                          isBug
                            ? "bg-rose-100 text-rose-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {isBug ? (
                          <HiBugAnt className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <HiLightBulb className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </span>
                      <span className={`whitespace-nowrap shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                        {badge.shortLabel || badge.label}
                      </span>
                      <span className="truncate font-mono text-[10px] font-semibold text-muted-label">
                        REQ-{String(ticket.id).slice(0, 8).toUpperCase()}
                      </span>
                    </div>
                    <time
                      dateTime={ticket.created_at}
                      className="shrink-0 text-[10px] text-muted-label"
                    >
                      {new Date(ticket.created_at).toLocaleDateString()}
                    </time>
                  </div>

                  <p className="mt-1.5 truncate text-sm font-bold text-body-dark">
                    {ticket.title}
                  </p>

                  {summary?.last_body ? (
                    <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg bg-plum/6 px-2 py-1 text-[11px]">
                      <span className="truncate text-muted-label">
                        <strong className="text-body-dark">
                          {summary.last_is_mine
                            ? "You"
                            : summary.last_sender_role === "admin"
                              ? "Admin"
                              : "Reporter"}
                          :
                        </strong>{" "}
                        {summary.last_body}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] font-bold text-plum">
                        {summary.message_count}
                      </span>
                    </div>
                  ) : (
                    <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-muted-label">
                      <span className="truncate">{ticket.description}</span>
                      <span className="shrink-0 text-[10px] font-semibold">
                        {ticket.category}
                      </span>
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Right Live Ticket Preview + Inline Encrypted Reply */}
      <section
        aria-label="Selected ticket detail preview"
        className="theme-card flex min-h-96 lg:col-span-7 lg:min-h-0 flex-col overflow-hidden rounded-2xl border border-plum/15"
      >
        {selectedTicket ? (
          <TicketPreviewPane
            ticket={selectedTicket}
            summary={summaries[selectedTicket.id]}
            onReviewed={loadTickets}
            onMessageSent={handleMessageSent}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
            <HiInbox className="h-9 w-9 text-plum/60" aria-hidden="true" />
            <p className="text-sm font-bold text-body-dark">Select a ticket to inspect</p>
            <p className="max-w-xs text-xs text-muted-label">
              Choose any support or feature request on the left to review, update status, or message the reporter.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
