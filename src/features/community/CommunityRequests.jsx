import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router";
import {
  HiBugAnt,
  HiChatBubbleLeftRight,
  HiChevronLeft,
  HiChevronRight,
  HiInbox,
  HiLightBulb,
  HiLockClosed,
  HiMagnifyingGlass,
  HiXMark,
} from "react-icons/hi2";
import { useAuth } from "../../context/AuthContext";
import {
  listMyTickets,
  listPublicTickets,
  listTicketMessageSummaries,
  submitCommunityTicket,
} from "../../services/communityService";
import { COMMUNITY_CATEGORIES } from "./communityValidation";
import { showSuccessToast } from "../../utils/sweetalert";
import { useModalEffects } from "../../hooks/useModalEffects";
import TicketChatDrawer from "./TicketChatDrawer";
import TicketConversationPanel from "./TicketConversationPanel";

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
  pending: { label: "Under review", shortLabel: "Pending", pill: "bg-amber-50 text-amber-900 border-amber-200" },
  active: { label: "In Progress", shortLabel: "Active", pill: "bg-sky-50 text-sky-900 border-sky-200" },
  resolved: { label: "Resolved", shortLabel: "Resolved", pill: "bg-emerald-50 text-emerald-900 border-emerald-200" },
  closed: { label: "Closed", shortLabel: "Closed", pill: "bg-slate-100 text-slate-700 border-slate-200" },
};

function TicketStatusPill({ status, compact = false }) {
  const meta = STATUS_META[status] || {
    label: status,
    shortLabel: status,
    pill: "bg-plum/10 text-plum border-plum/20",
  };
  return (
    <span
      className={`whitespace-nowrap shrink-0 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${meta.pill}`}
    >
      {compact ? meta.shortLabel || meta.label : meta.label}
    </span>
  );
}

function RecentMessageStrip({ summary, viewerRole = "reporter" }) {
  if (!summary?.last_body) return null;
  const senderPrefix =
    summary.last_is_mine
      ? "You"
      : summary.last_sender_role === "admin"
        ? "Admin"
        : viewerRole === "admin"
          ? "Reporter"
          : "You";

  return (
    <div className="theme-card-soft mt-2 flex items-center justify-between gap-2 rounded-xl border border-plum/10 px-2.5 py-1.5 text-xs">
      <div className="flex min-w-0 items-center gap-1.5">
        <HiChatBubbleLeftRight className="h-3.5 w-3.5 shrink-0 text-plum" aria-hidden="true" />
        <p className="truncate text-muted-label">
          <strong className="text-body-dark">{senderPrefix}:</strong>{" "}
          {summary.last_body}
        </p>
      </div>
      {summary.message_count > 0 && (
        <span className="shrink-0 rounded-full bg-plum/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-plum">
          {summary.message_count}
        </span>
      )}
    </div>
  );
}

