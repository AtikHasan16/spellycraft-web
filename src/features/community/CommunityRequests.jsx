import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router";
import {
  HiBugAnt,
  HiChatBubbleLeftRight,
  HiChevronLeft,
  HiChevronRight,
  HiLightBulb,
  HiLockClosed,
  HiMagnifyingGlass,
  HiXMark,
} from "react-icons/hi2";
import { useAuth } from "../../context/AuthContext";
import {
  listMyTickets,
  listPublicTickets,
  submitCommunityTicket,
} from "../../services/communityService";
import { COMMUNITY_CATEGORIES } from "./communityValidation";
import { showSuccessToast } from "../../utils/sweetalert";
import { useModalEffects } from "../../hooks/useModalEffects";
import TicketChatDrawer from "./TicketChatDrawer";

const PAGE_SIZE = 6;
const INITIAL_DRAFT = {
  requestType: "feature",
  title: "",
  description: "",
  category: "General",
  stepsToReproduce: "",
  expectedBehavior: "",
  actualBehavior: "",
  affectedPage: "",
  relatedUrl: "",
  allowPublicCredit: false,
  publicDisplayName: "",
};

const STATUS_META = {
  pending: { label: "Under review", pill: "bg-amber-50 text-amber-900 border-amber-200" },
  active: { label: "In Progress", pill: "bg-sky-50 text-sky-900 border-sky-200" },
  resolved: { label: "Resolved", pill: "bg-emerald-50 text-emerald-900 border-emerald-200" },
  closed: { label: "Closed", pill: "bg-slate-100 text-slate-700 border-slate-200" },
};

