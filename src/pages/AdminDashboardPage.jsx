import { useState, useEffect, useCallback } from "react";
import apiClient from "../services/apiClient";
import { supabase } from "../services/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { toCamel } from "../services/dataMappers";
import { recordAuditLog } from "../services/auditService";
import AuditLogTable from "../features/admin/AuditLogTable";
import UserInspector from "../features/admin/UserInspector";
import UserDirectory from "../features/admin/UserDirectory";
import AiUsageTab from "../features/admin/AiUsageTab";
import CommunityModerationTab from "../features/admin/CommunityModerationTab";
import VolunteerRequestsTab from "../components/admin/VolunteerRequestsTab";
import NotificationBell from "../components/admin/NotificationBell";
import { countNewVolunteerApplications } from "../services/volunteerService";
import { useModalEffects } from "../hooks/useModalEffects";
import {
  HiArrowDownTray,
  HiArrowPath,
  HiChatBubbleLeftRight,
  HiCpuChip,
  HiHandRaised,
  HiShieldCheck,
  HiUsers,
} from "react-icons/hi2";
import { showConfirmModal, showSuccessToast, showErrorAlert } from "../utils/sweetalert";
import { exportAuditReportPDF } from "../utils/exportReportPdf";

const ADMIN_NAV_ITEMS = [
  { id: "overview", label: "Overview", hint: "Users & audit", icon: HiUsers },
  { id: "community", label: "Community", hint: "Tickets & board", icon: HiChatBubbleLeftRight },
  { id: "ai-usage", label: "AI Usage", hint: "Tokens & errors", icon: HiCpuChip },
  { id: "volunteer", label: "Volunteers", hint: "Applications", icon: HiHandRaised },
];

