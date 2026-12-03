import { useCallback, useEffect, useState } from "react";
import { HiChevronLeft, HiChevronRight, HiTrash } from "react-icons/hi2";
import {
  clearAiUsageErrors,
  getAiUsageAnalytics,
} from "../../services/aiService";
import {
  showConfirmModal,
  showErrorAlert,
  showSuccessToast,
} from "../../utils/sweetalert";
import { useAuth } from "../../context/AuthContext";
import { SkeletonListRows } from "../../components/Skeletons";

const ERROR_PAGE_SIZE = 5;

function formatNumber(value) {
  return new Intl.NumberFormat().format(Number(value) || 0);
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown date" : date.toLocaleString();
}

function formatProvider(value) {
  return value === "nvidia_nim" ? "NVIDIA NIM" : value;
}

export default function AiUsageTab({ onAnalyticsLoaded }) {
  const { isSuperAdmin } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [errorsPage, setErrorsPage] = useState(0);
  const [clearingErrors, setClearingErrors] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const next = await getAiUsageAnalytics();
      setAnalytics(next);
      onAnalyticsLoaded?.(next);
      return true;
    } catch (error) {
      setErrorMessage(error.message || "AI analytics could not be loaded.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [onAnalyticsLoaded]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const today = analytics?.today || {};
  const providers = Array.isArray(analytics?.providers) ? analytics.providers : [];
  const recentErrors = Array.isArray(analytics?.recentErrors)
    ? analytics.recentErrors
    : [];
  const errorsPageCount = Math.ceil(recentErrors.length / ERROR_PAGE_SIZE);
  const visibleErrors = recentErrors.slice(
    errorsPage * ERROR_PAGE_SIZE,
    (errorsPage + 1) * ERROR_PAGE_SIZE,
  );
  const firstVisibleError = recentErrors.length === 0
    ? 0
    : errorsPage * ERROR_PAGE_SIZE + 1;
  const lastVisibleError = Math.min(
    (errorsPage + 1) * ERROR_PAGE_SIZE,
    recentErrors.length,
  );
  const leadingProvider = providers[0]?.provider || "No usage yet";

  useEffect(() => {
    setErrorsPage((page) => Math.min(page, Math.max(0, errorsPageCount - 1)));
  }, [errorsPageCount]);

  const handleClearErrors = async () => {
    const confirmation = await showConfirmModal({
      title: "Clear AI error logs?",
      text: "This permanently deletes failed provider-attempt log entries. Successful usage records and generated vocabulary are not deleted.",
      confirmButtonText: "Clear error logs",
      cancelButtonText: "Keep logs",
      isDanger: true,
    });
    if (!confirmation.isConfirmed) return;

    setClearingErrors(true);
    try {
      const deletedCount = await clearAiUsageErrors();
      setErrorsPage(0);
      setAnalytics(null);
      showSuccessToast(
        "AI error logs cleared",
        `${formatNumber(deletedCount)} failed log entries deleted.`,
      );
      await loadAnalytics();
    } catch (error) {
      showErrorAlert(
        "Could Not Clear AI Error Logs",
        error.message || "Please try again later.",
      );
    } finally {
      setClearingErrors(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-body-dark">AI Usage & Errors</h2>
          <p className="mt-1 text-sm text-muted-label">
            Provider-reported token counts and sanitized generation failure codes.
          </p>
        </div>
        <button
          type="button"
          onClick={loadAnalytics}
          disabled={loading}
          className="imlaa-btn-secondary min-h-11 px-4 text-sm font-semibold disabled:opacity-60"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {errorMessage}
        </p>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ["Requests today", formatNumber(today.requestCount)],
          ["Tokens today", formatNumber(today.totalTokens)],
          ["Provider errors today", formatNumber(today.errorCount)],
          ["Top provider (30d)", leadingProvider],
        ].map(([label, value]) => (
          <div key={label} className="theme-card space-y-1.5 rounded-2xl border border-plum/15 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted-label">{label}</p>
            <p className="wrap-break-word text-lg sm:text-xl font-black text-body-dark font-mono">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="theme-card space-y-3 rounded-2xl border border-plum/15 p-4 sm:p-5">
            <h3 className="text-base font-bold text-body-dark">Provider breakdown — last 30 days</h3>
            {loading && !analytics ? (
              <SkeletonListRows count={3} label="Loading provider usage" />
            ) : providers.length === 0 ? (
              <p className="text-sm text-muted-label">No AI provider usage has been recorded.</p>
            ) : (
              <div className="space-y-2">
                {providers.map((provider) => {
                  const active = selectedDetail?.kind === "provider" && selectedDetail.item?.provider === provider.provider;
                  return (
                    <button
                      key={provider.provider}
                      type="button"
                      onClick={() => setSelectedDetail({ kind: "provider", item: provider })}
                      className={`w-full rounded-xl border p-3 text-left transition cursor-pointer flex items-center justify-between gap-3 ${
                        active ? "border-plum bg-plum/8" : "theme-card-soft border-transparent hover:border-plum/30"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-body-dark capitalize">{formatProvider(provider.provider)}</p>
                        <p className="text-xs text-muted-label font-mono">{formatNumber(provider.total_tokens)} tokens</p>
                      </div>
                      <div className="text-right text-xs">
                        <p className="font-mono font-bold text-body-dark">{formatNumber(provider.request_count)} reqs</p>
                        <p className="font-mono text-rose-700">{formatNumber(provider.error_count)} errors</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="theme-card space-y-3 rounded-2xl border border-plum/15 p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-body-dark">Recent provider errors</h3>
                <p className="text-xs text-muted-label">Sanitized error codes only; prompts and words are never stored.</p>
              </div>
              {isSuperAdmin && (
                <button
                  type="button"
                  onClick={handleClearErrors}
                  disabled={loading || clearingErrors || recentErrors.length === 0}
                  className="imlaa-btn-secondary inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 px-3 text-xs font-semibold text-rose-700 disabled:opacity-50"
                >
                  <HiTrash className="h-3.5 w-3.5" aria-hidden="true" />
                  {clearingErrors ? "Clearing..." : "Clear logs"}
                </button>
              )}
            </div>
            {loading && !analytics ? (
              <SkeletonListRows count={4} label="Loading recent provider errors" />
            ) : recentErrors.length === 0 ? (
              <p className="text-sm text-muted-label">No AI generation errors recorded.</p>
            ) : (
              <>
                <ul className="space-y-1.5" aria-live="polite">
                  {visibleErrors.map((item, index) => {
                    const key = `${item.request_id}:${item.error_code}:${item.created_at}:${errorsPage}:${index}`;
                    const active = selectedDetail?.kind === "error" && selectedDetail.key === key;
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          onClick={() => setSelectedDetail({ kind: "error", key, item })}
                          className={`w-full rounded-xl border p-2.5 text-left transition cursor-pointer flex items-center justify-between gap-2 text-xs ${
                            active ? "border-plum bg-plum/8" : "theme-card-soft border-transparent hover:border-plum/30"
                          }`}
                        >
                          <span className="font-semibold text-rose-700 truncate">
                            {[item.error_code || "UNKNOWN_ERROR", item.provider ? formatProvider(item.provider) : null, item.model].filter(Boolean).join(" · ")}
                          </span>
                          <time className="text-muted-label shrink-0 font-mono" dateTime={item.created_at}>
                            {formatDate(item.created_at)}
                          </time>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {recentErrors.length > ERROR_PAGE_SIZE && (
                  <div className="flex items-center justify-between gap-2 border-t border-plum/10 pt-2.5">
                    <p className="text-xs text-muted-label" aria-live="polite">
                      {firstVisibleError}–{lastVisibleError} of {formatNumber(recentErrors.length)}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Show previous errors"
                        onClick={() => setErrorsPage((page) => Math.max(0, page - 1))}
                        disabled={errorsPage === 0}
                        className="imlaa-btn-secondary inline-flex min-h-10 min-w-10 items-center justify-center disabled:opacity-50"
                      >
                        <HiChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="text-xs font-semibold text-body-dark">
                        {errorsPage + 1}/{errorsPageCount}
                      </span>
                      <button
                        type="button"
                        aria-label="Show next errors"
                        onClick={() => setErrorsPage((page) => Math.min(errorsPageCount - 1, page + 1))}
                        disabled={errorsPage >= errorsPageCount - 1}
                        className="imlaa-btn-secondary inline-flex min-h-10 min-w-10 items-center justify-center disabled:opacity-50"
                      >
                        <HiChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right AI Telemetry Details Window */}
        <aside
          aria-label="Selected AI provider or error details"
          className="lg:col-span-5 theme-card rounded-2xl border border-plum/15 p-4 sm:p-5 space-y-3"
        >
          <p className="text-[10px] font-black uppercase tracking-wider text-plum">AI Inspector Window</p>
          {selectedDetail?.kind === "provider" ? (
            <div className="space-y-3 animate-tab-enter">
              <h4 className="text-base font-black text-body-dark capitalize">
                {formatProvider(selectedDetail.item.provider)}
              </h4>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="theme-card-soft rounded-xl p-3">
                  <span className="text-muted-label">30d Requests</span>
                  <p className="mt-1 font-mono text-lg font-black text-body-dark">{formatNumber(selectedDetail.item.request_count)}</p>
                </div>
                <div className="theme-card-soft rounded-xl p-3">
                  <span className="text-muted-label">30d Tokens</span>
                  <p className="mt-1 font-mono text-lg font-black text-plum">{formatNumber(selectedDetail.item.total_tokens)}</p>
                </div>
              </div>
              <p className="text-xs text-muted-label">
                Errors logged: <strong className="font-mono text-rose-700">{formatNumber(selectedDetail.item.error_count)}</strong>
              </p>
            </div>
          ) : selectedDetail?.kind === "error" ? (
            <div className="space-y-2.5 animate-tab-enter text-xs">
              <h4 className="text-base font-black text-rose-700">{selectedDetail.item.error_code || "UNKNOWN_ERROR"}</h4>
              <p className="text-body-dark"><strong>Provider:</strong> {formatProvider(selectedDetail.item.provider || "Unknown")}</p>
              <p className="text-body-dark"><strong>Model:</strong> {selectedDetail.item.model || "—"}</p>
              <p className="text-muted-label font-mono">Timestamp: {formatDate(selectedDetail.item.created_at)}</p>
              <p className="theme-card-soft rounded-xl p-3 text-muted-label">
                HTTP 400 indicates invalid model payload; 401/403 indicates provider credential mismatch; 429 indicates rate quota.
              </p>
            </div>
          ) : (
            <p className="text-xs text-muted-label py-6">
              Select any provider row or error event on the left to inspect request metrics and failure codes.
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