function TicketStatusPill({ status }) {
  const meta = STATUS_META[status] || {
    label: status,
    pill: "bg-plum/10 text-plum border-plum/20",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.pill}`}
    >
      {meta.label}
    </span>
  );
}

function RequestCard({ ticket, onOpenChat, canMessage }) {
  const isBug = ticket.request_type === "bug";
  const isOpenTicket = ticket.status === "pending" || ticket.status === "active";

  return (
    <article className="theme-card group rounded-2xl border border-plum/15 p-4 transition hover:border-plum/35 hover:shadow-md sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <span
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              isBug
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            {isBug ? (
              <HiBugAnt className="h-5 w-5" aria-hidden="true" />
            ) : (
              <HiLightBulb className="h-5 w-5" aria-hidden="true" />
            )}
          </span>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-mono font-bold text-muted-label">
                REQ-{String(ticket.id).slice(0, 8).toUpperCase()}
              </span>
              <span className="rounded-full bg-plum/10 px-2 py-0.5 font-bold text-plum">
                {isBug ? "Support / Bug" : "Feature Idea"}
              </span>
              <TicketStatusPill status={ticket.status} />
              <span className="rounded-full border border-plum/15 px-2 py-0.5 font-semibold text-muted-label">
                {ticket.category}
              </span>
              <time
                dateTime={ticket.created_at}
                className="text-muted-label sm:ml-auto"
              >
                {new Date(ticket.created_at).toLocaleDateString()}
              </time>
            </div>

            <h2 className="truncate text-base font-extrabold text-body-dark">
              {ticket.title}
            </h2>

            <p className="line-clamp-2 text-xs leading-relaxed text-muted-label sm:text-sm">
              {ticket.description}
            </p>

            {ticket.resolution_note && (
              <p className="mt-1.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3 py-1.5 text-xs text-emerald-900">
                <strong>Note:</strong> {ticket.resolution_note}
              </p>
            )}
          </div>
        </div>

        {canMessage && isOpenTicket && (
          <button
            type="button"
            onClick={() => onOpenChat(ticket)}
            className="imlaa-btn-secondary min-h-11 shrink-0 gap-2 px-3.5 text-xs font-bold"
          >
            <HiLockClosed className="h-3.5 w-3.5 text-plum" aria-hidden="true" />
            <span>Message Admin / Dev</span>
          </button>
        )}
      </div>
    </article>
  );
}

function TicketForm({ onClose, onCreated, initialRequestType }) {
  const [draft, setDraft] = useState(() => ({
    ...INITIAL_DRAFT,
    requestType: initialRequestType,
  }));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isBug = draft.requestType === "bug";

  const change = (event) => {
    const { name, value, checked, type } = event.target;
    setDraft((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setError("");
  };

  const setRequestType = (nextType) => {
    setDraft((current) => ({ ...current, requestType: nextType }));
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await submitCommunityTicket(draft);
      setDraft(INITIAL_DRAFT);
      showSuccessToast(
        "Request submitted",
        "An admin will review it before public posting.",
      );
      onCreated();
      onClose();
    } catch (submitError) {
      console.error("Could not submit community request:", submitError);
      setError(submitError.message || "Your request could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="flex max-h-[90dvh] flex-col overflow-hidden"
    >
      {/* Compact Sticky Header */}
      <header className="flex items-start justify-between gap-3 border-b border-plum/15 px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-plum/10 px-2.5 py-0.5 text-[11px] font-bold text-plum">
            {isBug ? (
              <HiBugAnt className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <HiLightBulb className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isBug ? "Support / Bug Ticket" : "Feature Suggestion"}</span>
          </div>
          <h3
            id="ticket-modal-heading"
            className="mt-1.5 text-lg font-black text-body-dark sm:text-xl"
          >
            Submit to SpellyCraft Team
          </h3>
          <p className="text-xs text-muted-label">
            Private until reviewed by Admin. Never include passwords or account secrets.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close request modal"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-plum/20 text-muted-label transition hover:bg-plum/10 hover:text-body-dark cursor-pointer"
        >
          <HiXMark className="h-5 w-5" />
        </button>
      </header>

      {/* Balanced Non-Stacky Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-12 items-end">
          <div className="sm:col-span-7">
            <span className="block text-xs font-bold uppercase tracking-wider text-muted-label mb-1.5">
              Request type
            </span>
            <div
              role="group"
              aria-label="Request type"
              className="theme-card-soft grid grid-cols-2 gap-1 rounded-2xl p-1"
            >
              <button
                type="button"
                aria-pressed={!isBug}
                onClick={() => setRequestType("feature")}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition cursor-pointer ${
                  !isBug
                    ? "bg-plum text-white shadow-xs"
                    : "text-muted-label hover:text-body-dark"
                }`}
              >
                <HiLightBulb className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Feature Idea</span>
              </button>
              <button
                type="button"
                aria-pressed={isBug}
                onClick={() => setRequestType("bug")}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition cursor-pointer ${
                  isBug
                    ? "bg-plum text-white shadow-xs"
                    : "text-muted-label hover:text-body-dark"
                }`}
              >
                <HiBugAnt className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Bug / Support</span>
              </button>
            </div>
          </div>

          <label className="sm:col-span-5 text-xs font-bold uppercase tracking-wider text-muted-label">
            Category
            <select
              name="category"
              value={draft.category}
              onChange={change}
              className="imlaa-input mt-1.5 min-h-11 text-sm font-semibold normal-case text-body-dark"
            >
              {COMMUNITY_CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-xs font-bold uppercase tracking-wider text-muted-label">
          Short title
          <input
            name="title"
            value={draft.title}
            onChange={change}
            minLength={4}
            maxLength={140}
            required
            autoFocus
            className="imlaa-input mt-1.5 min-h-11 text-sm font-medium normal-case text-body-dark"
            placeholder={
              isBug
                ? "Briefly describe what broke or blocked you"
                : "One-line summary of the improvement"
            }
          />
        </label>

        <label className="block text-xs font-bold uppercase tracking-wider text-muted-label">
          Description
          <textarea
            name="description"
            value={draft.description}
            onChange={change}
            minLength={10}
            maxLength={4000}
            rows={3}
            required
            className="imlaa-input mt-1.5 resize-y text-sm font-normal normal-case text-body-dark"
            placeholder="Share helpful details, use cases, or expected impact..."
          />
        </label>

        {isBug && (
          <div className="theme-card-soft space-y-3 rounded-2xl border border-plum/15 p-3.5">
            <label className="block text-xs font-bold text-body-dark">
              Steps to reproduce
              <textarea
                name="stepsToReproduce"
                value={draft.stepsToReproduce}
                onChange={change}
                maxLength={3000}
                rows={2}
                required
                className="imlaa-input mt-1 resize-y text-xs sm:text-sm"
                placeholder="1. Go to ... 2. Click ..."
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-bold text-body-dark">
                Expected behavior
                <textarea
                  name="expectedBehavior"
                  value={draft.expectedBehavior}
                  onChange={change}
                  maxLength={1500}
                  rows={2}
                  required
                  className="imlaa-input mt-1 resize-y text-xs sm:text-sm"
                />
              </label>
              <label className="block text-xs font-bold text-body-dark">
                Actual behavior
                <textarea
                  name="actualBehavior"
                  value={draft.actualBehavior}
                  onChange={change}
                  maxLength={1500}
                  rows={2}
                  required
                  className="imlaa-input mt-1 resize-y text-xs sm:text-sm"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-bold text-body-dark">
                Page / device (optional)
                <input
                  name="affectedPage"
                  value={draft.affectedPage}
                  onChange={change}
                  maxLength={500}
                  className="imlaa-input mt-1 min-h-10 text-xs sm:text-sm"
                  placeholder="/workspace/skills, Mobile"
                />
              </label>
              <label className="block text-xs font-bold text-body-dark">
                Related URL (optional)
                <input
                  name="relatedUrl"
                  type="url"
                  value={draft.relatedUrl}
                  onChange={change}
                  className="imlaa-input mt-1 min-h-10 text-xs sm:text-sm"
                  placeholder="https://"
                />
              </label>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-plum/15 px-3.5 py-2.5 space-y-2">
          <label className="flex items-center gap-2.5 text-xs leading-snug text-body-dark cursor-pointer">
            <input
              type="checkbox"
              name="allowPublicCredit"
              checked={draft.allowPublicCredit}
              onChange={change}
              className="h-4 w-4 rounded accent-plum shrink-0"
            />
            <span>Show my display name if published on the board (optional)</span>
          </label>
          {draft.allowPublicCredit && (
            <input
              name="publicDisplayName"
              aria-label="Name to display publicly"
              value={draft.publicDisplayName}
              onChange={change}
              maxLength={100}
              required
              className="imlaa-input min-h-10 text-sm"
              placeholder="Public display name"
            />
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
          >
            {error}
          </p>
        )}
      </div>

      {/* Sticky Action Footer */}
      <footer className="flex items-center justify-between gap-3 border-t border-plum/15 px-5 py-3.5 sm:px-6">
        <span className="hidden text-[11px] font-medium text-muted-label sm:inline">
          Encrypted chat opens automatically after submit
        </span>
        <div className="flex items-center gap-2.5 ml-auto">
          <button
            type="button"
            onClick={onClose}
            className="imlaa-btn-secondary min-h-11 px-4 text-xs sm:text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="imlaa-btn-primary min-h-11 px-5 text-xs sm:text-sm font-bold disabled:opacity-50"
          >
            {submitting ? "Submitting…" : "Submit ticket"}
          </button>
        </div>
      </footer>
    </form>
  );
}

export default function CommunityRequests({
  view = "board",
  openRequestSignal = 0,
  openRequestType = "feature",
}) {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [requestType, setRequestType] = useState("all");
  const [status, setStatus] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [requests, setRequests] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [myRequestsError, setMyRequestsError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [chatTicket, setChatTicket] = useState(null);
  useModalEffects(showForm, setShowForm, false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    setMyRequestsError("");
    try {
      if (view === "board") {
        try {
          const { data, count } = await listPublicTickets({
            requestType,
            status,
            page,
            pageSize: PAGE_SIZE,
          });
          setRequests(data);
          setTotal(count);
        } catch (loadError) {
          console.error("Could not load community requests:", loadError);
          setError("Community requests could not be loaded. Please try again.");
          setRequests([]);
          setTotal(0);
        }
      }

      if (view === "mine" && user?.id) {
        try {
          setMyRequests(await listMyTickets());
        } catch (loadError) {
          console.error("Could not load your community requests:", loadError);
          setMyRequests([]);
          setMyRequestsError("Your request history is temporarily unavailable.");
        }
      } else if (view !== "mine" || !user?.id) {
        setMyRequests([]);
      }
    } finally {
      setLoading(false);
    }
  }, [requestType, status, page, user?.id, view]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    if (searchParams.get("compose") === "1") {
      setShowForm(true);
      const next = new URLSearchParams(searchParams);
      next.delete("compose");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (openRequestSignal > 0) setShowForm(true);
  }, [openRequestSignal]);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const visibleRequests = requests.filter((ticket) => {
    const query = searchText.trim().toLowerCase();
    return (
      !query ||
      `${ticket.title} ${ticket.description} ${ticket.category} ${ticket.request_type} ${ticket.status}`
        .toLowerCase()
        .includes(query)
    );
  });

  const requestModal =
    showForm && isAuthenticated ? (
      <div
        className="fixed inset-0 z-70 flex items-center justify-center bg-black/55 p-3 sm:p-5 backdrop-blur-sm animate-backdrop-fade"
        role="presentation"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowForm(false);
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ticket-modal-heading"
          className="theme-card animate-modal-pop w-full max-w-2xl overflow-hidden rounded-3xl border border-plum/25 shadow-2xl"
        >
          <TicketForm
            key={`${openRequestSignal}-${openRequestType}`}
            onClose={() => setShowForm(false)}
            onCreated={loadRequests}
            initialRequestType={openRequestType}
          />
        </div>
      </div>
    ) : null;

  return (
    <section id="community-requests" className="space-y-5">
      {view === "mine" && isAuthenticated && (
        <section
          className="theme-card rounded-2xl p-4 sm:p-5"
          aria-labelledby="my-request-status-heading"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-plum/10">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-plum">
                Private to your account
              </p>
              <h2
                id="my-request-status-heading"
                className="text-lg font-black text-body-dark"
              >
                Your tickets &amp; encrypted replies
              </h2>
            </div>
            <span className="rounded-full bg-plum/10 px-3 py-1 text-xs font-bold text-plum">
              {myRequests.length} {myRequests.length === 1 ? "ticket" : "tickets"}
            </span>
          </div>

          {myRequestsError ? (
            <p
              role="status"
              className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
            >
              {myRequestsError}
            </p>
          ) : loading ? (
            <p role="status" className="mt-4 py-4 text-sm text-muted-label">
              Loading your request history…
            </p>
          ) : myRequests.length ? (
            <ul className="mt-4 space-y-2.5">
              {myRequests.map((ticket) => {
                const isOpenTicket =
                  ticket.status === "pending" || ticket.status === "active";
                const isBug = ticket.request_type === "bug";
                return (
                  <li
                    key={ticket.id}
                    className="theme-card-soft rounded-2xl p-3.5 sm:p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border border-plum/15"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                          isBug
                            ? "border-rose-200 bg-rose-50 text-rose-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {isBug ? (
                          <HiBugAnt className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <HiLightBulb className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-muted-label">
                            REQ-{String(ticket.id).slice(0, 8).toUpperCase()}
                          </span>
                          <TicketStatusPill status={ticket.status} />
                          <span className="text-[11px] text-muted-label">
                            {ticket.category} &middot;{" "}
                            {new Date(ticket.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="truncate font-bold text-body-dark text-sm sm:text-base">
                          {ticket.title}
                        </p>
                        {ticket.resolution_note && (
                          <p className="rounded-xl bg-plum/5 px-3 py-1.5 text-xs text-body-dark">
                            <strong>Admin Note:</strong> {ticket.resolution_note}
                          </p>
                        )}
                      </div>
                    </div>

                    {isOpenTicket && (
                      <button
                        type="button"
                        onClick={() => setChatTicket(ticket)}
                        className="imlaa-btn-primary min-h-11 shrink-0 gap-2 px-4 text-xs font-bold"
                      >
                        <HiChatBubbleLeftRight className="h-4 w-4" aria-hidden="true" />
                        <span>Message Admin / Dev</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="theme-card-soft mt-3 rounded-xl p-4 text-sm text-muted-label">
              You haven’t submitted a ticket yet. Use Suggest Feature or Open Support Ticket above.
            </p>
          )}
        </section>
      )}

      {view === "board" && (
        <>
          <div className="theme-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
              <label className="relative min-w-52 flex-1">
                <span className="sr-only">Search requests on this page</span>
                <HiMagnifyingGlass
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-label"
                  aria-hidden="true"
                />
                <input
                  aria-label="Search requests on this page"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  className="imlaa-input min-h-11 pl-9 text-sm"
                  placeholder="Search requests..."
                />
              </label>
              <label>
                <span className="sr-only">Filter by request type</span>
                <select
                  aria-label="Filter by request type"
                  value={requestType}
                  onChange={(event) => {
                    setRequestType(event.target.value);
                    setPage(1);
                  }}
                  className="imlaa-input min-h-11 text-sm"
                >
                  <option value="all">All types</option>
                  <option value="feature">Feature requests</option>
                  <option value="bug">Bug reports</option>
                </select>
              </label>
              <label>
                <span className="sr-only">Filter by request status</span>
                <select
                  aria-label="Filter by request status"
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setPage(1);
                  }}
                  className="imlaa-input min-h-11 text-sm"
                >
                  <option value="all">All statuses</option>
                  <option value="active">Active</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </label>
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-label shrink-0" aria-live="polite">
              {total} published {total === 1 ? "request" : "requests"}
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800"
            >
              {error}
            </p>
          )}
          {loading ? (
            <div
              className="imlaa-card p-10 text-center text-muted-label"
              role="status"
            >
              Loading community requests…
            </div>
          ) : !error && visibleRequests.length ? (
            <div className="space-y-2.5">
              {visibleRequests.map((ticket) => (
                <RequestCard
                  key={ticket.id}
                  ticket={ticket}
                  canMessage={isAdmin}
                  onOpenChat={setChatTicket}
                />
              ))}
            </div>
          ) : !error ? (
            <div className="theme-card rounded-2xl border border-dashed border-plum/30 p-10 text-center">
              <h2 className="text-xl font-bold text-body-dark">
                {searchText
                  ? "No requests match your search"
                  : "No published requests here yet"}
              </h2>
              <p className="mt-2 text-sm text-muted-label">
                {searchText
                  ? "Try another search term or clear the search field."
                  : "New submissions are reviewed before appearing on this board."}
              </p>
            </div>
          ) : null}

          {!loading && !error && total > PAGE_SIZE && (
            <nav
              className="flex items-center justify-center gap-3"
              aria-label="Community request pages"
            >
              <button
                type="button"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={page === 1}
                className="imlaa-btn-secondary inline-flex min-h-11 items-center gap-1 px-4 disabled:opacity-50"
              >
                <HiChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>
              <span className="text-sm font-semibold text-body-dark">
                Page {page} of {pageCount}
              </span>
              <button
                type="button"
                onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
                disabled={page === pageCount}
                className="imlaa-btn-secondary inline-flex min-h-11 items-center gap-1 px-4 disabled:opacity-50"
              >
                Next
                <HiChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}

      {requestModal && typeof document !== "undefined"
        ? createPortal(requestModal, document.body)
        : requestModal}

      <TicketChatDrawer
        isOpen={Boolean(chatTicket)}
        ticket={chatTicket}
        viewerRole={isAdmin ? "admin" : "reporter"}
        onClose={() => setChatTicket(null)}
      />
    </section>
  );
}
