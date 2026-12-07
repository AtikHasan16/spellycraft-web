import { useState, useEffect, useCallback, useRef } from "react";
import apiClient from "../services/apiClient";
import { supabase } from "../services/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { toCamel } from "../services/dataMappers";
import { recordAuditLog } from "../services/auditService";
import { listAdminTickets, listTicketMessageSummaries } from "../services/communityService";
import { getAiUsageAnalytics } from "../services/aiService";
import { countNewVolunteerApplications } from "../services/volunteerService";
import AdminOverviewShowcase from "../features/admin/AdminOverviewShowcase";
import SecurityAuditsTab from "../features/admin/SecurityAuditsTab";
import UserInspector from "../features/admin/UserInspector";
import UserDirectory from "../features/admin/UserDirectory";
import AiUsageTab from "../features/admin/AiUsageTab";
import CommunityModerationTab from "../features/admin/CommunityModerationTab";
import VolunteerRequestsTab from "../components/admin/VolunteerRequestsTab";
import NotificationBell from "../components/admin/NotificationBell";
import { useModalEffects } from "../hooks/useModalEffects";
import {
  HiArrowDownTray,
  HiArrowPath,
  HiChatBubbleLeftRight,
  HiCpuChip,
  HiHandRaised,
  HiShieldCheck,
  HiSquares2X2,
  HiUsers,
  HiViewColumns,
} from "react-icons/hi2";
import { showConfirmModal, showSuccessToast, showErrorAlert } from "../utils/sweetalert";
import { exportAuditReportPDF } from "../utils/exportReportPdf";

const ADMIN_NAV_ITEMS = [
  { id: "overview", label: "Overview", hint: "Visual showcase", icon: HiSquares2X2 },
  { id: "users", label: "Users & Access", hint: "Directory & roles", icon: HiUsers },
  { id: "community", label: "Community", hint: "Tickets & replies", icon: HiChatBubbleLeftRight },
  { id: "audits", label: "Security Audits", hint: "90-day trail", icon: HiShieldCheck },
  { id: "ai-usage", label: "AI Usage", hint: "Tokens & errors", icon: HiCpuChip },
  { id: "volunteer", label: "Volunteers", hint: "Applications", icon: HiHandRaised },
];

const ADMIN_LAYOUT_KEY = "spellycraft_admin_layout_v1";
const clampNum = (val, min, max, fallback) => {
  const n = Number(val);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};

function loadAdminLayout() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(ADMIN_LAYOUT_KEY) || "{}");
    return {
      railOpen: typeof parsed.railOpen === "boolean" ? parsed.railOpen : true,
      railWidth: clampNum(parsed.railWidth, 180, 320, 216),
      inspectorWidth: clampNum(parsed.inspectorWidth, 320, 600, 420),
    };
  } catch {
    return { railOpen: true, railWidth: 216, inspectorWidth: 420 };
  }
}

