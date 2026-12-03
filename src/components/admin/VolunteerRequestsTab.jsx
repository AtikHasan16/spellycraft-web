import { useCallback, useEffect, useMemo, useState } from "react";
import {
  HiArrowPath,
  HiChatBubbleLeftRight,
  HiChevronLeft,
  HiChevronRight,
  HiEnvelope,
  HiInbox,
  HiMagnifyingGlass,
} from "react-icons/hi2";
import {
  listVolunteerApplications,
  updateVolunteerApplicationStatus,
} from "../../services/volunteerService";
import {
  VOLUNTEER_STATUSES,
  VOLUNTEER_STATUS_LABELS,
  buildWhatsAppLink,
  getVolunteerTrack,
} from "../../utils/volunteerApplication";
import { showErrorAlert, showSuccessToast } from "../../utils/sweetalert";

const PAGE_SIZE = 8;

const STATUS_STYLES = {
  new: "bg-rose-100 text-rose-800",
  reviewed: "bg-amber-100 text-amber-900",
  contacted: "bg-emerald-100 text-emerald-800",
};

function formatTimestamp(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

function StatusPill({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
        STATUS_STYLES[status] || "bg-plum/10 text-plum"
      }`}
    >
      {VOLUNTEER_STATUS_LABELS[status] || status}
    </span>
  );
}

export default function VolunteerRequestsTab({ onApplicationsChanged }) {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [busyId, setBusyId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setItems(await listVolunteerApplications());
    } catch (loadError) {
      console.error("Could not load volunteer applications:", loadError);
      setError(loadError.message || "Volunteer applications could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, searchQuery]);

  const counts = useMemo(
    () => ({
      all: items.length,
      new: items.filter((item) => item.status === "new").length,
      reviewed: items.filter((item) => item.status === "reviewed").length,
      contacted: items.filter((item) => item.status === "contacted").length,
    }),
    [items],
  );

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return [
        item.fullName,
        item.designation,
        item.gmail,
        item.country,
        getVolunteerTrack(item.track)?.label,
        item.experience,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [items, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const pageItems = filteredItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  useEffect(() => {
    if (pageItems.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !pageItems.some((item) => item.id === selectedId)) {
      setSelectedId(pageItems[0].id);
    }
  }, [pageItems, selectedId]);

  const selectedItem = useMemo(
    () => pageItems.find((item) => item.id === selectedId) || null,
    [pageItems, selectedId],
  );

  const handleStatusChange = async (item, nextStatus) => {
    if (item.status === nextStatus) return;
    setBusyId(item.id);
    try {
      await updateVolunteerApplicationStatus(item.id, nextStatus);
      setItems((current) =>
        current.map((row) =>
          row.id === item.id ? { ...row, status: nextStatus } : row,
        ),
      );
      showSuccessToast(
        "Application updated",
        `${item.fullName} marked as ${VOLUNTEER_STATUS_LABELS[nextStatus].toLowerCase()}.`,
      );
      onApplicationsChanged?.();
    } catch (updateError) {
      console.error("Could not update volunteer application:", updateError);
      showErrorAlert(
        "Update failed",
        updateError.message || "The application status could not be changed.",
      );
    } finally {
      setBusyId("");
    }
  };

  const selectedTrack = selectedItem ? getVolunteerTrack(selectedItem.track) : null;
  const selectedWhatsapp = selectedItem ? buildWhatsAppLink(selectedItem.whatsapp) : "";
  const selectedMailto = selectedItem
    ? `mailto:${selectedItem.gmail}?subject=${encodeURIComponent(
        `SpellyCraft volunteer application — ${selectedItem.fullName}`,
      )}`
    : "";

  return (
    <div className="flex h-full min-h-0 flex-col lg:grid lg:grid-cols-12 gap-3.5" aria-label="Volunteer requests">
      {/* Left Queue */}
      <section className="theme-card flex min-h-80 lg:col-span-5 lg:min-h-0 flex-col overflow-hidden rounded-2xl border border-plum/15">
        <div className="space-y-2.5 border-b border-plum/10 p-3 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-black text-body-dark">Volunteer requests</h2>
              <p className="text-[11px] text-muted-label">
                {items.length} public contributor applications
              </p>
            </div>
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="imlaa-btn-secondary min-h-10 px-3 text-xs font-semibold disabled:opacity-50"
            >
              <HiArrowPath
                className={`mr-1 h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Refresh
            </button>
          </div>

          <label className="relative block">
            <span className="sr-only">Search volunteer applications</span>
            <HiMagnifyingGlass
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-label"
              aria-hidden="true"
            />
            <input
              aria-label="Search volunteer name, Gmail, country"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search name, Gmail, country…"
              className="imlaa-input min-h-10 pl-9 text-xs sm:text-sm"
            />
          </label>

          <div className="flex flex-wrap gap-1.5">
            {[["all", "All"], ...VOLUNTEER_STATUSES.map((status) => [status, VOLUNTEER_STATUS_LABELS[status]])].map(
              ([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStatusFilter(value)}
                  className={`min-h-10 rounded-lg px-2.5 text-[11px] font-bold transition cursor-pointer ${
                    statusFilter === value
                      ? "bg-plum text-white"
                      : "theme-card-soft text-muted-label hover:text-body-dark"
                  }`}
                >
                  {label} ({counts[value]})
                </button>
              ),
            )}
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
            >
              {error}
            </div>
          )}

          {loading ? (
            <p role="status" className="p-8 text-center text-xs text-muted-label">
              Loading volunteer applications…
            </p>
          ) : pageItems.length === 0 ? (
            !error ? (
              <div className="flex flex-col items-center gap-2 p-8 text-center">
                <HiInbox className="h-8 w-8 text-plum/60" aria-hidden="true" />
                <p className="text-sm font-bold text-body-dark">
                  {items.length === 0
                    ? "No volunteer applications yet."
                    : "No applications match this filter."}
                </p>
              </div>
            ) : null
          ) : (
            pageItems.map((item) => {
              const track = getVolunteerTrack(item.track);
              const isSelected = selectedItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-current={isSelected ? "true" : undefined}
                  className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                    isSelected
                      ? "border-plum bg-plum/8 ring-1 ring-plum/25"
                      : "theme-card-soft border-transparent hover:border-plum/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <StatusPill status={item.status} />
                      <span className="truncate rounded-full bg-plum/10 px-2 py-0.5 text-[10px] font-bold text-plum">
                        {track?.shortLabel || item.track}
                      </span>
                    </div>
                    <time dateTime={item.createdAt} className="text-[10px] text-muted-label shrink-0">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </time>
                  </div>
                  <h3 className="mt-1.5 truncate text-sm font-bold text-body-dark">
                    {item.fullName}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-muted-label">
                    {item.designation} · {item.country}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {!loading && filteredItems.length > PAGE_SIZE && (
          <div className="flex items-center justify-between gap-2 border-t border-plum/10 px-3 py-2 text-xs shrink-0">
            <span className="text-muted-label">
              {currentPage} / {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={currentPage === 1}
                aria-label="Previous page"
                className="imlaa-btn-secondary min-h-10 min-w-10 px-2 disabled:opacity-40"
              >
                <HiChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                disabled={currentPage === totalPages}
                aria-label="Next page"
                className="imlaa-btn-secondary min-h-10 min-w-10 px-2 disabled:opacity-40"
              >
                <HiChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Right Details Preview Window */}
      <aside
        aria-label="Selected volunteer application details"
        className="theme-card flex min-h-80 lg:col-span-7 lg:min-h-0 flex-col justify-between overflow-hidden rounded-2xl border border-plum/15"
      >
        {selectedItem ? (
          <div key={selectedItem.id} className="animate-tab-enter flex h-full flex-col justify-between">
            <header className="border-b border-plum/10 p-4 sm:p-5 flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status={selectedItem.status} />
                  <span className="rounded-full bg-plum/10 px-2.5 py-0.5 text-[11px] font-bold text-plum">
                    {selectedTrack?.label || selectedItem.track}
                  </span>
                </div>
                <h3 className="text-lg font-black text-body-dark">{selectedItem.fullName}</h3>
                <p className="text-xs text-muted-label">
                  {selectedItem.designation} · {selectedItem.country} · Submitted {formatTimestamp(selectedItem.createdAt)}
                </p>
              </div>

              <label className="text-xs font-bold text-muted-label">
                Status
                <select
                  value={selectedItem.status}
                  onChange={(event) => handleStatusChange(selectedItem, event.target.value)}
                  disabled={busyId === selectedItem.id}
                  className="imlaa-input mt-1 min-h-10 w-auto py-1 pl-3 pr-8 text-xs font-bold"
                >
                  {VOLUNTEER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {VOLUNTEER_STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>
              </label>
            </header>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="theme-card-soft rounded-xl border border-plum/15 p-3">
                  <p className="text-[10px] font-bold uppercase text-muted-label">Gmail</p>
                  <a href={selectedMailto} className="mt-1 block truncate font-semibold text-plum underline">
                    {selectedItem.gmail}
                  </a>
                </div>
                <div className="theme-card-soft rounded-xl border border-plum/15 p-3">
                  <p className="text-[10px] font-bold uppercase text-muted-label">WhatsApp</p>
                  {selectedWhatsapp ? (
                    <a
                      href={selectedWhatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block truncate font-semibold text-emerald-700 underline"
                    >
                      {selectedItem.whatsapp}
                    </a>
                  ) : (
                    <p className="mt-1 text-muted-label">{selectedItem.whatsapp || "—"}</p>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-label">
                  Previous Experience &amp; Skills
                </h4>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-body-dark">
                  {selectedItem.experience}
                </p>
              </div>

              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-label">
                  Application Message
                </h4>
                <pre className="theme-card-soft mt-1 whitespace-pre-wrap rounded-xl border border-plum/15 p-3 font-mono text-xs leading-relaxed text-body-dark">
                  {selectedItem.message}
                </pre>
              </div>
            </div>

            <footer className="border-t border-plum/10 p-3.5 sm:px-5 flex flex-wrap gap-2 justify-end">
              <a href={selectedMailto} className="imlaa-btn-primary min-h-11 px-4 text-xs font-bold gap-1.5">
                <HiEnvelope className="h-4 w-4" aria-hidden="true" />
                <span>Reply via Gmail</span>
              </a>
              {selectedWhatsapp && (
                <a
                  href={selectedWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  <HiChatBubbleLeftRight className="h-4 w-4" aria-hidden="true" />
                  <span>Message on WhatsApp</span>
                </a>
              )}
            </footer>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <HiInbox className="h-9 w-9 text-plum/60" aria-hidden="true" />
            <p className="mt-2 text-sm font-bold text-body-dark">Select a volunteer application</p>
            <p className="mt-1 text-xs text-muted-label">
              Review skills, contact links, and outreach status directly on the right.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
