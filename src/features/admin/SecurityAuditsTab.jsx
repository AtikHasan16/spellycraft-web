import { useEffect, useMemo, useState } from "react";
import {
  HiArrowDownTray,
  HiChevronLeft,
  HiChevronRight,
  HiMagnifyingGlass,
  HiShieldCheck,
  HiTrash,
} from "react-icons/hi2";

const PAGE_SIZE = 8;

export default function SecurityAuditsTab({
  logs = [],
  initialSelectedLog = null,
  onClear,
  onDelete,
  canDelete = false,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(
    initialSelectedLog?.id || null,
  );

  useEffect(() => {
    if (initialSelectedLog?.id) setSelectedId(initialSelectedLog.id);
  }, [initialSelectedLog]);

  const filteredLogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return logs;
    return logs.filter((log) =>
      `${log.action} ${log.userName} ${log.details} ${log.targetUserId} ${log.userId}`
        .toLowerCase()
        .includes(query),
    );
  }, [logs, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [page, totalPages]);

  const visibleLogs = filteredLogs.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  useEffect(() => {
    if (filteredLogs.length === 0) {
      setSelectedId(null);
      return;
    }
    if (
      !selectedId ||
      !filteredLogs.some((item) => (item.id || item.timestamp) === selectedId)
    ) {
      setSelectedId(filteredLogs[0].id || filteredLogs[0].timestamp);
    }
  }, [filteredLogs, selectedId]);

  const selectedLog = useMemo(
    () =>
      filteredLogs.find((item) => (item.id || item.timestamp) === selectedId) ||
      null,
    [filteredLogs, selectedId],
  );

  const handleExportJson = () => {
    const exportData = {
      exportTimestamp: new Date().toISOString(),
      platform: "SpellyCraft Linguistic Mastery Platform",
      totalLogs: logs.length,
      logs,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `spellycraft_security_audit_trail_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-full min-h-0 flex-col lg:grid lg:grid-cols-12 gap-3.5">
      {/* Left Audit Stream */}
      <section
        aria-label="Security and access audit trail"
        className="theme-card flex min-h-80 lg:col-span-7 lg:min-h-0 flex-col overflow-hidden rounded-2xl border border-plum/15"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-plum/10 p-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base font-black text-body-dark">
              Security &amp; Access Audit Trail
            </h2>
            <p className="text-[11px] text-muted-label">
              90-day retention trail · {logs.length} total events
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {logs.length > 0 && canDelete && (
              <>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="imlaa-btn-secondary min-h-10 gap-1.5 px-3 text-xs font-semibold"
                >
                  <HiArrowDownTray className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export JSON</span>
                </button>
                <button
                  type="button"
                  onClick={onClear}
                  className="imlaa-btn-secondary min-h-10 gap-1.5 border-rose-300 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                >
                  <HiTrash className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear All</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="border-b border-plum/10 px-3 py-2 shrink-0">
          <label className="relative block">
            <span className="sr-only">Search audit logs</span>
            <HiMagnifyingGlass
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-label"
              aria-hidden="true"
            />
            <input
              aria-label="Search audit action, user, or details"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search action, actor name, or target ID…"
              className="imlaa-input min-h-10 pl-9 text-xs sm:text-sm"
            />
          </label>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2">
          {visibleLogs.length === 0 ? (
            <p className="p-8 text-center text-xs text-muted-label">
              {logs.length === 0
                ? "No audit log records recorded yet."
                : "No audit events match your search."}
            </p>
          ) : (
            visibleLogs.map((log) => {
              const key = log.id || log.timestamp;
              const isSelected = (selectedLog?.id || selectedLog?.timestamp) === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedId(key)}
                  aria-current={isSelected ? "true" : undefined}
                  className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                    isSelected
                      ? "border-plum bg-plum/8 ring-1 ring-plum/25"
                      : "theme-card-soft border-transparent hover:border-plum/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="rounded-md bg-plum/10 px-2 py-0.5 font-mono font-bold text-plum">
                      {log.action}
                    </span>
                    <time className="text-[10px] font-mono text-muted-label shrink-0">
                      {new Date(log.timestamp).toLocaleString()}
                    </time>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm font-bold text-body-dark truncate">
                    {log.userName || "System"}{" "}
                    <span className="font-mono text-[11px] font-normal text-muted-label">
                      ({(log.targetUserId || log.userId)?.slice(0, 8) || "—"})
                    </span>
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-label">
                    {log.details}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between gap-2 border-t border-plum/10 px-3 py-2 text-xs shrink-0">
            <span className="text-muted-label">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                aria-label="Previous audit page"
                className="imlaa-btn-secondary min-h-10 min-w-10 px-2.5 disabled:opacity-40"
              >
                <HiChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                aria-label="Next audit page"
                className="imlaa-btn-secondary min-h-10 min-w-10 px-2.5 disabled:opacity-40"
              >
                <HiChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Right Event Inspector Details Window */}
      <aside
        aria-label="Selected security audit event details"
        className="theme-card flex min-h-72 lg:col-span-5 lg:min-h-0 flex-col justify-between overflow-hidden rounded-2xl border border-plum/15"
      >
        {selectedLog ? (
          <div
            key={selectedLog.id || selectedLog.timestamp}
            className="animate-tab-enter flex h-full flex-col justify-between"
          >
            <header className="border-b border-plum/10 p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-plum/10 px-2.5 py-0.5 text-[11px] font-bold text-plum">
                  <HiShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{selectedLog.action}</span>
                </span>
                <time className="font-mono text-[11px] text-muted-label">
                  {new Date(selectedLog.timestamp).toLocaleString()}
                </time>
              </div>
              <h3 className="text-base font-black text-body-dark">
                {selectedLog.userName || "System Actor"}
              </h3>
            </header>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              <div className="theme-card-soft rounded-xl border border-plum/15 p-3 space-y-1">
                <p className="font-bold uppercase tracking-wider text-muted-label text-[10px]">
                  Event Summary
                </p>
                <p className="text-sm leading-relaxed text-body-dark">
                  {selectedLog.details}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="theme-card-soft rounded-xl border border-plum/15 p-3">
                  <p className="text-[10px] font-bold uppercase text-muted-label">
                    Actor User ID
                  </p>
                  <p className="mt-1 font-mono text-xs text-body-dark break-all">
                    {selectedLog.userId || "—"}
                  </p>
                </div>
                <div className="theme-card-soft rounded-xl border border-plum/15 p-3">
                  <p className="text-[10px] font-bold uppercase text-muted-label">
                    Target User ID
                  </p>
                  <p className="mt-1 font-mono text-xs text-body-dark break-all">
                    {selectedLog.targetUserId || "—"}
                  </p>
                </div>
              </div>
            </div>

            {canDelete && selectedLog.id && (
              <footer className="border-t border-plum/10 p-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => onDelete?.(selectedLog.id)}
                  className="imlaa-btn-secondary min-h-11 gap-1.5 border-rose-300 px-4 text-xs font-bold text-rose-700 hover:bg-rose-50"
                >
                  <HiTrash className="h-4 w-4" aria-hidden="true" />
                  <span>Delete Audit Event</span>
                </button>
              </footer>
            )}
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <HiShieldCheck className="h-8 w-8 text-plum/60" aria-hidden="true" />
            <p className="mt-2 text-sm font-bold text-body-dark">
              Select an audit record
            </p>
            <p className="mt-1 text-xs text-muted-label">
              Inspect full actor IDs, target metadata, and event history here.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
