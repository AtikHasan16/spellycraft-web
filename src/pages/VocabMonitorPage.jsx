import { useState, useEffect, useCallback, useRef } from "react";
import apiClient from "../services/apiClient";
import { useAuth } from "../context/AuthContext";
import {
  HiFolder,
  HiClipboardDocumentList,
  HiTrash,
  HiMagnifyingGlass,
  HiBookOpen,
  HiClock,
  HiAcademicCap,
  HiChevronLeft,
  HiChevronRight,
} from "react-icons/hi2";
import { showConfirmModal, showSuccessToast, showErrorAlert } from "../utils/sweetalert";
import { SkeletonTableRows } from "../components/Skeletons";
import GrammarMonitorTab from "../components/admin/GrammarMonitorTab";
import ResourceMonitorTab from "../features/admin/ResourceMonitorTab";
import TopicAudioControls from "../components/admin/TopicAudioControls";
import useBulkAudioGeneration from "../hooks/useBulkAudioGeneration";

export default function VocabMonitorPage() {
  const { user, isSuperAdmin } = useAuth();
  const { countsByTopic, run, startRun, stopRun, isRunning } =
    useBulkAudioGeneration(user);
  const [activeTab, setActiveTab] = useState("topics");

  // Data states
  const [stats, setStats] = useState(null);
  const [words, setWords] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters & search
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTopicFilter, setSelectedTopicFilter] = useState("all");

  // Pagination states
  const [wordsPage, setWordsPage] = useState(1);
  const wordsPageSize = 25;
  const [topicsPage, setTopicsPage] = useState(1);
  const topicsPageSize = 5;
  const [logsPage, setLogsPage] = useState(1);
  const logsPageSize = 20;

  // Request race condition guard
  const fetchWordsRequestId = useRef(0);

  // Fetch summary stats
  const fetchStats = useCallback(async () => {
    try {
      const res = await apiClient.get("/vocabulary/stats", {
        params: {
          userId: user?.id,
          userRole: user?.role,
          userName: user?.name,
        },
      });
      if (res.data?.success) {
        setStats(res.data);
      }
    } catch (err) {
      console.warn("Failed to fetch vocab stats:", err);
    }
  }, [user]);

  // Fetch words list with request deduplication / stale response discarding
  const fetchWords = useCallback(async () => {
    const requestId = ++fetchWordsRequestId.current;
    setLoading(true);
    try {
      const params = {};
      if (selectedTopicFilter !== "all") {
        params.topic = selectedTopicFilter;
      }
      const res = await apiClient.get("/vocabulary", { params });
      if (fetchWordsRequestId.current === requestId && res.data?.success) {
        setWords(res.data.data || []);
      }
    } catch (err) {
      if (fetchWordsRequestId.current === requestId) {
        console.warn("Failed to fetch words:", err);
      }
    } finally {
      if (fetchWordsRequestId.current === requestId) {
        setLoading(false);
      }
    }
  }, [selectedTopicFilter]);

  // Fetch audit logs
  const fetchAuditLogs = useCallback(async () => {
    try {
      const res = await apiClient.get("/vocabulary/audit-logs");
      if (res.data?.success) {
        setAuditLogs(res.data.data || []);
      }
    } catch (err) {
      console.warn("Failed to fetch audit logs:", err);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    fetchAuditLogs();
  }, [fetchStats, fetchAuditLogs]);

  useEffect(() => {
    if (activeTab === "words") {
      fetchWords();
    }
  }, [activeTab, fetchWords]);

  // Reset pagination when search or filters change
  useEffect(() => {
    setWordsPage(1);
  }, [searchTerm, selectedTopicFilter]);

  // Delete entire topic card
  const handleDeleteTopic = async (topic) => {
    if (!isSuperAdmin) return;
    const res = await showConfirmModal({
      title: `Delete "${topic.title}"?`,
      text: `This will permanently delete the "${topic.tab}" topic card and all ${topic.count} vocabulary words contained in it from the database.`,
      confirmButtonText: "Yes, Delete Topic",
      cancelButtonText: "Cancel",
      isDanger: true,
      icon: "warning",
    });

    if (!res.isConfirmed) return;

    try {
      const delRes = await apiClient.delete("/vocabulary/topic", {
        data: {
          topic: topic.title,
          targetTab: topic.targetTab,
          deletedByName: user?.name || "Admin",
          userId: user?.id,
        },
      });
      if (delRes.data?.success) {
        showSuccessToast("Topic Deleted", delRes.data.message);
        fetchStats();
        fetchAuditLogs();
        if (activeTab === "words") fetchWords();
      }
    } catch (err) {
      showErrorAlert("Delete Failed", err.response?.data?.message || err.message);
    }
  };

  // Delete single word entry
  const handleDeleteWord = async (wordObj) => {
    if (!isSuperAdmin) return;
    const res = await showConfirmModal({
      title: `Delete "${wordObj.word}"?`,
      text: `Are you sure you want to delete this word from topic "${wordObj.topic}"?`,
      confirmButtonText: "Delete Word",
      isDanger: true,
      icon: "warning",
    });

    if (!res.isConfirmed) return;

    try {
      const delRes = await apiClient.delete(`/vocabulary/${wordObj.id}`);
      if (delRes.data?.success) {
        setWords((prev) => prev.filter((w) => w.id !== wordObj.id));
        showSuccessToast("Word Removed");
        fetchStats();
        fetchAuditLogs();
      }
    } catch (err) {
      showErrorAlert("Delete Failed", err.response?.data?.message || err.message);
    }
  };

  // Compile all topic lists from stats
  const allActiveTopics = stats?.activeTopics || [];
  const allListeningTopics = stats?.listeningTopics || [];
  const allSpeakingTopics = stats?.speakingTopics || [];
  const allReadingTopics = stats?.readingTopics || [];
  const allWritingTopics = stats?.writingTopics || [];
  const allUploadedTopics = stats?.uploadedTopics || [];

  const combinedTopics = [
    ...allActiveTopics.map((t) => ({ ...t, tab: "All Active", targetTab: "active" })),
    ...allListeningTopics.map((t) => ({
      ...t,
      tab: "Listening Vocabs",
      targetTab: "listening",
    })),
    ...allSpeakingTopics.map((t) => ({
      ...t,
      tab: "Speaking Vocabs",
      targetTab: "speaking",
    })),
    ...allReadingTopics.map((t) => ({
      ...t,
      tab: "Reading Vocabs",
      targetTab: "reading",
    })),
    ...allWritingTopics.map((t) => ({
      ...t,
      tab: "Writing Vocabs",
      targetTab: "writing",
    })),
    ...allUploadedTopics.map((t) => ({ ...t, tab: "Uploaded", targetTab: "uploaded" })),
  ];
  const totalTopicPages = Math.max(1, Math.ceil(combinedTopics.length / topicsPageSize));
  const displayedTopics = combinedTopics.slice(
    (topicsPage - 1) * topicsPageSize,
    topicsPage * topicsPageSize,
  );

  useEffect(() => {
    setTopicsPage((page) => Math.min(page, totalTopicPages));
  }, [totalTopicPages]);

  // Filtered words for search
  const filteredWords = words.filter((w) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      w.word?.toLowerCase().includes(term) ||
      w.banglaMeaning?.toLowerCase().includes(term) ||
      w.topic?.toLowerCase().includes(term)
    );
  });

  const totalWordsPages = Math.max(1, Math.ceil(filteredWords.length / wordsPageSize));
  const displayedWords = filteredWords.slice(
    (wordsPage - 1) * wordsPageSize,
    wordsPage * wordsPageSize,
  );

  const totalLogsPages = Math.max(1, Math.ceil(auditLogs.length / logsPageSize));
  const displayedLogs = auditLogs.slice(
    (logsPage - 1) * logsPageSize,
    logsPage * logsPageSize,
  );

  return (
    <div className="w-full flex flex-col space-y-8 animate-slide-up">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-plum/15">
        <div>
          <div className="flex items-center space-x-3">
            <h2 className="text-3xl font-black text-body-dark tracking-tight">
              Upload Monitor & Audit
            </h2>
            <span className="imlaa-badge text-base py-1 px-3">
              {stats?.totalCount || 0} Total Words
            </span>
          </div>
          <p className="text-lg text-muted-label mt-1">
            Monitor vocabulary and grammar uploads, browse content, and inspect upload
            reports.
          </p>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="imlaa-card flex min-w-0 items-center justify-between gap-2 border border-plum/20 bg-white p-4">
          <div className="min-w-0">
            <div className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-label">
              Active Official Corpus
            </div>
            <div className="text-xl font-black text-plum">
              {stats?.activeCount || 0} Lexemes
            </div>
            <div className="mt-1 text-xs text-muted-label">
              {allActiveTopics.length} Categories
            </div>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-plum/5 text-plum">
            <HiBookOpen className="h-5 w-5" />
          </div>
        </div>

        <div className="imlaa-card flex min-w-0 items-center justify-between gap-2 border border-plum/20 bg-white p-4">
          <div className="min-w-0">
            <div className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-label">
              Listening Lexemes
            </div>
            <div className="text-xl font-black text-plum">
              {stats?.listeningCount || 0} Lexemes
            </div>
            <div className="mt-1 text-xs text-muted-label">
              {allListeningTopics.length} Listening Modules
            </div>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-plum/5 text-plum">
            <HiFolder className="h-5 w-5" />
          </div>
        </div>

        <div className="imlaa-card flex min-w-0 items-center justify-between gap-2 border border-plum/20 bg-white p-4">
          <div className="min-w-0">
            <div className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-label">
              Uploaded Corpus
            </div>
            <div className="text-xl font-black text-emerald-700">
              {stats?.uploadedCount || 0} Lexemes
            </div>
            <div className="mt-1 text-xs text-muted-label">
              {allUploadedTopics.length} Custom Topics
            </div>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <HiClipboardDocumentList className="h-5 w-5" />
          </div>
        </div>

        <div className="imlaa-card flex min-w-0 items-center justify-between gap-2 border border-plum/20 bg-white p-4">
          <div className="min-w-0">
            <div className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-label">
              Speaking Lexemes
            </div>
            <div className="text-xl font-black text-plum">
              {stats?.speakingCount || 0} Lexemes
            </div>
            <div className="mt-1 text-xs text-muted-label">
              {allSpeakingTopics.length} Topics
            </div>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-plum/5 text-plum">
            <HiAcademicCap className="h-5 w-5" />
          </div>
        </div>

        <div className="imlaa-card flex min-w-0 items-center justify-between gap-2 border border-plum/20 bg-white p-4">
          <div className="min-w-0">
            <div className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-label">
              Reading Lexemes
            </div>
            <div className="text-xl font-black text-plum">
              {stats?.readingCount || 0} Lexemes
            </div>
            <div className="mt-1 text-xs text-muted-label">
              {allReadingTopics.length} Topics
            </div>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-plum/5 text-plum">
            <HiBookOpen className="h-5 w-5" />
          </div>
        </div>

        <div className="imlaa-card flex min-w-0 items-center justify-between gap-2 border border-plum/20 bg-white p-4">
          <div className="min-w-0">
            <div className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-label">
              Writing Lexemes
            </div>
            <div className="text-xl font-black text-plum">
              {stats?.writingCount || 0} Lexemes
            </div>
            <div className="mt-1 text-xs text-muted-label">
              {allWritingTopics.length} Topics
            </div>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-plum/5 text-plum">
            <HiClipboardDocumentList className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center gap-2 bg-plum/5 p-1 rounded-xl border border-plum/20 self-start">
        <button
          type="button"
          onClick={() => setActiveTab("topics")}
          className={`min-h-11 px-4 py-2 rounded-lg text-base font-semibold transition-all cursor-pointer flex items-center space-x-2 ${
            activeTab === "topics"
              ? "bg-plum text-white shadow-xs"
              : "text-muted-label hover:text-body-dark"
          }`}
        >
          <HiFolder className="w-5 h-5" />
          <span>Topic Cards ({combinedTopics.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("words")}
          className={`min-h-11 px-4 py-2 rounded-lg text-base font-semibold transition-all cursor-pointer flex items-center space-x-2 ${
            activeTab === "words"
              ? "bg-plum text-white shadow-xs"
              : "text-muted-label hover:text-body-dark"
          }`}
        >
          <HiBookOpen className="w-5 h-5" />
          <span>Browse Words</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("logs")}
          className={`min-h-11 px-4 py-2 rounded-lg text-base font-semibold transition-all cursor-pointer flex items-center space-x-2 ${
            activeTab === "logs"
              ? "bg-plum text-white shadow-xs"
              : "text-muted-label hover:text-body-dark"
          }`}
        >
          <HiClock className="w-5 h-5" />
          <span>Upload Audit Logs ({auditLogs.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("grammar")}
          className={`min-h-11 px-4 py-2 rounded-lg text-base font-semibold transition-all cursor-pointer flex items-center space-x-2 ${
            activeTab === "grammar"
              ? "bg-plum text-white shadow-xs"
              : "text-muted-label hover:text-body-dark"
          }`}
        >
          <HiAcademicCap className="w-5 h-5" />
          <span>Grammar Questions</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("resources")}
          className={`min-h-11 px-4 py-2 rounded-lg text-base font-semibold transition-all cursor-pointer flex items-center space-x-2 ${
            activeTab === "resources"
              ? "bg-plum text-white shadow-xs"
              : "text-muted-label hover:text-body-dark"
          }`}
        >
          <HiFolder className="w-5 h-5" />
          <span>Resources</span>
        </button>
      </div>

      {activeTab === "grammar" && <GrammarMonitorTab />}
      {activeTab === "resources" && <ResourceMonitorTab />}

      {/* TAB 1: TOPIC CARDS MANAGEMENT */}
      {activeTab === "topics" && (
        <div className="imlaa-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-plum/15">
            <div>
              <h3 className="text-xl font-bold text-body-dark">
                Topic Cards & Group Corpus
              </h3>
              <p className="text-base text-muted-label mt-0.5">
                Delete unwanted topics or inspect word distribution across all tabs.
              </p>
            </div>
            <span className="imlaa-badge text-base">
              {combinedTopics.length} Total Groups
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-base">
              <thead>
                <tr className="border-b border-plum/20 text-muted-label uppercase text-sm font-bold">
                  <th className="py-3 px-3">Topic Title</th>
                  <th className="py-3 px-3">Destination Tab</th>
                  <th className="py-3 px-3">Source</th>
                  <th className="py-3 px-3">Word Count</th>
                  <th className="py-3 px-3">Audio Coverage</th>
                  {isSuperAdmin && <th className="py-3 px-3 text-right">Delete Card</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-plum/10">
                {displayedTopics.map((topic) => (
                  <tr
                    key={`${topic.targetTab}:${topic.title}`}
                    className="hover:bg-plum/5 transition-colors"
                  >
                    <td className="py-3.5 px-3 font-bold text-body-dark">
                      {topic.title}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-plum/10 text-plum border border-plum/15">
                        {topic.tab}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-xs">
                      {topic.targetTab === "uploaded" ? (
                        <span className="inline-flex items-center space-x-1 font-semibold text-plum bg-plum/5 px-2 py-0.5 rounded border border-plum/15">
                          <span>Uploaded by</span>
                          <strong>{topic.uploaderName || "Candidate"}</strong>
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-plum/10 text-plum border border-plum/15">
                          Admin
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-body-dark">
                      {topic.count} Lexemes
                    </td>
                    <TopicAudioControls
                      topic={topic}
                      stats={countsByTopic[topic.title]}
                      run={run?.topic === topic.title ? run : null}
                      isRunning={isRunning}
                      onGenerate={() => startRun(topic?.title)}
                      onStop={stopRun}
                    />

                    {isSuperAdmin && <td className="py-3.5 px-3 text-right">
                      {topic.title !== "Academic Word List: Sublist A" ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteTopic(topic)}
                          className="imlaa-btn-secondary min-h-11 py-2 px-3.5 text-sm text-rose-700 border-rose-300 hover:bg-rose-50 space-x-1.5 cursor-pointer"
                          title="Delete entire topic card"
                        >
                          <HiTrash className="w-4 h-4" />
                          <span>Delete Topic</span>
                        </button>
                      ) : (
                        <span className="text-xs text-muted-label italic">
                          Protected Standard
                        </span>
                      )}
                    </td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalTopicPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setTopicsPage((page) => Math.max(1, page - 1))}
                disabled={topicsPage === 1}
                className="imlaa-btn-secondary min-h-11 min-w-11 p-2 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Previous topic page"
              >
                <HiChevronLeft className="h-5 w-5" />
              </button>
              <span className="px-4 text-sm font-semibold text-body-dark">
                Page {topicsPage} of {totalTopicPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setTopicsPage((page) => Math.min(totalTopicPages, page + 1))
                }
                disabled={topicsPage === totalTopicPages}
                className="imlaa-btn-secondary min-h-11 min-w-11 p-2 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Next topic page"
              >
                <HiChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: BROWSE & DELETE INDIVIDUAL WORDS */}
      {activeTab === "words" && (
        <div className="imlaa-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-plum/15">
            <div>
              <h3 className="text-xl font-bold text-body-dark">Search & Inspect Words</h3>
              <p className="text-base text-muted-label mt-0.5">
                Filter by topic, search spelling, or remove erroneous entries.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* Topic Filter Dropdown */}
              <select
                value={selectedTopicFilter}
                onChange={(e) => setSelectedTopicFilter(e.target.value)}
                className="imlaa-input min-h-11 text-base py-2 px-3"
              >
                <option value="all">All Topics</option>
                {combinedTopics.map((t, i) => (
                  <option key={i} value={t.title}>
                    {t.title} ({t.count})
                  </option>
                ))}
              </select>

              {/* Search Box */}
              <div className="relative">
                <HiMagnifyingGlass className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-label" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search word or meaning..."
                  className="imlaa-input min-h-11 text-base pl-10 py-2 pr-3"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-base">
                <thead>
                  <tr className="border-b border-plum/20 text-sm font-bold uppercase text-muted-label">
                    <th className="px-3 py-3">Word</th>
                    <th className="px-3 py-3">POS</th>
                    <th className="px-3 py-3">Bengali Meaning</th>
                    <th className="px-3 py-3">Topic</th>
                    {isSuperAdmin && <th className="px-3 py-3 text-right">Delete</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-plum/10">
                  <SkeletonTableRows rows={8} columns={isSuperAdmin ? 5 : 4} />
                </tbody>
              </table>
            </div>
          ) : filteredWords.length === 0 ? (
            <div className="p-8 text-center text-muted-label text-base">
              No matching vocabulary words found.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto max-h-150">
                <table className="w-full text-left text-base">
                  <thead className="sticky top-0 bg-white">
                    <tr className="border-b border-plum/20 text-muted-label uppercase text-sm font-bold">
                      <th className="py-3 px-3">Word</th>
                      <th className="py-3 px-3">POS</th>
                      <th className="py-3 px-3">Bengali Meaning</th>
                      <th className="py-3 px-3">Topic</th>
                          {isSuperAdmin && <th className="py-3 px-3 text-right">Delete</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-plum/10">
                    {displayedWords.map((w, idx) => (
                      <tr key={w.id || idx} className="hover:bg-plum/5 transition-colors">
                        <td className="py-3 px-3 font-bold text-body-dark">{w.word}</td>
                        <td className="py-3 px-3 italic text-plum text-sm">{w.pos}</td>
                        <td className="py-3 px-3 text-body-dark">{w.banglaMeaning}</td>
                        <td className="py-3 px-3 font-mono text-sm text-muted-label">
                          {w.topic}
                        </td>
                        {isSuperAdmin && <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteWord(w)}
                            title="Delete word"
                            className="min-h-11 min-w-11 inline-flex items-center justify-center text-muted-label hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          >
                            <HiTrash className="w-4 h-4" />
                          </button>
                        </td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalWordsPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-plum/10 text-sm">
                  <span className="text-muted-label">
                    Showing{" "}
                    <strong className="text-body-dark">
                      {(wordsPage - 1) * wordsPageSize + 1}
                    </strong>{" "}
                    to{" "}
                    <strong className="text-body-dark">
                      {Math.min(wordsPage * wordsPageSize, filteredWords.length)}
                    </strong>{" "}
                    of <strong className="text-body-dark">{filteredWords.length}</strong>{" "}
                    words
                  </span>

                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setWordsPage((p) => Math.max(1, p - 1))}
                      disabled={wordsPage === 1}
                      className="min-h-11 px-3.5 py-2 rounded-xl border border-plum/20 text-body-dark hover:bg-plum/5 disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1 cursor-pointer"
                    >
                      <HiChevronLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </button>

                    <span className="px-3 py-2 font-semibold text-body-dark">
                      Page {wordsPage} of {totalWordsPages}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setWordsPage((p) => Math.min(totalWordsPages, p + 1))
                      }
                      disabled={wordsPage === totalWordsPages}
                      className="min-h-11 px-3.5 py-2 rounded-xl border border-plum/20 text-body-dark hover:bg-plum/5 disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1 cursor-pointer"
                    >
                      <span>Next</span>
                      <HiChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 3: UPLOAD AUDIT REPORT LOGS */}
      {activeTab === "logs" && (
        <div className="imlaa-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-plum/15">
            <div>
              <h3 className="text-xl font-bold text-body-dark">
                Upload & Topic Mutation Audit Trail
              </h3>
              <p className="text-base text-muted-label mt-0.5">
                Timestamped records of all single uploads, bulk sheet imports, and card
                deletions.
              </p>
            </div>
            <span className="imlaa-badge text-base">
              {auditLogs.length} Events Logged
            </span>
          </div>

          {auditLogs.length === 0 ? (
            <div className="p-8 text-center text-muted-label text-base">
              No audit logs recorded yet.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto max-h-150">
                <table className="w-full text-left text-base">
                  <thead className="sticky top-0 bg-white">
                    <tr className="border-b border-plum/20 text-muted-label uppercase text-sm font-bold">
                      <th className="py-3 px-3">Event Action</th>
                      <th className="py-3 px-3">Uploaded/Deleted By</th>
                      <th className="py-3 px-3">Details</th>
                      <th className="py-3 px-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-plum/10">
                    {displayedLogs.map((log, idx) => (
                      <tr
                        key={log.id || idx}
                        className="hover:bg-plum/5 transition-colors"
                      >
                        <td className="py-3 px-3 font-mono font-bold text-plum text-sm">
                          {log.action}
                        </td>
                        <td className="py-3 px-3 font-semibold text-body-dark">
                          {log.userName || "admin"}
                        </td>
                        <td className="py-3 px-3 text-body-dark text-sm leading-relaxed">
                          {log.details}
                        </td>
                        <td className="py-3 px-3 font-mono text-sm text-muted-label whitespace-nowrap">
                          {log.timestamp ? new Date(log.timestamp).toLocaleString() : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalLogsPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-plum/10 text-sm">
                  <span className="text-muted-label">
                    Showing{" "}
                    <strong className="text-body-dark">
                      {(logsPage - 1) * logsPageSize + 1}
                    </strong>{" "}
                    to{" "}
                    <strong className="text-body-dark">
                      {Math.min(logsPage * logsPageSize, auditLogs.length)}
                    </strong>{" "}
                    of <strong className="text-body-dark">{auditLogs.length}</strong>{" "}
                    events
                  </span>

                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setLogsPage((p) => Math.max(1, p - 1))}
                      disabled={logsPage === 1}
                      className="min-h-11 px-3.5 py-2 rounded-xl border border-plum/20 text-body-dark hover:bg-plum/5 disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1 cursor-pointer"
                    >
                      <HiChevronLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </button>

                    <span className="px-3 py-2 font-semibold text-body-dark">
                      Page {logsPage} of {totalLogsPages}
                    </span>

                    <button
                      type="button"
                      onClick={() => setLogsPage((p) => Math.min(totalLogsPages, p + 1))}
                      disabled={logsPage === totalLogsPages}
                      className="min-h-11 px-3.5 py-2 rounded-xl border border-plum/20 text-body-dark hover:bg-plum/5 disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1 cursor-pointer"
                    >
                      <span>Next</span>
                      <HiChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