export default function AdminDashboardPage() {
  const { user, isSuperAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [auditStats, setAuditStats] = useState({
    totalRegistered: 0,
    approvedCount: 0,
    activeNowCount: 0,
  });
  const [auditUsers, setAuditUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingAudit, setLoadingAudit] = useState(true);
  const [newVolunteerCount, setNewVolunteerCount] = useState(0);

  const refreshVolunteerCount = useCallback(async () => {
    try {
      setNewVolunteerCount(await countNewVolunteerApplications());
    } catch {
      setNewVolunteerCount(0);
    }
  }, []);

  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserMetrics, setSelectedUserMetrics] = useState(null);
  const [loadingMetrics, setLoadingMetrics] = useState(false);
  const [selectedUserLogs, setSelectedUserLogs] = useState([]);
  const [selectedUserUploadedWords, setSelectedUserUploadedWords] = useState([]);
  const [loadingUserLogs, setLoadingUserLogs] = useState(false);

  useModalEffects(selectedUser, setSelectedUser, null);

  const handleOpenUserDetail = async (u) => {
    setSelectedUser(u);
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
      const [usersRes, logsRes] = await Promise.all([
        apiClient.get("/admin/users-audit"),
        apiClient.get("/admin/audit-logs"),
      ]);

      if (usersRes.data?.success) {
        setAuditStats({
          totalRegistered: usersRes.data.totalRegistered,
          approvedCount: usersRes.data.approvedCount,
          activeNowCount: usersRes.data.activeNowCount,
        });
        setAuditUsers(usersRes.data.users || []);
      }

      if (logsRes.data?.success) {
        setAuditLogs(logsRes.data.data || []);
      }
    } catch (err) {
      console.error("Failed to load audit data:", err);
    } finally {
      setLoadingAudit(false);
    }
  }, [refreshVolunteerCount]);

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

  const generalCount = auditUsers.filter((u) => u.role !== "admin").length;
  const adminCount = auditUsers.filter((u) => u.role === "admin").length;

  return (
    <div className="flex w-full flex-1 flex-col gap-3 lg:h-full lg:min-h-0 lg:overflow-hidden">
      {/* Compact Single-Row Command Strip */}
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
              {adminCount} admins
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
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

      {/* Mobile / Tablet Compact Nav Strip */}
      <nav
        aria-label="Admin dashboard sections"
        className="flex flex-wrap gap-1.5 lg:hidden"
      >
        {ADMIN_NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => setActiveTab(id)}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition cursor-pointer ${
                active
                  ? "bg-plum text-white shadow-xs"
                  : "theme-card-soft border border-plum/15 text-muted-label hover:text-body-dark"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
              {id === "volunteer" && newVolunteerCount > 0 && (
                <span
                  className={`ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    active ? "bg-white text-plum" : "bg-rose-500 text-white"
                  }`}
                >
                  {newVolunteerCount > 99 ? "99+" : newVolunteerCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Wide Dashboard Canvas + Smooth Right Navigation Rail */}
      <div className="flex min-h-0 flex-1 flex-col gap-3.5 lg:flex-row">
        <div
          key={activeTab}
          className="animate-tab-enter flex min-w-0 flex-1 flex-col lg:min-h-0 lg:overflow-hidden"
        >
          {activeTab === "ai-usage" ? (
            <div className="min-h-0 flex-1 lg:overflow-y-auto pr-0.5">
              <AiUsageTab />
            </div>
          ) : activeTab === "community" ? (
            <CommunityModerationTab />
          ) : activeTab === "volunteer" ? (
            <div className="min-h-0 flex-1 lg:overflow-y-auto pr-0.5">
              <VolunteerRequestsTab onApplicationsChanged={refreshVolunteerCount} />
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-3.5">
              {/* Mobile-only compact telemetry strip */}
              <div className="grid grid-cols-3 gap-2 sm:hidden">
                {[
                  ["Online", auditStats.activeNowCount],
                  ["Users", auditStats.totalRegistered],
                  ["Admins", adminCount],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="theme-card rounded-xl border border-plum/15 p-2.5 text-center"
                  >
                    <div className="text-[10px] font-bold uppercase text-muted-label">
                      {label}
                    </div>
                    <div className="text-lg font-black text-body-dark font-mono">
                      {value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid min-h-0 flex-1 grid-cols-1 gap-3.5 xl:grid-cols-12">
                <div className="min-h-0 rounded-2xl xl:col-span-7 lg:overflow-y-auto pr-0.5">
                  <UserDirectory
                    users={auditUsers}
                    generalCount={generalCount}
                    adminCount={adminCount}
                    onOpenUser={handleOpenUserDetail}
                    onUpdateRole={handleUpdateRole}
                    canManageRoles={isSuperAdmin}
                  />
                </div>
                <div className="min-h-0 rounded-2xl xl:col-span-5 lg:overflow-y-auto pr-0.5">
                  <AuditLogTable
                    logs={auditLogs}
                    onClear={handleClearAllLogs}
                    onDelete={handleDeleteLog}
                    canDelete={isSuperAdmin}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right-Side Vertical Navigation Rail (Desktop) */}
        <aside
          aria-label="Admin section navigation"
          className="theme-card hidden w-92 shrink-0 flex-col justify-between rounded-2xl border border-plum/15 p-3 lg:flex xl:w-60"
        >
          <div className="space-y-2">
            <p className="px-2 text-[10px] font-black uppercase tracking-[0.16em] text-muted-label">
              Admin Workspace
            </p>
            <nav className="flex flex-col gap-1.5" aria-label="Admin rail links">
              {ADMIN_NAV_ITEMS.map(({ id, label, hint, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => setActiveTab(id)}
                    className={`group flex min-h-12 w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-all cursor-pointer ${
                      active
                        ? "bg-plum text-white shadow-sm"
                        : "text-body-dark hover:bg-plum/8"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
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
                    {id === "volunteer" && newVolunteerCount > 0 && (
                      <span
                        className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                          active
                            ? "bg-[#f8f5f6] text-[#171316]"
                            : "bg-rose-500 text-white"
                        }`}
                      >
                        {newVolunteerCount > 99 ? "99+" : newVolunteerCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="theme-card-soft space-y-2 rounded-xl border border-plum/15 p-3 text-xs">
            <div className="flex items-center gap-1.5 font-extrabold text-plum">
              <HiShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{isSuperAdmin ? "Super Admin" : "Administrator"}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] text-muted-label">
              <div>
                <div className="font-bold text-body-dark font-mono">{generalCount}</div>
                <div>Free tier</div>
              </div>
              <div>
                <div className="font-bold text-body-dark font-mono">{auditLogs.length}</div>
                <div>Audit events</div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <UserInspector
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
  );
}
