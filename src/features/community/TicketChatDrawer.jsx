import { useEffect } from "react";
import { createPortal } from "react-dom";
import TicketConversationPanel from "./TicketConversationPanel";

export default function TicketChatDrawer({
  isOpen,
  ticket,
  viewerRole = "reporter",
  onMessageSent,
  onClose,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !ticket) return null;

  const drawerNode = (
    <div
      className="fixed inset-0 z-70 flex items-center justify-end bg-black/55 backdrop-blur-xs animate-backdrop-fade"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Encrypted communication for ${ticket.title}`}
        className="theme-card flex h-full w-full max-w-lg flex-col border-l border-plum/25 shadow-2xl animate-card-next"
      >
        <TicketConversationPanel
          ticket={ticket}
          viewerRole={viewerRole}
          showProfileDetails={false}
          onMessageSent={onMessageSent}
          onClose={onClose}
          className="h-full"
        />
      </aside>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(drawerNode, document.body)
    : drawerNode;
}
