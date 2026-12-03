import test from "node:test";
import assert from "node:assert/strict";
import { buildUserTicketNotifications } from "../src/features/community/ticketNotifications.js";
import { computeAdminOverviewMetrics } from "../src/features/admin/adminOverviewMetrics.js";

test("buildUserTicketNotifications flags unread admin replies and status progression while suppressing read items", () => {
  const tickets = [
    {
      id: "11111111-1111-4111-8111-111111111111",
      title: "Fix spelling focus",
      status: "active",
      resolution_note: "Investigating mobile keyboard",
      created_at: "2026-12-01T10:00:00Z",
      updated_at: "2026-12-03T08:00:00Z",
    },
    {
      id: "22222222-2222-4222-8222-222222222222",
      title: "Dark slate contrast",
      status: "pending",
      resolution_note: null,
      created_at: "2026-12-02T10:00:00Z",
      updated_at: "2026-12-02T10:00:00Z",
    },
  ];

  const summaries = {
    "11111111-1111-4111-8111-111111111111": {
      last_sender_role: "admin",
      last_is_mine: false,
      last_body: "Can you confirm Safari version?",
      last_created_at: "2026-12-03T08:05:00Z",
    },
    "22222222-2222-4222-8222-222222222222": {
      last_sender_role: "reporter",
      last_is_mine: true,
      last_body: "Repro happens on Hero strip",
      last_created_at: "2026-12-03T08:01:00Z",
    },
  };

  const unreadList = buildUserTicketNotifications(tickets, summaries, {});
  assert.equal(unreadList.length, 2);
  assert.equal(unreadList[0].kind, "reply");
  assert.equal(unreadList[0].unread, true);
  assert.equal(unreadList[1].kind, "status");
  assert.equal(unreadList[1].unread, true);

  const seenList = buildUserTicketNotifications(tickets, summaries, {
    "11111111-1111-4111-8111-111111111111": "2026-12-03T09:00:00Z",
  });
  assert.equal(seenList.every((item) => item.unread === false), true);
});

test("computeAdminOverviewMetrics computes user, ticket, and audit aggregations cleanly", () => {
  const nowIso = new Date().toISOString();
  const oldIso = "2026-11-01T10:00:00Z";
  const result = computeAdminOverviewMetrics({
    auditStats: { totalRegistered: 50, activeNowCount: 5 },
    users: [
      { id: "1", role: "admin" },
      { id: "2", role: "admin" },
      { id: "3", role: "general" },
    ],
    auditLogs: [
      { id: "a1", timestamp: nowIso },
      { id: "a2", timestamp: oldIso },
    ],
    tickets: [
      { id: "t1", status: "pending" },
      { id: "t2", status: "active" },
      { id: "t3", status: "resolved" },
      { id: "t4", status: "closed" },
    ],
    volunteerCount: 3,
    aiAnalytics: { today: { requestCount: 12, errorCount: 1, totalTokens: 4200 } },
  });

  assert.equal(result.users.total, 50);
  assert.equal(result.users.onlinePct, 10);
  assert.equal(result.users.admins, 2);
  assert.equal(result.tickets.open, 2);
  assert.equal(result.tickets.completed, 2);
  assert.equal(result.tickets.resolutionPct, 50);
  assert.equal(result.audits.last24h, 1);
  assert.equal(result.volunteers.pendingNew, 3);
  assert.equal(result.ai.tokensToday, 4200);
});
