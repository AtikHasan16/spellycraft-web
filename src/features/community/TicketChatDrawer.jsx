import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  HiLockClosed,
  HiPaperAirplane,
  HiShieldCheck,
  HiXMark,
} from "react-icons/hi2";
import { useModalEffects } from "../../hooks/useModalEffects";
import {
  listTicketMessages,
  sendTicketMessage,
} from "../../services/communityService";

export default function TicketChatDrawer({
  isOpen,
  ticket,
  viewerRole = "reporter",
  onClose,
}) {
  const [messages, setMessages] = useState([]);
  const [storageMode, setStorageMode] = useState("vault");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  useModalEffects(isOpen, onClose, false, !sending);

  const ticketId = ticket?.id;
  const loadMessages = useCallback(async () => {
    if (!isOpen || !ticketId) return;
    setLoading(true);
    setError("");
    try {
      const res = await listTicketMessages(ticketId);
      setMessages(res.items || []);
      setStorageMode(res.storageMode || "vault");
    } catch (err) {
      setError(err.message || "Could not load encrypted messages for this ticket.");
    } finally {
      setLoading(false);
    }
  }, [isOpen, ticketId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  if (!isOpen || !ticket) return null;

  const isClosed = ticket.status === "resolved" || ticket.status === "closed";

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
    } catch (err) {
      setError(err.message || "Message could not be sent.");
    } finally {
      setSending(false);
    }
  };

  const drawerNode = (
    <div
      className="fixed inset-0 z-70 flex items-center justify-end bg-black/55 backdrop-blur-xs animate-backdrop-fade"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !sending) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Encrypted communication for ${ticket.title}`}
        className="theme-card flex h-full w-full max-w-lg flex-col justify-between border-l border-plum/25 shadow-2xl animate-card-next"
      >
        {/* Header */}
        <header className="border-b border-plum/15 p-5 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-200">
                <HiLockClosed className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {storageMode === "vault"
                    ? "AES-256 Vault Encrypted Thread"
                    : "Encrypted Local Thread (Pending DB RPC Sync)"}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-black text-body-dark truncate">
                {ticket.title}
              </h3>
              <p className="text-xs text-muted-label font-mono">
                REQ-{String(ticket.id).slice(0, 8).toUpperCase()} &middot; {ticket.category}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close message thread"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-plum/20 text-muted-label hover:text-body-dark hover:bg-plum/10 transition cursor-pointer"
            >
              <HiXMark className="h-5 w-5" />
            </button>
          </div>
          <p className="text-xs text-muted-label flex items-center gap-1.5">
            <HiShieldCheck className="h-4 w-4 text-plum shrink-0" aria-hidden="true" />
            <span>
              Visible strictly to you and SpellyCraft admins/developers for follow-up.
            </span>
          </p>
        </header>

        {/* Thread Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {loading ? (
            <p className="text-sm text-muted-label text-center py-8">
              Decrypting message history...
            </p>
          ) : messages.length === 0 ? (
            <div className="theme-card-soft rounded-2xl p-6 text-center space-y-1.5 my-6">
              <HiLockClosed className="mx-auto h-7 w-7 text-plum" aria-hidden="true" />
              <p className="text-sm font-bold text-body-dark">No messages yet</p>
              <p className="text-xs text-muted-label leading-relaxed">
                Send a note directly to Admin / Dev regarding reproduction details,
                screenshots, or priority follow-ups.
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
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-2xs ${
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
            <p role="alert" className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-medium text-rose-800">
              {error}
            </p>
          )}
        </div>

        {/* Footer Composer */}
        <form onSubmit={handleSend} className="border-t border-plum/15 p-4 space-y-2.5">
          {isClosed ? (
            <p className="rounded-xl theme-card-soft px-3 py-2.5 text-center text-xs font-medium text-muted-label">
              This ticket is {ticket.status}. Open a new ticket to start another conversation.
            </p>
          ) : (
            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                maxLength={2000}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  viewerRole === "admin"
                    ? "Reply privately to reporter..."
                    : "Write an encrypted message to Admin / Dev..."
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
      </aside>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(drawerNode, document.body)
    : drawerNode;
}
