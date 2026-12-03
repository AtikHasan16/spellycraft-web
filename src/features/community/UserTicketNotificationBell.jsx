import { useEffect, useRef, useState } from "react";
import {
  HiBell,
  HiChatBubbleLeftRight,
  HiCheck,
  HiInbox,
  HiSparkles,
} from "react-icons/hi2";
import { formatRelativeTime } from "../../utils/presenceUtils";

export default function UserTicketNotificationBell({
  notifications = [],
  onSelectNotification,
  onMarkAllRead,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const unreadCount = notifications.filter((item) => item.unread).length;

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const badgeLabel =
    unreadCount > 99 ? "99+" : unreadCount > 9 ? "9+" : String(unreadCount);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={
          unreadCount > 0
            ? `Ticket updates (${unreadCount} unread)`
            : "Ticket updates and replies"
        }
        title="Ticket updates & replies"
        className="imlaa-btn-secondary relative inline-flex min-h-11 min-w-11 items-center justify-center px-3 cursor-pointer"
      >
        <HiBell className="h-5 w-5 text-plum" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white shadow-xs">
            {badgeLabel}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Your ticket notifications"
          className="theme-card animate-modal-pop absolute right-0 z-50 mt-2 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-plum/20 p-3 shadow-xl sm:w-96"
        >
          <div className="flex items-center justify-between gap-2 border-b border-plum/10 pb-2.5">
            <div>
              <h2 className="text-xs font-black uppercase tracking-wider text-body-dark">
                Ticket Progress &amp; Replies
              </h2>
              <p className="text-[11px] text-muted-label">
                {unreadCount > 0
                  ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}`
                  : "All caught up on your tickets"}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => onMarkAllRead?.()}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold text-plum hover:bg-plum/10 transition cursor-pointer"
              >
                <HiCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark read</span>
              </button>
            )}
          </div>

          <div className="mt-2 max-h-72 overflow-y-auto space-y-1.5 pr-0.5">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center gap-1.5 py-7 text-center">
                <HiInbox className="h-7 w-7 text-plum/60" aria-hidden="true" />
                <p className="text-xs font-bold text-body-dark">
                  No updates yet
                </p>
                <p className="text-[11px] text-muted-label max-w-xs">
                  Replies from Admins and status changes on your tickets appear here.
                </p>
              </div>
            ) : (
              notifications.map((item) => {
                const isReply = item.kind === "reply";
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onSelectNotification?.(item);
                    }}
                    className={`w-full rounded-xl border p-2.5 text-left transition cursor-pointer ${
                      item.unread
                        ? "border-plum/35 bg-plum/8 hover:border-plum"
                        : "theme-card-soft border-transparent hover:border-plum/25"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                          isReply
                            ? "bg-plum text-white"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {isReply ? (
                          <HiChatBubbleLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <HiSparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold text-body-dark">
                            {item.title}
                          </span>
                          {item.unread && (
                            <span
                              className="h-2 w-2 shrink-0 rounded-full bg-rose-500"
                              aria-label="Unread"
                            />
                          )}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted-label">
                          {item.body}
                        </p>
                        <p className="mt-1 text-[10px] font-semibold text-muted-label">
                          {formatRelativeTime(item.timestamp)}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