export default function AdminDashboardPage() {
  const { user, isSuperAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const initialLayout = loadAdminLayout();
  const [railOpen, setRailOpen] = useState(initialLayout.railOpen);
  const [railWidth, setRailWidth] = useState(initialLayout.railWidth);
  const [inspectorWidth, setInspectorWidth] = useState(initialLayout.inspectorWidth);
  const splitContainerRef = useRef(null);
  const usersSplitRef = useRef(null);
  const [auditStats, setAuditStats] = useState({
    totalRegistered: 0,
    approvedCount: 0,
    activeNowCount: 0,
  });
  const [auditUsers, setAuditUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [ticketSummaries, setTicketSummaries] = useState({});
  const [aiAnalytics, setAiAnalytics] = useState(null);
  const [loadingAudit, setLoadingAudit] = useState(true);
  const [newVolunteerCount, setNewVolunteerCount] = useState(0);

  const [preselectedTicketId, setPreselectedTicketId] = useState(null);
  const [preselectedAuditLog, setPreselectedAuditLog] = useState(null);

  const [selectedUser, setSelectedUser] = useState(null);
  const [mobileUserModalOpen, setMobileUserModalOpen] = useState(false);
  const [selectedUserMetrics, setSelectedUserMetrics] = useState(null);
  const [loadingMetrics, setLoadingMetrics] = useState(false);
  const [selectedUserLogs, setSelectedUserLogs] = useState([]);
  const [selectedUserUploadedWords, setSelectedUserUploadedWords] = useState([]);
  const [loadingUserLogs, setLoadingUserLogs] = useState(false);

  useModalEffects(
    mobileUserModalOpen ? selectedUser : null,
    (val) => {
      if (!val) setMobileUserModalOpen(false);
    },
    null,
  );

  const refreshVolunteerCount = useCallback(async () => {
    try {
      setNewVolunteerCount(await countNewVolunteerApplications());
    } catch {
      setNewVolunteerCount(0);
    }
  }, []);

  const handleOpenUserDetail = async (u) => {
    setSelectedUser(u);
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      setMobileUserModalOpen(true);
    }
    setLoadingMetrics(true);
    setLoadingUserLogs(true);
    setSelectedUserLogs([]);
    setSelectedUserUploadedWords([]);

    try {
      const res = await apiClient.get("/user/profile-metrics", {
        params: { userId: u.id },
      });
      if (res.data?.success) {
        setSelectedUserMetrics(res.data.data);
      }
    } catch (err) {
      console.warn("Failed to fetch user metrics:", err);
    } finally {
      setLoadingMetrics(false);
    }

    try {
      const { data: logsData } = await supabase
        .from("audit_logs")
        .select("*")
        .or(`user_id.eq.${u.id},target_user_id.eq.${u.id}`)
        .order("timestamp", { ascending: false })
        .limit(30);
      setSelectedUserLogs(toCamel(logsData || []));
    } catch (logErr) {
      console.warn("Failed to fetch user logs:", logErr);
    }

    try {
      const { data: userWords } = await supabase
        .from("vocabularies")
        .select("id, word, pos, bangla_meaning, topic, created_at")
        .eq("uploaded_by_id", u.id)
        .order("created_at", { ascending: false })
        .limit(30);
      setSelectedUserUploadedWords(toCamel(userWords || []));
    } catch (wordErr) {
      console.warn("Failed to fetch user uploaded words:", wordErr);
    } finally {
      setLoadingUserLogs(false);
    }
  };

  const fetchAuditData = useCallback(async () => {
    setLoadingAudit(true);
    refreshVolunteerCount();
    try {
      const [usersRes, logsRes, adminTickets, aiRes] = await Promise.allSettled([
        apiClient.get("/admin/users-audit"),
        apiClient.get("/admin/audit-logs"),
        listAdminTickets({ status: "all" }),
        getAiUsageAnalytics(),
      ]);

      if (usersRes.status === "fulfilled" && usersRes.value.data?.success) {
        const uData = usersRes.value.data;
        setAuditStats({
          totalRegistered: uData.totalRegistered,
          approvedCount: uData.approvedCount,
          activeNowCount: uData.activeNowCount,
        });
        const list = uData.users || [];
        setAuditUsers(list);
        if (!selectedUser && list.length > 0) {
          setSelectedUser(list[0]);
        }
      }

      if (logsRes.status === "fulfilled" && logsRes.value.data?.success) {
        setAuditLogs(logsRes.value.data.data || []);
      }

      if (adminTickets.status === "fulfilled") {
        const loadedTickets = adminTickets.value || [];
        setTickets(loadedTickets);
        if (loadedTickets.length > 0) {
          try {
            setTicketSummaries(
              await listTicketMessageSummaries(loadedTickets.map((t) => t.id)),
            );
          } catch {
            // Non-blocking message summary fetch
          }
        }
      }

      if (aiRes.status === "fulfilled" && aiRes.value) {
        setAiAnalytics(aiRes.value);
      }
    } catch (err) {
      console.error("Failed to load audit data:", err);
    } finally {
      setLoadingAudit(false);
    }
  }, [refreshVolunteerCount, selectedUser]);

  useEffect(() => {
    fetchAuditData();
  }, [fetchAuditData]);

  const handleDeleteUploadedWord = async (wordId, wordText) => {
    if (!isSuperAdmin) return;
    const res = await showConfirmModal({
      title: "Delete Uploaded Word?",
      text: `Are you sure you want to permanently delete "${wordText}" from uploaded vocabulary?`,
      confirmButtonText: "Accept / Delete",
      cancelButtonText: "Reject / Cancel",
      isDanger: true,
      icon: "warning",
    });

    if (!res.isConfirmed) return;

    try {
      const { error } = await supabase.from("vocabularies").delete().eq("id", wordId);
      if (error) throw error;

      setSelectedUserUploadedWords((prev) => prev.filter((w) => w.id !== wordId));
      showSuccessToast("Word Removed", `"${wordText}" deleted from database.`);

      try {
        await recordAuditLog({
          userId: user?.id,
          action: "VOCAB_DELETED",
          userName: user?.name || "Admin",
          targetUserId: selectedUser?.id || null,
          details: `Admin deleted uploaded word "${wordText}"`,
          timestamp: new Date().toISOString(),
        });
      } catch (logErr) {
        console.warn("Could not log deletion:", logErr);
      }
    } catch (err) {
      showErrorAlert("Delete Failed", err.message || "Failed to delete word");
    }
  };

  const handleDeleteLog = async (logId) => {
    if (!isSuperAdmin) return;
    const res = await showConfirmModal({
      title: "Delete Log Entry?",
      text: "Are you sure you want to delete this specific audit log event?",
      confirmButtonText: "Delete Entry",
      isDanger: true,
      icon: "warning",
    });

    if (!res.isConfirmed) return;

    try {
      const apiRes = await apiClient.delete(`/admin/audit-logs/${logId}`);
      if (apiRes.data?.success) {
        setAuditLogs((prev) => prev.filter((log) => log.id !== logId));
        showSuccessToast("Log Entry Removed");
      }
    } catch (err) {
      showErrorAlert("Delete Failed", err.response?.data?.message || err.message);
    }
  };

  const handleClearAllLogs = async () => {
    if (!isSuperAdmin) return;
    const res = await showConfirmModal({
      title: "Clear Entire Audit Trail?",
      text: "Are you sure you want to permanently erase all security and audit log entries? This action cannot be reversed.",
      confirmButtonText: "Erase All Logs",
      isDanger: true,
      icon: "warning",
    });

    if (!res.isConfirmed) return;

    try {
      const apiRes = await apiClient.delete("/admin/audit-logs");
      if (apiRes.data?.success) {
        setAuditLogs([]);
        showSuccessToast("Audit Trail Cleared");
      }
    } catch (err) {
      showErrorAlert("Clear Failed", err.response?.data?.message || err.message);
    }
  };

  const handleUpdateRole = async (userId, userName, newRole) => {
    if (!isSuperAdmin) return;
    const roleLabel = newRole === "admin" ? "Platform Administrator" : "General Member";
    const res = await showConfirmModal({
      title: "Confirm Role Change?",
      text: `Are you sure you want to change ${userName || "this candidate"}'s access role to [${roleLabel}]?`,
      confirmButtonText: "Accept / Confirm",
      cancelButtonText: "Reject / Cancel",
      isDanger: newRole !== "admin",
      icon: "question",
    });

    if (!res.isConfirmed) return;

    try {
      await apiClient.post("/admin/profile-role", {
        userId,
        role: newRole,
      });

      showSuccessToast(
        "Permissions Updated",
        `${userName || "Candidate"} has been granted [${roleLabel}] access.`,
      );

      if (selectedUser?.id === userId) {
        setSelectedUser((prev) => ({ ...prev, role: newRole }));
      }

      fetchAuditData();
    } catch (err) {
      showErrorAlert("Update Failed", err.message || "Failed to update role");
    }
  };

  const handleExportPDF = () => {
    exportAuditReportPDF({
      users: auditUsers,
      logs: auditLogs,
      stats: auditStats,
    });
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(
        ADMIN_LAYOUT_KEY,
        JSON.stringify({ railOpen, railWidth, inspectorWidth }),
      );
    } catch {
      // Ignore storage failures
    }
  }, [railOpen, railWidth, inspectorWidth]);

  const startDrag = useCallback((event, computeNext) => {
    event.preventDefault();
    const onMove = (e) => computeNext(e.clientX);
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }, []);

  const generalCount = auditUsers.filter((u) => u.role !== "admin").length;
  const adminCount = auditUsers.filter((u) => u.role === "admin").length;
  const openTicketsCount = tickets.filter(
    (t) => t.status === "pending" || t.status === "active",
  ).length;

  return (
    <div className="flex w-full flex-1 flex-col gap-3 lg:h-full lg:min-h-0 lg:overflow-hidden">
      {/* Compact Top Command Strip */}
      <header className="theme-card flex shrink-0 flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-plum/15 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <h1 className="text-base font-black tracking-tight text-body-dark sm:text-lg">
            Admin Console
          </h1>

          <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold">
            <span className="theme-card-soft inline-flex items-center gap-1.5 rounded-full border border-plum/15 px-2.5 py-1 text-body-dark">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              <span>{auditStats.activeNowCount} online</span>
            </span>
            <span className="theme-card-soft rounded-full border border-plum/15 px-2.5 py-1 text-muted-label">
              {auditStats.totalRegistered} users
            </span>
            <span className="theme-card-soft rounded-full border border-plum/15 px-2.5 py-1 text-plum font-bold">
              {openTicketsCount} open tickets
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRailOpen((prev) => !prev)}
            aria-expanded={railOpen}
            aria-label={railOpen ? "Hide admin section rail" : "Show admin section rail"}
            title={railOpen ? "Hide rail" : "Show rail"}
            className={`hidden lg:inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition cursor-pointer ${
              railOpen
                ? "border-plum/20 text-body-dark hover:bg-plum/10"
                : "border-plum bg-plum text-white shadow-xs"
            }`}
          >
            <HiViewColumns className="h-4 w-4" aria-hidden="true" />
            <span>{railOpen ? "Hide rail" : "Show rail"}</span>
          </button>

          <NotificationBell onNavigate={setActiveTab} />

          <button
            type="button"
            onClick={fetchAuditData}
            title="Refresh Live Metrics"
            className="imlaa-btn-secondary min-h-11 gap-1.5 px-3 text-xs sm:text-sm font-semibold"
          >
            <HiArrowPath
              className={`h-4 w-4 ${loadingAudit ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportPDF}
            className="imlaa-btn-primary min-h-11 gap-1.5 px-3.5 text-xs sm:text-sm font-bold shadow-xs"
          >
            <HiArrowDownTray className="h-4 w-4" aria-hidden="true" />
            <span>Export PDF</span>
          </button>
        </div>
      </header>

      {/* Mobile / Tablet Compact Wrap Nav (2-grid friendly) */}
      <nav
        aria-label="Admin dashboard sections"
        className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 lg:hidden"
      >
        {ADMIN_NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => setActiveTab(id)}
              className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition cursor-pointer ${
                active
                  ? "bg-plum text-white shadow-xs"
                  : "theme-card-soft border border-plum/15 text-muted-label hover:text-body-dark"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
              {id === "volunteer" && newVolunteerCount > 0 && (
                <span
                  className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    active ? "bg-[#f8f5f6] text-[#171316]" : "bg-rose-500 text-white"
                  }`}
                >
                  {newVolunteerCount > 99 ? "99+" : newVolunteerCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Main Split: Adjustable Left Rail + Active Section Canvas */}
      <div
        ref={splitContainerRef}
        className="flex min-h-0 flex-1 flex-col gap-3.5 lg:flex-row lg:gap-0"
      >
        {/* Left Navigation Rail inside Admin Workspace */}
        {railOpen && (
          <>
            <aside
              aria-label="Admin section navigation"
              style={{ "--admin-rail-width": `${railWidth}px` }}
              className="theme-card hidden shrink-0 flex-col justify-between rounded-2xl border border-plum/15 p-2.5 lg:flex lg:w-[var(--admin-rail-width)]"
            >
          <div className="space-y-1.5">
            <p className="px-2 pt-0.5 text-[10px] font-black uppercase tracking-[0.16em] text-muted-label">
              Admin Workspace
            </p>
            <nav className="flex flex-col gap-1" aria-label="Admin rail links">
              {ADMIN_NAV_ITEMS.map(({ id, label, hint, icon: Icon }) => {
                const active = activeTab === id;
                const badgeCount =
                  id === "volunteer"
                    ? newVolunteerCount
                    : id === "community"
                      ? openTicketsCount
                      : 0;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => setActiveTab(id)}
                    className={`group flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all cursor-pointer ${
                      active
                        ? "bg-plum text-white shadow-sm"
                        : "text-body-dark hover:bg-plum/8"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition ${
                        active
                          ? "bg-white/15 text-white"
                          : "bg-plum/10 text-plum group-hover:bg-plum/15"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-extrabold">
                        {label}
                      </span>
                      <span
                        className={`block truncate text-[10px] ${
                          active ? "text-white/80" : "text-muted-label"
                        }`}
                      >
                        {hint}
                      </span>
                    </span>
                    {badgeCount > 0 && (
                      <span
                        className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                          active
                            ? "bg-[#f8f5f6] text-[#171316]"
                            : id === "volunteer"
                              ? "bg-rose-500 text-white"
                              : "bg-plum/10 text-plum"
                        }`}
                      >
                        {badgeCount > 99 ? "99+" : badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="theme-card-soft space-y-1.5 rounded-xl border border-plum/15 p-2.5 text-xs">
            <div className="flex items-center gap-1.5 font-extrabold text-plum">
              <HiShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{isSuperAdmin ? "Super Admin" : "Administrator"}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[10px] text-muted-label">
              <div>
                <div className="font-bold text-body-dark font-mono">{adminCount}</div>
                <div>Admins</div>
              </div>
              <div>
                <div className="font-bold text-body-dark font-mono">{auditLogs.length}</div>
                <div>Audits</div>
              </div>
            </div>
          </div>
        </aside>

            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label="Resize admin navigation rail"
              aria-valuemin={180}
              aria-valuemax={320}
              aria-valuenow={railWidth}
              title="Drag to resize admin rail (double-click to reset)"
              onPointerDown={(e) =>
                startDrag(e, (clientX) => {
                  const rect = splitContainerRef.current?.getBoundingClientRect();
                  if (!rect) return;
                  setRailWidth(clampNum(clientX - rect.left, 180, 320, 216));
                })
              }
              onDoubleClick={() => setRailWidth(216)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  setRailWidth((prev) => clampNum(prev + 16, 180, 320, 216));
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  setRailWidth((prev) => clampNum(prev - 16, 180, 320, 216));
                }
              }}
              className="hidden lg:flex w-3 shrink-0 cursor-col-resize items-center justify-center group select-none focus-visible:outline-none"
            >
              <span className="h-12 w-1 rounded-full bg-plum/20 transition-colors group-hover:bg-[var(--brand-accent)] group-focus-visible:bg-[var(--brand-accent)]" />
            </div>
          </>
        )}

        {/* Active Section Canvas */}
        <div
          key={activeTab}
          className="animate-tab-enter flex min-w-0 flex-1 flex-col lg:min-h-0 lg:overflow-hidden"
        >
          {activeTab === "overview" ? (
            <AdminOverviewShowcase
              auditStats={auditStats}
              users={auditUsers}
              auditLogs={auditLogs}
              tickets={tickets}
              ticketSummaries={ticketSummaries}
              volunteerCount={newVolunteerCount}
              aiAnalytics={aiAnalytics}
              onNavigateTab={setActiveTab}
              onSelectTicket={(ticketId) => setPreselectedTicketId(ticketId)}
              onSelectUser={handleOpenUserDetail}
              onSelectAuditLog={(log) => setPreselectedAuditLog(log)}
            />
          ) : activeTab === "users" ? (
            <div
              ref={usersSplitRef}
              className="flex h-full min-h-0 flex-col gap-3.5 xl:flex-row xl:gap-0"
            >
              <div className="min-h-0 flex-1 min-w-0 lg:overflow-y-auto pr-0.5 rounded-2xl">
                <UserDirectory
                  users={auditUsers}
                  generalCount={generalCount}
                  adminCount={adminCount}
                  onOpenUser={handleOpenUserDetail}
                  onUpdateRole={handleUpdateRole}
                  canManageRoles={isSuperAdmin}
                />
              </div>
              <div
                role="separator"
                tabIndex={0}
                aria-orientation="vertical"
                aria-label="Resize user inspector panel"
                aria-valuemin={320}
                aria-valuemax={600}
                aria-valuenow={inspectorWidth}
                title="Drag to resize inspector (double-click to reset)"
                onPointerDown={(e) =>
                  startDrag(e, (clientX) => {
                    const rect = usersSplitRef.current?.getBoundingClientRect();
                    if (!rect) return;
                    setInspectorWidth(clampNum(rect.right - clientX, 320, 600, 420));
                  })
                }
                onDoubleClick={() => setInspectorWidth(420)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    setInspectorWidth((prev) => clampNum(prev + 20, 320, 600, 420));
                  } else if (e.key === "ArrowRight") {
                    e.preventDefault();
                    setInspectorWidth((prev) => clampNum(prev - 20, 320, 600, 420));
                  }
                }}
                className="hidden xl:flex w-3 shrink-0 cursor-col-resize items-center justify-center group select-none focus-visible:outline-none"
              >
                <span className="h-12 w-1 rounded-full bg-plum/20 transition-colors group-hover:bg-[var(--brand-accent)] group-focus-visible:bg-[var(--brand-accent)]" />
              </div>
              <div
                style={{ "--admin-inspector-width": `${inspectorWidth}px` }}
                className="hidden xl:flex xl:w-[var(--admin-inspector-width)] xl:shrink-0 min-h-0 flex-col"
              >
                <UserInspector
                  embedded={true}
                  user={selectedUser}
                  metrics={selectedUserMetrics}
                  loadingMetrics={loadingMetrics}
                  logs={selectedUserLogs}
                  uploadedWords={selectedUserUploadedWords}
                  loadingLogs={loadingUserLogs}
                  auditLogs={auditLogs}
                  onClose={() => setSelectedUser(null)}
                  onUpdateRole={handleUpdateRole}
                  canManageRoles={isSuperAdmin}
                  onDeleteUploadedWord={handleDeleteUploadedWord}
                  canDelete={isSuperAdmin}
                />
              </div>
            </div>
          ) : activeTab === "community" ? (
            <CommunityModerationTab
              initialSelectedTicketId={preselectedTicketId}
              onTicketsLoaded={setTickets}
            />
          ) : activeTab === "audits" ? (
            <SecurityAuditsTab
              logs={auditLogs}
              initialSelectedLog={preselectedAuditLog}
              onClear={handleClearAllLogs}
              onDelete={handleDeleteLog}
              canDelete={isSuperAdmin}
            />
          ) : activeTab === "ai-usage" ? (
            <div className="min-h-0 flex-1 lg:overflow-y-auto pr-0.5">
              <AiUsageTab onAnalyticsLoaded={setAiAnalytics} />
            </div>
          ) : (
            <VolunteerRequestsTab onApplicationsChanged={refreshVolunteerCount} />
          )}
        </div>
      </div>

      {/* Responsive Modal Fallback on < xl viewports when clicking a candidate */}
      {mobileUserModalOpen && (
        <UserInspector
          user={selectedUser}
          metrics={selectedUserMetrics}
          loadingMetrics={loadingMetrics}
          logs={selectedUserLogs}
          uploadedWords={selectedUserUploadedWords}
          loadingLogs={loadingUserLogs}
          auditLogs={auditLogs}
          onClose={() => setMobileUserModalOpen(false)}
          onUpdateRole={handleUpdateRole}
          canManageRoles={isSuperAdmin}
          onDeleteUploadedWord={handleDeleteUploadedWord}
          canDelete={isSuperAdmin}
        />
      )}
    </div>
  );
}
