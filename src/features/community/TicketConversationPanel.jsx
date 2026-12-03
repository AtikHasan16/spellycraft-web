import { useCallback, useEffect, useState } from "react";
import {
  HiArrowPath,
  HiBugAnt,
  HiCheckCircle,
  HiLightBulb,
  HiLockClosed,
  HiPaperAirplane,
  HiShieldCheck,
  HiXMark,
} from "react-icons/hi2";
import {
  listTicketMessages,
  sendTicketMessage,
} from "../../services/communityService";

const STATUS_META = {
  pending: { label: "Under review", step: 1, cls: "bg-amber-50 text-amber-900 border-amber-200" },
  active: { label: "In Progress", step: 2, cls: "bg-sky-50 text-sky-900 border-sky-200" },
  resolved: { label: "Resolved", step: 3, cls: "bg-emerald-50 text-emerald-900 border-emerald-200" },
  closed: { label: "Closed", step: 3, cls: "bg-slate-100 text-slate-700 border-slate-200" },
};

const PROGRESS_STEPS = ["Submitted", "Under Review", "Active", "Resolved"];

export default function TicketConversationPanel({
  ticket,
  viewerRole = "reporter",
  showProfileDetails = true,
  onMessageSent,
  onClose,
  className = "",
}) {
  const [messages, setMessages] = useState([]);
  const [storageMode, setStorageMode] = useState("vault");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const ticketId = ticket?.id;

  const loadThread = useCallback(async () => {
    if (!ticketId) return;
    setLoading(true);
    setError("");
    try {
      const res = await listTicketMessages(ticketId);
      setMessages(res.items || []);
      setStorageMode(res.storageMode || "vault");
    } catch (err) {
      setError(err.message || "Could not load encrypted messages.");
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    setDraft("");
    setMessages([]);
    if (ticketId) loadThread();
  }, [ticketId, loadThread]);

  if (!ticket) return null;

  const isBug = ticket.request_type === "bug";
  const isClosed = ticket.status !== "pending" && ticket.status !== "active";
  const statusInfo = STATUS_META[ticket.status] || {
    label: ticket.status,
    step: 1,
    cls: "bg-plum/10 text-plum border-plum/20",
  };

  const handleSend = async (event) => {
    event.preventDefault();
    const clean = draft.trim();
    if (!clean || sending || isClosed) return;
    setSending(true);
    setError("");
    try {
      const res = await sendTicketMessage({
        ticketId: ticket.id,
        body: clean,
        senderRole: viewerRole,
      });
      setMessages((prev) => [...prev, res.item]);
      setStorageMode(res.storageMode || storageMode);
      setDraft("");
      onMessageSent?.(ticket.id, res.item);
    } catch (err) {
      setError(err.message || "Message could not be sent.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={`flex flex-col justify-between min-h-0 ${className}`}>
      {/* Header + Optional Ticket Profile Summary */}
      <header className="border-b border-plum/15 p-4 sm:p-5 space-y-3 shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 ${
                  isBug
                    ? "border-rose-200 bg-rose-50 text-rose-800"
                    : "border-emerald-200 bg-emerald-50 text-emerald-800"
                }`}
              >
                {isBug ? (
                  <HiBugAnt className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <HiLightBulb className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{isBug ? "Support" : "Feature"}</span>
              </span>
              <span className={`rounded-full border px-2 py-0.5 ${statusInfo.cls}`}>
                {statusInfo.label}
              </span>
              <span className="rounded-full border border-plum/15 px-2 py-0.5 text-muted-label">
                {ticket.category}
              </span>
              <span className="font-mono text-muted-label">
                REQ-{String(ticket.id).slice(0, 8).toUpperCase()}
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-black text-body-dark leading-snug">
              {ticket.title}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={loadThread}
              disabled={loading}
              aria-label="Refresh message thread"
              title="Refresh messages"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-plum/20 text-muted-label hover:text-body-dark hover:bg-plum/10 transition cursor-pointer"
            >
              <HiArrowPath
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
            </button>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close message thread"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-plum/20 text-muted-label hover:text-body-dark hover:bg-plum/10 transition cursor-pointer"
              >
                <HiXMark className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {showProfileDetails && (
          <div className="space-y-2.5">
            {/* Compact 4-stage visual progress bar */}
            <div
              className="grid grid-cols-4 gap-1.5 pt-0.5"
              aria-label="Ticket workflow progress"
            >
              {PROGRESS_STEPS.map((label, idx) => {
                const completed = idx <= statusInfo.step;
                const finalLabel =
                  idx === 3 && ticket.status === "closed" ? "Closed" : label;
                return (
                  <div key={label} className="space-y-1">
                    <div
                      className={`h-1.5 rounded-full transition-colors ${
                        completed ? "bg-plum" : "bg-plum/15"
                      }`}
                    />
                    <span
                      className={`block truncate text-[10px] font-bold ${
                        completed ? "text-plum" : "text-muted-label"
                      }`}
                    >
                      {finalLabel}
                    </span>
                  </div>
                );
              })}
            </div>

            {ticket.description && (
              <p className="theme-card-soft rounded-xl border border-plum/10 px-3 py-2 text-xs leading-relaxed text-muted-label line-clamp-3">
                {ticket.description}
              </p>
            )}

            {ticket.resolution_note && (
              <p className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900">
                <HiCheckCircle className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Admin Note:</strong> {ticket.resolution_note}
                </span>
              </p>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-800 border border-emerald-200">
            <HiLockClosed className="h-3 w-3" aria-hidden="true" />
            <span>
              {storageMode === "vault"
                ? "AES-256 Vault Encrypted Thread"
                : "Encrypted Local Thread"}
            </span>
          </span>
          <span className="text-muted-label inline-flex items-center gap-1">
            <HiShieldCheck className="h-3.5 w-3.5 text-plum" aria-hidden="true" />
            <span>Private to reporter &amp; admins</span>
          </span>
        </div>
      </header>

      {/* Scrollable Message History */}
      <div className="flex-1 min-h-56 overflow-y-auto p-4 sm:p-5 space-y-3">
        {loading ? (
          <p className="text-sm text-muted-label text-center py-8">
            Decrypting message history...
          </p>
        ) : messages.length === 0 ? (
          <div className="theme-card-soft rounded-2xl p-6 text-center space-y-1.5 my-4">
            <HiLockClosed className="mx-auto h-6 w-6 text-plum" aria-hidden="true" />
            <p className="text-sm font-bold text-body-dark">No messages yet</p>
            <p className="text-xs text-muted-label leading-relaxed">
              Send an encrypted follow-up directly regarding status updates,
              reproduction steps, or screenshots.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine =
              typeof msg.is_mine === "boolean"
                ? msg.is_mine
                : msg.sender_role === viewerRole;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-2xs ${
                    isMine
                      ? "bg-plum text-white"
                      : "theme-card-soft text-body-dark border border-plum/20"
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.body}</p>
                </div>
                <span className="mt-1 px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-label">
                  {msg.sender_role === "admin" ? "Admin / Dev" : "Reporter"} &middot;{" "}
                  {new Date(msg.created_at).toLocaleString([], {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            );
          })
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-medium text-rose-800"
          >
            {error}
          </p>
        )}
      </div>

      {/* Composer Footer */}
      <form
        onSubmit={handleSend}
        className="border-t border-plum/15 p-3.5 sm:p-4 shrink-0"
      >
        {isClosed ? (
          <p className="theme-card-soft rounded-xl px-3 py-2.5 text-center text-xs font-medium text-muted-label">
            This ticket is {ticket.status}. Open a new ticket to start another conversation.
          </p>
        ) : (
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              maxLength={2000}
              aria-label={
                viewerRole === "admin"
                  ? "Reply privately to reporter"
                  : "Write an encrypted message to Admin"
              }
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                viewerRole === "admin"
                  ? "Reply privately to reporter..."
                  : "Write an encrypted message to Admin..."
              }
              className="imlaa-input flex-1 resize-none text-sm"
            />
            <button
              type="submit"
              disabled={!draft.trim() || sending}
              aria-label="Send encrypted message"
              className="imlaa-btn-primary min-h-11 min-w-11 px-4 text-xs font-bold gap-1.5 disabled:opacity-50"
            >
              <HiPaperAirplane className="h-4 w-4" aria-hidden="true" />
              <span>{sending ? "Sending" : "Send"}</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
