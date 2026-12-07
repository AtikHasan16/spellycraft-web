import { lazy, Suspense, useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useNavigate, Link, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import apiClient from "../services/apiClient";
import { supabase } from "../services/supabaseClient";
import { toCamel } from "../services/dataMappers";
import { loadSpellingMastery } from "../utils/spellingMastery";
import { loadFlashcardMastery } from "../utils/flashcardMastery";
import { reconcileDashboardProgress } from "../utils/dashboardProgress";
import { computeStudyStreak, loadLocalStudyDays } from "../utils/studyStreak";
import { fetchUserBadges, evaluateAndUnlockBadges } from "../services/badgeService";
import { getDailyGrammarRule } from "../data/grammarLessonsData";
import { listSavedReadingWords } from "../services/savedWordsService";
import BadgesModal from "../components/BadgesModal";
import OnboardingModal from "../components/OnboardingModal";
import SpeedometerGauge from "../components/dashboard/SpeedometerGauge";
import StreakSummaryCard from "../components/dashboard/StreakSummaryCard";
import StreakDetailsDrawer from "../components/dashboard/StreakDetailsDrawer";
import { useModalEffects } from "../hooks/useModalEffects";
import { SkeletonStat, SkeletonCorpusGrid } from "../components/Skeletons";
import {
  HiBookOpen,
  HiPencilSquare,
  HiAcademicCap,
  HiBolt,
  HiCheckCircle,
  HiExclamationCircle,
  HiClock,
  HiArrowPath,
  HiSparkles,
  HiTrophy,
  HiArrowRight,
  HiHeart,
  HiUser,
  HiQuestionMarkCircle,
  HiLightBulb,
} from "react-icons/hi2";

const CorpusDirectory = lazy(() => import("../components/dashboard/CorpusDirectory"));

/**
 * Candidate Learning Dashboard
 * Root Route for Authenticated Workspace:
 * - Vocabulary Progress & Mastery
 * - Practice Sessions count & Time invested
 * - Corpus Sets completed & in-progress tracking with real-time search
 * - Gamified Badges & Milestones
 * - One-click Exportable Study Certificate
 * - Active spelling/flashcard mistakes directory & direct review triggers
 */
export default function DashboardPage() {
  const { user, role, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Aggregated Analytics State
  const [metrics, setMetrics] = useState({
    masteredWordsCount: 0,
    flashcardMasteredCount: 0,
    spellingMasteredCount: 0,
    savedWordsCount: 0,
    inProgressWordsCount: 0,
    totalVocabAvailable: 0,
    overallMasteryPct: 0,
    precisionPct: 100,
    coveragePct: 0,
    totalPracticeSessions: 0,
    totalStudySeconds: 0,
    completedCorpusCount: 0,
    inProgressCorpusCount: 0,
    totalCorpusSets: 0,
    totalMistakesCount: 0,
    flashcardMistakesCount: 0,
    spellingMistakesCount: 0,
    grammarScore: null,
  });

  // Detailed Corpus Sets Progress
  const [corpusList, setCorpusList] = useState([]);
  const [shouldLoadCorpusDirectory, setShouldLoadCorpusDirectory] = useState(false);
  const corpusDirectoryRef = useRef(null);

  // Badges, Streak & Onboarding Modals State
  const [userBadges, setUserBadges] = useState([]);
  const [isBadgesOpen, setIsBadgesOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isStreakOpen, setIsStreakOpen] = useState(false);
  const [streakSummary, setStreakSummary] = useState(() => computeStudyStreak());
  useModalEffects(isStreakOpen, setIsStreakOpen, false);

  // Daily Grammar Micro-Lesson
  const dailyGrammar = useMemo(() => getDailyGrammarRule(), []);

  const isMountedRef = useRef(true);

  useEffect(() => {
    const directoryElement = corpusDirectoryRef.current;
    if (!directoryElement) return undefined;
    if (!("IntersectionObserver" in window)) {
      setShouldLoadCorpusDirectory(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadCorpusDirectory(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(directoryElement);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    isMountedRef.current = true;

    // Check if first-time visitor needs onboarding tour
    const hasSeenOnboarding = localStorage.getItem("spellycraft_onboarding_completed");
    if (!hasSeenOnboarding) {
      setIsOnboardingOpen(true);
    }

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchDashboardData = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      // 1. Fetch vocabulary stats (filtered by user ownership for uploaded corpus)
      const statsRes = await apiClient.get("/vocabulary/stats", {
        params: {
          userId: user.id,
          userRole: role || "general",
          userName: user.name,
        },
      });
      const vocabStats = statsRes.data || {};

      // 2. Fetch user progress across spelling, flashcard, grammar, and saved reading words
      const [
        spellingResult,
        flashcardResult,
        grammarResult,
        initialBadges,
        savedWordsRes,
        activityLogsRes,
      ] = await Promise.all([
        supabase.from("spelling_progress").select("*").eq("user_id", user.id),
        supabase.from("flashcard_progress").select("*").eq("user_id", user.id),
        supabase
          .from("grammar_progress")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle(),
        fetchUserBadges(user.id),
        listSavedReadingWords(user.id).catch(() => ({ items: [] })),
        supabase
          .from("user_activity_logs")
          .select("timestamp")
          .eq("user_id", user.id)
          .order("timestamp", { ascending: false })
          .limit(400)
          .then((res) => (res.error ? [] : res.data || []))
          .catch(() => []),
      ]);
      if (spellingResult.error) throw spellingResult.error;
      if (flashcardResult.error) throw flashcardResult.error;
      if (grammarResult.error) throw grammarResult.error;

      const rawSpellingRows = spellingResult.data;
      const rawFlashcardRows = flashcardResult.data;
      const rawGrammarData = grammarResult.data;

      let localSpellingMastery = {};
      let localFlashcardMastery = {};
      try {
        localSpellingMastery = loadSpellingMastery(user.id);
        localFlashcardMastery = loadFlashcardMastery(user.id);
      } catch (error) {
        console.warn("Could not reconcile local mastery on dashboard:", error);
      }

      const { spellingByTopic, flashcardByTopic } = reconcileDashboardProgress(
        toCamel(rawSpellingRows || []),
        toCamel(rawFlashcardRows || []),
        localSpellingMastery,
        localFlashcardMastery,
      );
      const grammarData = toCamel(rawGrammarData);

      // Maps of progress by topic
      const uniqueSpellingMastered = new Set();
      const uniqueSpellingIncorrect = new Set();
      Object.values(spellingByTopic).forEach((row) => {
        (row.masteredWords || []).forEach((w) => uniqueSpellingMastered.add(w));
        (row.incorrectWords || []).forEach((w) => uniqueSpellingIncorrect.add(w));
      });

      const uniqueFlashcardKnown = new Set();
      const uniqueFlashcardMistakes = new Set();
      Object.values(flashcardByTopic).forEach((row) => {
        (row.knownWords || []).forEach((w) => uniqueFlashcardKnown.add(w));
        (row.unknownWords || []).forEach((w) => uniqueFlashcardMistakes.add(w));
        (row.forgotWords || []).forEach((w) => uniqueFlashcardMistakes.add(w));
      });

      // Combine unique mastered & mistakes
      const allMastered = new Set([...uniqueSpellingMastered, ...uniqueFlashcardKnown]);
      const allMistakes = new Set([
        ...uniqueSpellingIncorrect,
        ...uniqueFlashcardMistakes,
      ]);

      // Combine corpus sets (All Active + Listening + User's Uploaded)
      const combinedCorpus = [];
      let completedCorpus = 0;
      let inProgressCorpus = 0;
      let totalVocab = 0;

      // A. All Active Topics
      (vocabStats.activeTopics || []).forEach((act) => {
        const total = act.count ?? 0;
        totalVocab += total;
        const spProg = spellingByTopic[act.title];
        const fcProg = flashcardByTopic[act.title];

        const masteredInSet = new Set([
          ...(spProg?.masteredWords || []),
          ...(fcProg?.knownWords || []),
        ]).size;
        const mistakesInSet = new Set([
          ...(spProg?.incorrectWords || []),
          ...(fcProg?.unknownWords || []),
          ...(fcProg?.forgotWords || []),
        ]).size;

        const percent =
          total > 0 ? Math.min(100, Math.round((masteredInSet / total) * 100)) : 0;
        if (percent === 100) completedCorpus += 1;
        else if (percent > 0) inProgressCorpus += 1;

        combinedCorpus.push({
          title: act.title,
          category: "All Active",
          wordsCount: total,
          masteredCount: masteredInSet,
          mistakesCount: mistakesInSet,
          percent,
          status:
            percent === 100 ? "completed" : percent > 0 ? "in-progress" : "not-started",
        });
      });

      // B. Listening Topics
      (vocabStats.listeningTopics || []).forEach((lis) => {
        const total = lis.count || 0;
        totalVocab += total;
        const spProg = spellingByTopic[lis.title];
        const fcProg = flashcardByTopic[lis.title];

        const masteredInSet = new Set([
          ...(spProg?.masteredWords || []),
          ...(fcProg?.knownWords || []),
        ]).size;
        const mistakesInSet = new Set([
          ...(spProg?.incorrectWords || []),
          ...(fcProg?.unknownWords || []),
          ...(fcProg?.forgotWords || []),
        ]).size;

        const percent =
          total > 0 ? Math.min(100, Math.round((masteredInSet / total) * 100)) : 0;
        if (percent === 100) completedCorpus += 1;
        else if (percent > 0) inProgressCorpus += 1;

        combinedCorpus.push({
          title: lis.title,
          category: "Listening",
          wordsCount: total,
          masteredCount: masteredInSet,
          mistakesCount: mistakesInSet,
          percent,
          status:
            percent === 100 ? "completed" : percent > 0 ? "in-progress" : "not-started",
        });
      });

      // C. Uploaded Topics (only user's uploaded sets for general, all for admin)
      (vocabStats.uploadedTopics || []).forEach((up) => {
        const total = up.count || 0;
        totalVocab += total;
        const spProg = spellingByTopic[up.title];
        const fcProg = flashcardByTopic[up.title];

        const masteredInSet = new Set([
          ...(spProg?.masteredWords || []),
          ...(fcProg?.knownWords || []),
        ]).size;
        const mistakesInSet = new Set([
          ...(spProg?.incorrectWords || []),
          ...(fcProg?.unknownWords || []),
          ...(fcProg?.forgotWords || []),
        ]).size;

        const percent =
          total > 0 ? Math.min(100, Math.round((masteredInSet / total) * 100)) : 0;
        if (percent === 100) completedCorpus += 1;
        else if (percent > 0) inProgressCorpus += 1;

        combinedCorpus.push({
          title: up.title,
          category: "Uploaded",
          uploaderName: up.uploaderName || (isAdmin ? "Admin" : user.name || "You"),
          wordsCount: total,
          masteredCount: masteredInSet,
          mistakesCount: mistakesInSet,
          percent,
          status:
            percent === 100 ? "completed" : percent > 0 ? "in-progress" : "not-started",
        });
      });

      const totalPractices =
        Object.keys(spellingByTopic).length +
        Object.keys(flashcardByTopic).length +
        (grammarData?.testsTaken || (grammarData?.highestScore ? 1 : 0));

      const totalStudySeconds = allMastered.size * 35 + allMistakes.size * 25;
      const overallMastery =
        totalVocab > 0
          ? Math.min(100, Math.round((allMastered.size / totalVocab) * 100))
          : 0;
      const precisionDenom = allMastered.size + allMistakes.size;
      const precisionPct =
        precisionDenom > 0
          ? Math.min(100, Math.round((allMastered.size / precisionDenom) * 100))
          : 100;
      const coveragePct =
        combinedCorpus.length > 0
          ? Math.min(100, Math.round((completedCorpus / combinedCorpus.length) * 100))
          : 0;

      if (!isMountedRef.current) return;

      const calculatedMetrics = {
        masteredWordsCount: allMastered.size,
        flashcardMasteredCount: uniqueFlashcardKnown.size,
        spellingMasteredCount: uniqueSpellingMastered.size,
        savedWordsCount: Array.isArray(savedWordsRes?.items)
          ? savedWordsRes.items.length
          : 0,
        inProgressWordsCount: allMistakes.size,
        totalVocabAvailable: totalVocab,
        overallMasteryPct: overallMastery,
        precisionPct,
        coveragePct,
        totalPracticeSessions: totalPractices || (allMastered.size > 0 ? 1 : 0),
        totalStudySeconds,
        completedCorpusCount: completedCorpus,
        inProgressCorpusCount: inProgressCorpus,
        totalCorpusSets: combinedCorpus.length,
        totalMistakesCount: allMistakes.size,
        flashcardMistakesCount: uniqueFlashcardMistakes.size,
        spellingMistakesCount: uniqueSpellingIncorrect.size,
        grammarScore: grammarData?.highestScore
          ? { score: grammarData.highestScore, total: grammarData.totalQuestions || 0 }
          : null,
      };

      setMetrics(calculatedMetrics);
      setCorpusList(combinedCorpus);
      setUserBadges(initialBadges);

      const streakTimestamps = [
        ...(Array.isArray(activityLogsRes)
          ? activityLogsRes.map((row) => row.timestamp)
          : []),
        ...loadLocalStudyDays(user.id),
        ...(rawSpellingRows || []).map((row) => row.updated_at || row.created_at),
        ...(rawFlashcardRows || []).map((row) => row.updated_at || row.created_at),
        rawGrammarData?.updated_at,
        ...(Array.isArray(savedWordsRes?.items)
          ? savedWordsRes.items.map((item) => item.created_at)
          : []),
        ...Object.values(localSpellingMastery || {}).flatMap((topicMap) =>
          Object.values(topicMap || {}).map((rec) => rec?.updatedAt),
        ),
        ...Object.values(localFlashcardMastery || {}).flatMap((topicMap) =>
          Object.values(topicMap || {}).map((rec) => rec?.updatedAt),
        ),
      ].filter(Boolean);
      setStreakSummary(computeStudyStreak({ timestamps: streakTimestamps }));

      // Automatically evaluate any newly unlocked milestone badges
      evaluateAndUnlockBadges({
        user,
        metrics: calculatedMetrics,
        corpusList: combinedCorpus,
      }).then((newlyUnlocked) => {
        if (newlyUnlocked.length > 0 && isMountedRef.current) {
          fetchUserBadges(user.id).then((updated) => {
            if (isMountedRef.current) setUserBadges(updated);
          });
        }
      });
    } catch (err) {
      if (isMountedRef.current) {
        console.warn("Could not load dashboard data:", err);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [user, role, isAdmin]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData, location.pathname]);

  useEffect(() => {
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") fetchDashboardData();
    };
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => document.removeEventListener("visibilitychange", refreshWhenVisible);
  }, [fetchDashboardData]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const formatStudyTime = (seconds) => {
    if (!seconds || seconds <= 0) return "0 min";
    const mins = Math.round(seconds / 60);
    if (mins < 60) return `${mins} min`;
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return remMins > 0 ? `${hrs}h ${remMins}m` : `${hrs} hrs`;
  };

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 animate-slide-up pb-16">
      {/* ==================================================== */}
      {/* 1. Header Banner & Actions                           */}
      {/* ==================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-plum/15">
        <div>
          <div className="flex items-center space-x-2 text-sm font-semibold text-plum uppercase tracking-wider mb-1">
            <HiSparkles className="w-4 h-4 text-plum" />
            <span>{todayFormatted}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-body-dark tracking-tight">
            Welcome back, <span className="text-plum">{user?.name || "Candidate"}</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 self-start lg:self-auto">
          {/* Badges / Milestones Button */}
          <button
            type="button"
            onClick={() => setIsBadgesOpen(true)}
            title="View Badges & Milestones"
            className="imlaa-btn-secondary py-2 px-3 text-xs sm:text-sm font-semibold space-x-1.5 min-h-11"
          >
            <HiTrophy className="w-4 h-4 text-amber-600" />
            <span>Badges</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-plum text-white font-bold">
              {userBadges.length}
            </span>
          </button>

          {/* Refresh / Sync */}
          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh Learning Metrics"
            aria-label="Refresh Learning Metrics"
            className="imlaa-btn-secondary py-2 px-2.5 text-xs sm:text-sm min-h-11 min-w-11 flex items-center justify-center"
          >
            <HiArrowPath
              className={`w-4 h-4 ${refreshing || loading ? "animate-spin text-plum" : ""}`}
            />
          </button>

          {/* Tour / Guide button */}
          <button
            type="button"
            onClick={() => setIsOnboardingOpen(true)}
            title="Learning Method Tour"
            aria-label="Learning Method Tour"
            className="imlaa-btn-secondary py-2 px-2.5 text-xs sm:text-sm min-h-11 min-w-11 flex items-center justify-center text-muted-label hover:text-plum"
          >
            <HiQuestionMarkCircle className="w-4 h-4" />
          </button>
          <Link
            to="/about"
            className="imlaa-btn-secondary py-2 px-3 text-xs sm:text-sm space-x-1.5 text-plum hover:bg-plum/10 min-h-11 hidden sm:inline-flex"
          >
            <span>About Us</span>
          </Link>
          <Link
            to="/support-us"
            className="imlaa-btn-secondary py-2 px-3 text-xs sm:text-sm space-x-1.5 text-plum hover:bg-plum/10 min-h-11 hidden sm:inline-flex"
          >
            <HiHeart className="w-4 h-4 text-plum shrink-0" />
            <span>Support Us</span>
          </Link>
        </div>
      </div>

      {/* ==================================================== */}
      {/* 1B. Study Streak Card (Click opens Right Details)    */}
      {/* ==================================================== */}
      <StreakSummaryCard
        streak={streakSummary}
        loading={loading}
        onOpen={() => setIsStreakOpen(true)}
      />

      {/* ==================================================== */}
      {/* 2. Speedometer Visual Telemetry Showcase             */}
      {/* ==================================================== */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          <SkeletonStat />
          <SkeletonStat />
          <SkeletonStat />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {/* Dial 1: Lexical Mastery */}
          <div className="theme-card rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 flex flex-col justify-between gap-2.5 sm:gap-4 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-plum">
                <span className="h-9 w-9 rounded-xl bg-plum-light flex items-center justify-center">
                  <HiBookOpen className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider">
                  Vocabulary Velocity
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-muted-label">
                {metrics.masteredWordsCount} / {metrics.totalVocabAvailable}
              </span>
            </div>

            <SpeedometerGauge
              value={metrics.overallMasteryPct}
              label="Lexical Mastery"
              badge={`${metrics.masteredWordsCount} Mastered`}
              sublabel="Combined flashcard recall & dictated spelling accuracy"
            />

            <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-plum/10">
              <div className="theme-card-soft rounded-xl px-3 py-2">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-label">
                  Flashcard Known
                </span>
                <strong className="font-mono text-base font-black text-body-dark">
                  {metrics.flashcardMasteredCount}
                </strong>
              </div>
              <div className="theme-card-soft rounded-xl px-3 py-2">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-label">
                  Spelled Cleanly
                </span>
                <strong className="font-mono text-base font-black text-plum">
                  {metrics.spellingMasteredCount}
                </strong>
              </div>
            </div>
          </div>

          {/* Dial 2: Corpus Coverage & Reading Telemetry */}
          <div className="theme-card rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 flex flex-col justify-between gap-2.5 sm:gap-4 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-700">
                <span className="h-9 w-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <HiCheckCircle className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider">
                  Curriculum &amp; Reading
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-muted-label">
                {metrics.completedCorpusCount} / {metrics.totalCorpusSets} Sets
              </span>
            </div>

            <SpeedometerGauge
              value={metrics.coveragePct}
              label="Corpus Coverage"
              color="var(--status-success, #059669)"
              badge={`${metrics.inProgressCorpusCount} In Progress`}
              sublabel={`${formatStudyTime(metrics.totalStudySeconds)} invested across drills`}
            />

            <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-plum/10">
              <div className="theme-card-soft rounded-xl px-3 py-2">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-label">
                  Active Study Time
                </span>
                <strong className="font-mono text-base font-black text-body-dark">
                  {formatStudyTime(metrics.totalStudySeconds)}
                </strong>
              </div>
              <button
                type="button"
                onClick={() => navigate("/workspace/saved-words")}
                className="theme-card-soft rounded-xl px-3 py-2 text-left hover:border-plum transition cursor-pointer"
              >
                <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-label">
                  Saved Word Cards
                </span>
                <strong className="font-mono text-base font-black text-plum">
                  {metrics.savedWordsCount} Cards &rarr;
                </strong>
              </button>
            </div>
          </div>

          {/* Dial 3: Precision & Mistake Radar */}
          <div className="theme-card rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 flex flex-col justify-between gap-2.5 sm:gap-4 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-plum">
                <span className="h-9 w-9 rounded-xl bg-plum-light flex items-center justify-center">
                  <HiClock className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider">
                  Recall Precision
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-muted-label">
                {metrics.totalPracticeSessions} Drills
              </span>
            </div>

            <SpeedometerGauge
              value={metrics.precisionPct}
              label="Retention Index"
              color={
                metrics.totalMistakesCount > 0
                  ? "var(--brand-accent, #6d4e56)"
                  : "var(--status-success, #059669)"
              }
              badge={
                metrics.totalMistakesCount > 0
                  ? `${metrics.totalMistakesCount} To Review`
                  : "Zero Backlog"
              }
              sublabel="Ratio of mastered lexemes to active mistake queue"
            />

            <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-plum/10">
              <div className="theme-card-soft rounded-xl px-3 py-2">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-label">
                  Grammar High Score
                </span>
                <strong className="font-mono text-base font-black text-body-dark">
                  {metrics.grammarScore
                    ? `${metrics.grammarScore.score}/${metrics.grammarScore.total}`
                    : "—"}
                </strong>
              </div>
              <div className="theme-card-soft rounded-xl px-3 py-2">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-label">
                  Active Mistakes
                </span>
                <strong
                  className={`font-mono text-base font-black ${
                    metrics.totalMistakesCount > 0 ? "text-rose-700" : "text-emerald-700"
                  }`}
                >
                  {metrics.totalMistakesCount}
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 3. Mistakes Action Callout Banner                    */}
      {/* ==================================================== */}
      {metrics.totalMistakesCount > 0 && (
        <div className="theme-review-surface p-4 sm:p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="flex items-center space-x-2 text-rose-800 font-bold text-base">
              <HiExclamationCircle className="w-5 h-5 shrink-0" />
              <span>
                {metrics.totalMistakesCount} words ready for quick mistake review
              </span>
            </div>
            <p className="text-xs sm:text-sm text-rose-700 max-w-2xl">
              Targeted repetition locks tricky orthography and meanings into long-term recall.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {metrics.flashcardMistakesCount > 0 && (
              <button
                type="button"
                onClick={() => navigate("/workspace/flashcard")}
                className="theme-review-button px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-2xs transition cursor-pointer min-h-11 flex items-center space-x-1.5 active:scale-95 hover:brightness-105"
              >
                <HiBookOpen className="w-4 h-4" />
                <span>Flashcards ({metrics.flashcardMistakesCount})</span>
              </button>
            )}

            {metrics.spellingMistakesCount > 0 && (
              <button
                type="button"
                onClick={() => navigate("/workspace/spelling")}
                className="theme-review-primary px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer min-h-11 flex items-center space-x-1.5 active:scale-95 hover:brightness-110"
              >
                <HiPencilSquare className="w-4 h-4" />
                <span>Spelling Fixes ({metrics.spellingMistakesCount})</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* Minimal Single-Line Daily Grammar Focus Strip        */}
      {/* ==================================================== */}
      {dailyGrammar?.lesson && (
        <div className="theme-card-soft rounded-2xl px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-plum text-white inline-flex items-center gap-1 shrink-0">
              <HiLightBulb className="w-3.5 h-3.5" />
              <span>Daily Grammar Focus</span>
            </span>
            <h3 className="text-sm sm:text-base font-bold text-body-dark truncate">
              {dailyGrammar.lesson.title}
            </h3>
            <span className="hidden md:inline text-xs text-muted-label truncate max-w-md">
              &mdash; {dailyGrammar.lesson.corePrinciple}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            <button
              type="button"
              onClick={() => navigate(`/workspace/grammar/lesson/${dailyGrammar.lesson.id}`)}
              className="imlaa-btn-secondary min-h-11 px-3.5 text-xs font-bold gap-1"
            >
              <span>Lesson</span>
              <HiArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate(`/workspace/grammar?topic=${dailyGrammar.lesson.id}&start=true`)}
              className="imlaa-btn-primary min-h-11 px-3.5 text-xs font-bold gap-1"
            >
              <span>Quick Drill</span>
              <HiArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 4. Interactive Learning Modules Overview (4 Modules) */}
      {/* ==================================================== */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-body-dark">
            Learning Workspace Modules
          </h2>
          <span className="text-xs font-semibold text-muted-label">4 Practice Engines</span>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-5">
          {/* Module 1: Flashcards */}
          <div className="theme-card rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:-translate-y-0.5 hover:shadow-md transition">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-plum-light text-plum flex items-center justify-center">
                  <HiBookOpen className="w-5 h-5" />
                </div>
                <span className="imlaa-badge text-[11px]">Flashcards</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-body-dark">Vocabulary Recall</h3>
              <p className="text-xs sm:text-sm text-muted-label leading-relaxed">
                Swipe-ready flip decks with audio pronunciation, localized meanings, and confidence sorting.
              </p>
            </div>

            <div className="pt-3 border-t border-plum/10 flex items-center justify-between">
              <span className="text-xs text-muted-label font-mono">
                {metrics.flashcardMasteredCount} known
              </span>
              <button
                type="button"
                onClick={() => navigate("/workspace/flashcard")}
                className="imlaa-btn-primary py-2 px-3.5 text-xs font-bold gap-1 min-h-11"
              >
                <span>Launch</span>
                <HiArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Module 2: Spelling */}
          <div className="theme-card rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:-translate-y-0.5 hover:shadow-md transition">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-plum-light text-plum flex items-center justify-center">
                  <HiPencilSquare className="w-5 h-5" />
                </div>
                <span className="imlaa-badge text-[11px]">Spelling</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-body-dark">Audio Dictation</h3>
              <p className="text-xs sm:text-sm text-muted-label leading-relaxed">
                Blind speech playback and typed recall to sharpen orthographic precision cleanly.
              </p>
            </div>

            <div className="pt-3 border-t border-plum/10 flex items-center justify-between">
              <span className="text-xs text-muted-label font-mono">
                {metrics.spellingMistakesCount > 0
                  ? `${metrics.spellingMistakesCount} to fix`
                  : `${metrics.spellingMasteredCount} spelled`}
              </span>
              <button
                type="button"
                onClick={() => navigate("/workspace/spelling")}
                className="imlaa-btn-primary py-2 px-3.5 text-xs font-bold gap-1 min-h-11"
              >
                <span>Drill</span>
                <HiArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Module 3: Grammar */}
          <div className="theme-card rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:-translate-y-0.5 hover:shadow-md transition">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-plum-light text-plum flex items-center justify-center">
                  <HiAcademicCap className="w-5 h-5" />
                </div>
                <span className="imlaa-badge text-[11px]">Grammar</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-body-dark">Grammar Mastery</h3>
              <p className="text-xs sm:text-sm text-muted-label leading-relaxed">
                Sentence mechanics, syntax drills, and mixed timed quizzes with concise feedback.
              </p>
            </div>

            <div className="pt-3 border-t border-plum/10 flex items-center justify-between">
              <span className="text-xs text-muted-label font-mono">
                {metrics.grammarScore
                  ? `Best ${metrics.grammarScore.score}/${metrics.grammarScore.total}`
                  : "Ready"}
              </span>
              <button
                type="button"
                onClick={() => navigate("/workspace/grammar")}
                className="imlaa-btn-primary py-2 px-3.5 text-xs font-bold gap-1 min-h-11"
              >
                <span>Drill</span>
                <HiArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Module 4: Skills Lab */}
          <div className="theme-card rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:-translate-y-0.5 hover:shadow-md transition">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-plum-light text-plum flex items-center justify-center">
                  <HiBolt className="w-5 h-5" />
                </div>
                <span className="imlaa-badge text-[11px]">Skills Lab</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-body-dark">Fluency &amp; Gap Fill</h3>
              <p className="text-xs sm:text-sm text-muted-label leading-relaxed">
                3-Pass Reading Speed, Is It English? recognition, and Segmented Word Gap Fill.
              </p>
            </div>

            <div className="pt-3 border-t border-plum/10 flex items-center justify-between">
              <span className="text-xs text-muted-label font-mono">
                {metrics.savedWordsCount} saved
              </span>
              <button
                type="button"
                onClick={() => navigate("/workspace/skills")}
                className="imlaa-btn-primary py-2 px-3.5 text-xs font-bold gap-1 min-h-11"
              >
                <span>Open Lab</span>
                <HiArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================== */}
      {/* 5. Corpus Progress Directory                         */}
      {/* ==================================================== */}
      <div ref={corpusDirectoryRef}>
        {shouldLoadCorpusDirectory ? (
          <Suspense
            fallback={
              <section className="imlaa-card space-y-6 p-6 sm:p-8">
                <h2 className="text-xl font-bold text-body-dark">Loading corpus directory...</h2>
                <SkeletonCorpusGrid count={3} />
              </section>
            }
          >
            <CorpusDirectory
              corpusList={corpusList}
              loading={loading}
              userName={user?.name}
              onUpload={(action) => navigate(
                action === "study" ? "/workspace/flashcard" : "/workspace/upload",
              )}
            />
          </Suspense>
        ) : (
          <section
            aria-label="Corpus sets progress directory"
            className="imlaa-card space-y-4 p-6 sm:p-8"
          >
            <h2 className="text-xl font-bold text-body-dark">Corpus Sets Progress Directory</h2>
            <p className="text-sm text-muted-label">The directory will load as you scroll to it.</p>
            <SkeletonCorpusGrid count={3} />
          </section>
        )}
      </div>

      {/* ==================================================== */}
      {/* 6. Quick Action Links & Profile Hub                  */}
      {/* ==================================================== */}
      <div className="p-6 rounded-2xl border border-plum/20 bg-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-base sm:text-lg font-bold text-body-dark">
            Need to update account credentials or photo?
          </h3>
          <p className="text-xs sm:text-sm text-muted-label">
            Manage your candidate profile, registered device, and account security
            credentials.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/workspace/profile")}
          className="imlaa-btn-secondary py-2.5 px-5 text-xs sm:text-sm font-semibold space-x-2 min-h-11 shrink-0 active:scale-95"
        >
          <HiUser className="w-4 h-4 text-plum" />
          <span>Go to Profile</span>
        </button>
      </div>

      {/* Modals */}
      <BadgesModal
        isOpen={isBadgesOpen}
        onClose={() => setIsBadgesOpen(false)}
        userBadges={userBadges}
      />

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />

      <StreakDetailsDrawer
        isOpen={isStreakOpen}
        streak={streakSummary}
        onClose={() => setIsStreakOpen(false)}
        onStartPractice={() => {
          setIsStreakOpen(false);
          navigate(streakSummary.practicedToday ? "/workspace/skills" : "/workspace/flashcard");
        }}
      />
    </div>
  );
}