function BoardTicketCard({ ticket, selected, onSelect }) {
  const isBug = ticket.request_type === "bug";
  return (
    <button
      type="button"
      onClick={() => onSelect(ticket)}
      aria-current={selected ? "true" : undefined}
      className={`theme-card flex h-full w-full flex-col justify-between rounded-2xl border p-4 text-left transition cursor-pointer ${
        selected
          ? "border-plum bg-plum/6 ring-1 ring-plum/25 shadow-sm"
          : "border-plum/15 hover:border-plum/35 hover:shadow-md"
      }`}
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                isBug
                  ? "bg-rose-50 text-rose-700"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {isBug ? (
                <HiBugAnt className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <HiLightBulb className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </span>
            <TicketStatusPill status={ticket.status} compact />
            <span className="font-mono text-[10px] font-bold text-muted-label truncate">
              REQ-{String(ticket.id).slice(0, 8).toUpperCase()}
            </span>
          </div>
          <time dateTime={ticket.created_at} className="text-[10px] text-muted-label shrink-0">
            {new Date(ticket.created_at).toLocaleDateString()}
          </time>
        </div>

        <h2 className="text-sm sm:text-base font-extrabold text-body-dark line-clamp-1">
          {ticket.title}
        </h2>

        <p className="text-xs leading-relaxed text-muted-label line-clamp-2">
          {ticket.description}
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-plum/10 pt-2.5 text-[11px] text-muted-label">
        <span className="font-semibold text-plum">{ticket.category}</span>
        {ticket.public_display_name ? (
          <span className="truncate">By {ticket.public_display_name}</span>
        ) : (
          <span>Community board</span>
        )}
      </div>
    </button>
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
      onCreated?.();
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
  myTicketsProp,
  myLoadingProp,
  myErrorProp = "",
  summariesByTicketId: summariesProp,
  unreadByTicketId = {},
  selectedMyTicketId: selectedIdProp,
  onSelectMyTicket,
  onTicketCreated,
  onMessageSent,
}) {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [requestType, setRequestType] = useState("all");
  const [status, setStatus] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);

  const [requests, setRequests] = useState([]);
  const [total, setTotal] = useState(0);
  const [loadingBoard, setLoadingBoard] = useState(true);
  const [errorBoard, setErrorBoard] = useState("");
  const [selectedBoardTicket, setSelectedBoardTicket] = useState(null);

  const [localMyRequests, setLocalMyRequests] = useState([]);
  const [localLoadingMine, setLocalLoadingMine] = useState(true);
  const [localErrorMine, setLocalErrorMine] = useState("");
  const [localSummaries, setLocalSummaries] = useState({});
  const [localSelectedMineId, setLocalSelectedMineId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [mobileChatTicket, setMobileChatTicket] = useState(null);
  useModalEffects(showForm, setShowForm, false);

  const usingExternalMine = Array.isArray(myTicketsProp);
  const myTickets = usingExternalMine ? myTicketsProp : localMyRequests;
  const mineLoading = usingExternalMine ? Boolean(myLoadingProp) : localLoadingMine;
  const mineError = usingExternalMine ? myErrorProp : localErrorMine;
  const summaries = summariesProp || localSummaries;
  const activeMineId = selectedIdProp ?? localSelectedMineId;

  const loadBoard = useCallback(async () => {
    setLoadingBoard(true);
    setErrorBoard("");
    try {
      const { data, count } = await listPublicTickets({
        requestType,
        status,
        page,
        pageSize: PAGE_SIZE,
      });
      setRequests(data);
      setTotal(count);
      setSelectedBoardTicket((prev) =>
        prev && data.some((d) => d.id === prev.id) ? prev : data[0] || null,
      );
    } catch (loadError) {
      console.error("Could not load community requests:", loadError);
      setErrorBoard("Community requests could not be loaded. Please try again.");
      setRequests([]);
      setTotal(0);
    } finally {
      setLoadingBoard(false);
    }
  }, [requestType, status, page]);

  const loadLocalMine = useCallback(async () => {
    if (usingExternalMine) return;
    if (!user?.id) {
      setLocalMyRequests([]);
      setLocalSummaries({});
      setLocalLoadingMine(false);
      return;
    }
    setLocalLoadingMine(true);
    setLocalErrorMine("");
    try {
      const tickets = await listMyTickets();
      setLocalMyRequests(tickets);
      setLocalSelectedMineId((prev) =>
        prev && tickets.some((t) => t.id === prev) ? prev : tickets[0]?.id || null,
      );
      if (tickets.length > 0) {
        setLocalSummaries(await listTicketMessageSummaries(tickets.map((t) => t.id)));
      }
    } catch (err) {
      console.error("Could not load user tickets:", err);
      setLocalMyRequests([]);
      setLocalErrorMine("Your request history is temporarily unavailable.");
    } finally {
      setLocalLoadingMine(false);
    }
  }, [usingExternalMine, user?.id]);

  useEffect(() => {
    if (view === "board") loadBoard();
    else loadLocalMine();
  }, [view, loadBoard, loadLocalMine]);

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
  const visibleRequests = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return requests.filter((ticket) => {
      return (
        !query ||
        `${ticket.title} ${ticket.description} ${ticket.category} ${ticket.request_type} ${ticket.status}`
          .toLowerCase()
          .includes(query)
      );
    });
  }, [requests, searchText]);

  const selectedMineTicket = useMemo(
    () => myTickets.find((t) => t.id === activeMineId) || myTickets[0] || null,
    [myTickets, activeMineId],
  );

  const handleSelectMine = (ticket) => {
    if (onSelectMyTicket) onSelectMyTicket(ticket.id);
    else setLocalSelectedMineId(ticket.id);
  };

  const handleCreated = () => {
    loadBoard();
    loadLocalMine();
    onTicketCreated?.();
  };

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
            onCreated={handleCreated}
            initialRequestType={openRequestType}
          />
        </div>
      </div>
    ) : null;

  return (
    <section id="community-requests" className="space-y-4">
      {view === "mine" && isAuthenticated && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Column: Compact Ticket Profile Cards with Recent Message Preview */}
          <section
            aria-label="Your submitted tickets"
            className="lg:col-span-5 theme-card rounded-2xl border border-plum/15 overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 border-b border-plum/10 px-4 py-3">
              <div>
                <h2 className="text-sm sm:text-base font-black text-body-dark">
                  Your Tickets
                </h2>
                <p className="text-[11px] text-muted-label">
                  Select a ticket to view progress &amp; encrypted replies
                </p>
              </div>
              <span className="rounded-full bg-plum/10 px-2.5 py-0.5 text-xs font-bold text-plum">
                {myTickets.length}
              </span>
            </div>

            <div className="p-2.5 space-y-2 max-h-[580px] overflow-y-auto">
              {mineError ? (
                <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  {mineError}
                </p>
              ) : mineLoading ? (
                <p role="status" className="py-8 text-center text-xs text-muted-label">
                  Loading your tickets &amp; messages…
                </p>
              ) : myTickets.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-10 px-4 text-center">
                  <HiInbox className="h-8 w-8 text-plum/60" aria-hidden="true" />
                  <p className="text-sm font-bold text-body-dark">No tickets yet</p>
                  <p className="text-xs text-muted-label">
                    Use Suggest Feature or Support Ticket above to start a private conversation with Admins.
                  </p>
                </div>
              ) : (
                myTickets.map((ticket) => {
                  const isSelected = selectedMineTicket?.id === ticket.id;
                  const isBug = ticket.request_type === "bug";
                  const hasUnread = Boolean(unreadByTicketId[ticket.id]);
                  const summary = summaries[ticket.id];

                  return (
                    <div
                      key={ticket.id}
                      className={`rounded-2xl border p-3 transition ${
                        isSelected
                          ? "border-plum bg-plum/7 ring-1 ring-plum/20"
                          : "theme-card-soft border-transparent hover:border-plum/30"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectMine(ticket)}
                        aria-current={isSelected ? "true" : undefined}
                        className="w-full text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${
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
                            <TicketStatusPill status={ticket.status} compact />
                            <span className="truncate font-mono text-[10px] font-bold text-muted-label">
                              REQ-{String(ticket.id).slice(0, 8).toUpperCase()}
                            </span>
                            {hasUnread && (
                              <span
                                className="h-2 w-2 rounded-full bg-rose-500 shrink-0"
                                aria-label="Unread update"
                                title="New reply or progress update"
                              />
                            )}
                          </div>
                          <time
                            dateTime={ticket.created_at}
                            className="shrink-0 text-[10px] text-muted-label"
                          >
                            {new Date(ticket.created_at).toLocaleDateString()}
                          </time>
                        </div>

                        <p className="mt-1.5 truncate text-sm font-extrabold text-body-dark">
                          {ticket.title}
                        </p>

                        {summary ? (
                          <RecentMessageStrip summary={summary} viewerRole="reporter" />
                        ) : (
                          <p className="mt-1 truncate text-xs text-muted-label">
                            {ticket.description}
                          </p>
                        )}
                      </button>

                      {/* Mobile quick trigger to open encrypted chat drawer */}
                      <div className="mt-2.5 flex items-center justify-between gap-2 lg:hidden">
                        <span className="text-[11px] font-semibold text-muted-label">
                          {ticket.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectMine(ticket);
                            setMobileChatTicket(ticket);
                          }}
                          className="imlaa-btn-primary min-h-11 gap-1.5 px-3 text-xs font-bold"
                        >
                          <HiLockClosed className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Open Messages</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Right Column: Ticket Profile + Embedded Encrypted Message Box (Desktop) */}
          <section
            aria-label="Selected ticket profile and encrypted message box"
            className="hidden lg:flex lg:col-span-7 theme-card rounded-2xl border border-plum/15 h-[620px] flex-col overflow-hidden"
          >
            {selectedMineTicket ? (
              <TicketConversationPanel
                ticket={selectedMineTicket}
                viewerRole="reporter"
                showProfileDetails={true}
                onMessageSent={onMessageSent}
                className="h-full"
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
                <HiChatBubbleLeftRight className="h-9 w-9 text-plum/60" aria-hidden="true" />
                <p className="text-sm font-bold text-body-dark">
                  Select any ticket to open its profile &amp; message box
                </p>
                <p className="max-w-xs text-xs text-muted-label">
                  All replies between you and SpellyCraft administrators are end-to-end encrypted inside Supabase Vault.
                </p>
              </div>
            )}
          </section>
        </div>
      )}

      {view === "board" && (
        <div className="space-y-4">
          {/* Compact Search & Filter Bar */}
          <div className="theme-card flex flex-col gap-2.5 rounded-2xl border border-plum/15 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <label className="relative min-w-48 flex-1">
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
                  placeholder="Search ideas and resolved issues..."
                />
              </label>
              <div className="grid grid-cols-2 gap-2 sm:flex">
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
                  <option value="feature">Features</option>
                  <option value="bug">Bug fixes</option>
                </select>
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
              </div>
            </div>
            <p
              className="text-xs font-bold uppercase tracking-wider text-muted-label shrink-0"
              aria-live="polite"
            >
              {total} published
            </p>
          </div>

          {errorBoard && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800"
            >
              {errorBoard}
            </p>
          )}

          {loadingBoard ? (
            <div className="imlaa-card p-10 text-center text-muted-label" role="status">
              Loading community board…
            </div>
          ) : !errorBoard && visibleRequests.length ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
              {/* Responsive 2-column Dribbble/Figma Board Cards */}
              <div className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {visibleRequests.map((ticket) => (
                  <BoardTicketCard
                    key={ticket.id}
                    ticket={ticket}
                    selected={selectedBoardTicket?.id === ticket.id}
                    onSelect={setSelectedBoardTicket}
                  />
                ))}
              </div>

              {/* Right Ticket Profile Preview */}
              {selectedBoardTicket && (
                <aside
                  aria-label="Board ticket profile details"
                  className="xl:col-span-5 theme-card rounded-2xl border border-plum/15 p-4 sm:p-5 space-y-3 animate-tab-enter"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <TicketStatusPill status={selectedBoardTicket.status} />
                      <span className="rounded-full bg-plum/10 px-2.5 py-0.5 text-[11px] font-bold text-plum">
                        {selectedBoardTicket.category}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-muted-label">
                      REQ-{String(selectedBoardTicket.id).slice(0, 8).toUpperCase()}
                    </span>
                  </div>

                  <h2 className="text-lg font-black text-body-dark">
                    {selectedBoardTicket.title}
                  </h2>

                  <p className="whitespace-pre-line text-sm leading-relaxed text-muted-label">
                    {selectedBoardTicket.description}
                  </p>

                  {selectedBoardTicket.resolution_note && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs sm:text-sm text-emerald-900">
                      <strong>Admin Resolution:</strong>{" "}
                      {selectedBoardTicket.resolution_note}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-plum/10 pt-3 text-xs text-muted-label">
                    <span>
                      {selectedBoardTicket.public_display_name
                        ? `Credited to ${selectedBoardTicket.public_display_name}`
                        : "Community submission"}
                    </span>
                    <time dateTime={selectedBoardTicket.created_at}>
                      {new Date(selectedBoardTicket.created_at).toLocaleDateString()}
                    </time>
                  </div>

                  {isAdmin &&
                    (selectedBoardTicket.status === "pending" ||
                      selectedBoardTicket.status === "active") && (
                      <button
                        type="button"
                        onClick={() => setMobileChatTicket(selectedBoardTicket)}
                        className="imlaa-btn-secondary w-full min-h-11 gap-2 text-xs font-bold"
                      >
                        <HiLockClosed className="h-3.5 w-3.5 text-plum" aria-hidden="true" />
                        <span>Message Reporter</span>
                      </button>
                    )}
                </aside>
              )}
            </div>
          ) : !errorBoard ? (
            <div className="theme-card rounded-2xl border border-dashed border-plum/30 p-10 text-center">
              <h2 className="text-lg font-bold text-body-dark">
                {searchText
                  ? "No requests match your search"
                  : "No published requests yet"}
              </h2>
              <p className="mt-1.5 text-sm text-muted-label">
                {searchText
                  ? "Try another keyword or clear filters."
                  : "Reviewed public tickets appear here."}
              </p>
            </div>
          ) : null}

          {!loadingBoard && !errorBoard && total > PAGE_SIZE && (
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
        </div>
      )}

      {requestModal && typeof document !== "undefined"
        ? createPortal(requestModal, document.body)
        : requestModal}

      <TicketChatDrawer
        isOpen={Boolean(mobileChatTicket)}
        ticket={mobileChatTicket}
        viewerRole={isAdmin ? "admin" : "reporter"}
        onMessageSent={onMessageSent}
        onClose={() => setMobileChatTicket(null)}
      />
    </section>
  );
}
