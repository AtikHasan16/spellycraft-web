const SEEN_KEY_PREFIX = "spellycraft_user_ticket_seen_v1";

const STATUS_DESCRIPTIONS = {
  pending: "Received and awaiting admin review",
  active: "Actively being worked on by the team",
  resolved: "Marked resolved",
  closed: "Ticket closed",
};

function toMs(value) {
  const parsed = new Date(value || 0).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}

export function readTicketSeenMap(userId) {
  if (!userId || typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(`${SEEN_KEY_PREFIX}:${userId}`);
    const parsed = JSON.parse(raw || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function writeTicketSeenMap(userId, map) {
  if (!userId || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${SEEN_KEY_PREFIX}:${userId}`,
      JSON.stringify(map || {}),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function buildUserTicketNotifications(
  tickets = [],
  summariesByTicketId = {},
  seenMap = {},
) {
  const notifications = [];

  for (const ticket of Array.isArray(tickets) ? tickets : []) {
    if (!ticket?.id) continue;
    const seenAtMs = toMs(seenMap[ticket.id]);
    const summary = summariesByTicketId[ticket.id];

    // 1. Admin encrypted message reply notification
    if (summary && summary.last_sender_role === "admin" && !summary.last_is_mine) {
      const msgMs = toMs(summary.last_created_at);
      notifications.push({
        id: `msg:${ticket.id}:${summary.last_created_at}`,
        ticketId: ticket.id,
        ticketTitle: ticket.title,
        kind: "reply",
        title: `New Admin reply · REQ-${String(ticket.id).slice(0, 8).toUpperCase()}`,
        body: summary.last_body || "Open message thread to read the encrypted reply.",
        timestamp: summary.last_created_at,
        unread: msgMs > seenAtMs,
      });
    }

    // 2. Ticket status progress / resolution note update
    const updatedAt = ticket.updated_at || ticket.created_at;
    const statusProgressed =
      ticket.status !== "pending" || Boolean(ticket.resolution_note);
    if (statusProgressed) {
      const statusMs = toMs(updatedAt);
      notifications.push({
        id: `status:${ticket.id}:${ticket.status}:${updatedAt}`,
        ticketId: ticket.id,
        ticketTitle: ticket.title,
        kind: "status",
        title: `${ticket.title}`,
        body: ticket.resolution_note
          ? `${STATUS_DESCRIPTIONS[ticket.status] || ticket.status}: ${ticket.resolution_note}`
          : STATUS_DESCRIPTIONS[ticket.status] || `Status updated to ${ticket.status}`,
        timestamp: updatedAt,
        unread: statusMs > seenAtMs,
      });
    }
  }

  return notifications.sort((a, b) => toMs(b.timestamp) - toMs(a.timestamp));
}
