export function computeAdminOverviewMetrics({
  auditStats = {},
  users = [],
  auditLogs = [],
  tickets = [],
  volunteerCount = 0,
  aiAnalytics = null,
}) {
  const totalUsers = Number(auditStats.totalRegistered) || users.length || 0;
  const onlineUsers = Number(auditStats.activeNowCount) || 0;
  const adminCount = users.filter((u) => u.role === "admin").length;
  const generalCount = Math.max(0, totalUsers - adminCount);

  const pending = tickets.filter((t) => t.status === "pending").length;
  const active = tickets.filter((t) => t.status === "active").length;
  const resolved = tickets.filter((t) => t.status === "resolved").length;
  const closed = tickets.filter((t) => t.status === "closed").length;
  const totalTickets = tickets.length;
  const openTickets = pending + active;
  const completedTickets = resolved + closed;

  const onlinePct =
    totalUsers > 0 ? Math.min(100, Math.round((onlineUsers / totalUsers) * 100)) : 0;
  const resolutionPct =
    totalTickets > 0 ? Math.round((completedTickets / totalTickets) * 100) : 100;
  const adminPct =
    totalUsers > 0 ? Math.min(100, Math.round((adminCount / totalUsers) * 100)) : 0;

  const dayAgoMs = Date.now() - 24 * 60 * 60 * 1000;
  const auditsLast24h = auditLogs.filter((log) => {
    const t = new Date(log.timestamp || log.created_at || 0).getTime();
    return Number.isFinite(t) && t >= dayAgoMs;
  }).length;

  const auditActivityPct = Math.min(
    100,
    auditLogs.length > 0
      ? Math.max(18, Math.round((auditsLast24h / Math.max(1, auditLogs.length)) * 100))
      : 0,
  );

  const aiTodayRequests = Number(aiAnalytics?.today?.requestCount || 0);
  const aiTodayErrors = Number(aiAnalytics?.today?.errorCount || 0);
  const aiTodayTokens = Number(aiAnalytics?.today?.totalTokens || 0);

  return {
    users: {
      total: totalUsers,
      online: onlineUsers,
      admins: adminCount,
      general: generalCount,
      onlinePct,
      adminPct,
    },
    tickets: {
      total: totalTickets,
      pending,
      active,
      resolved,
      closed,
      open: openTickets,
      completed: completedTickets,
      resolutionPct,
    },
    audits: {
      total: auditLogs.length,
      last24h: auditsLast24h,
      activityPct: auditActivityPct,
    },
    volunteers: {
      pendingNew: Number(volunteerCount) || 0,
    },
    ai: {
      requestsToday: aiTodayRequests,
      errorsToday: aiTodayErrors,
      tokensToday: aiTodayTokens,
    },
  };
}
