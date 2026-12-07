import { useEffect } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router";
import {
  HiBolt,
  HiBookOpen,
  HiCheckBadge,
  HiPencilSquare,
  HiQuestionMarkCircle,
} from "react-icons/hi2";
import PageFocusGuide from "../components/PageFocusGuide";
import QuickDictionaryLookup from "../components/QuickDictionaryLookup";
import { useAuth } from "../context/AuthContext";
import {
  GAP_FILL_GUIDE_STEPS,
  IS_IT_ENGLISH_GUIDE_STEPS,
} from "../data/pageFocusGuideSteps";
import IsItEnglishTrainer from "../features/skills/IsItEnglishTrainer";
import ReadingSpeedBuilder from "../features/skills/ReadingSpeedBuilder";
import WordGapFillTrainer from "../features/skills/WordGapFillTrainer";
import { usePageFocusGuide } from "../hooks/usePageFocusGuide";

const SKILL_MODULES = [
  {
    id: "reading-speed",
    label: "3-Pass Reading",
    title: "3-Pass Reading Speed",
    icon: HiBolt,
  },
  {
    id: "is-it-english",
    label: "Is It English?",
    title: "Is It English?",
    icon: HiCheckBadge,
  },
  {
    id: "gap-fill",
    label: "Gap Fill",
    title: "Word Gap Fill",
    icon: HiPencilSquare,
  },
];

const VALID_TABS = new Set(SKILL_MODULES.map((m) => m.id));

function getTabStorageKey(userId) {
  return `spellycraft_skills_tab_${userId || "anon"}`;
}

function readSavedTab(userId) {
  try {
    const saved = window.localStorage.getItem(getTabStorageKey(userId));
    return VALID_TABS.has(saved) ? saved : null;
  } catch {
    return null;
  }
}

function writeSavedTab(userId, tab) {
  try {
    window.localStorage.setItem(getTabStorageKey(userId), tab);
  } catch {
    // Ignore storage quota / privacy mode failures
  }
}

export default function SkillsLabPage() {
  const { user } = useAuth();
  const userId = user?.id || null;
  const { moduleId } = useParams();
  const [searchParams] = useSearchParams();

  const urlTab = searchParams.get("tab");
  const resolvedModule = VALID_TABS.has(moduleId)
    ? moduleId
    : VALID_TABS.has(urlTab)
      ? urlTab
      : readSavedTab(userId) || "reading-speed";

  useEffect(() => {
    if (VALID_TABS.has(moduleId)) {
      writeSavedTab(userId, moduleId);
    }
  }, [moduleId, userId]);

  const activeGuideKey =
    resolvedModule === "reading-speed" ? "skills" : resolvedModule;
  const { guideOpen, openGuide, closeGuide, guideButtonRef } = usePageFocusGuide(
    activeGuideKey,
    userId,
  );

  if (!VALID_TABS.has(moduleId)) {
    return <Navigate to={`/workspace/skills/${resolvedModule}`} replace />;
  }

  const activeModule = moduleId;
  const currentModule =
    SKILL_MODULES.find((item) => item.id === activeModule) || SKILL_MODULES[0];
  const ModuleIcon = currentModule.icon;

  return (
    <div className="flex flex-col gap-3 lg:h-full lg:min-h-0">
      {/* Compact Top Bar for Active Independent Skill Route */}
      <header className="theme-card shrink-0 rounded-2xl px-3.5 py-2 sm:px-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-plum-light text-plum">
              <ModuleIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            </span>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-plum block leading-none">
                Skills Lab
              </span>
              <h1 className="text-base sm:text-lg font-black tracking-tight text-body-dark leading-tight">
                {currentModule.title}
              </h1>
            </div>
          </div>

          <Link
            to="/workspace/saved-words"
            className="theme-card-soft inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-body-dark hover:border-plum hover:text-plum hover:-translate-y-0.5 hover:shadow-xs active:scale-95 transition-all duration-150"
          >
            <HiBookOpen className="h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
            <span>Saved Words</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            ref={guideButtonRef}
            type="button"
            onClick={openGuide}
            aria-label={`Open ${currentModule.title} focus guide`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-plum/20 px-3.5 text-sm font-semibold text-plum transition-all duration-150 hover:bg-plum/5 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum cursor-pointer"
          >
            <HiQuestionMarkCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Guide</span>
          </button>
          <QuickDictionaryLookup variant="navbar" />
        </div>
      </header>

      <div key={activeModule} className="lg:flex-1 lg:min-h-0 animate-tab-enter">
        {activeModule === "reading-speed" && (
          <ReadingSpeedBuilder
            guideOpen={guideOpen}
            onCloseGuide={closeGuide}
            guideReturnFocusRef={guideButtonRef}
          />
        )}

        {activeModule === "is-it-english" && (
          <div className="lg:h-full lg:overflow-y-auto pr-0.5">
            <IsItEnglishTrainer />
          </div>
        )}

        {activeModule === "gap-fill" && (
          <div className="lg:h-full lg:overflow-y-auto pr-0.5">
            <WordGapFillTrainer />
          </div>
        )}
      </div>

      {activeModule === "is-it-english" && (
        <PageFocusGuide
          isOpen={guideOpen}
          onClose={closeGuide}
          steps={IS_IT_ENGLISH_GUIDE_STEPS}
          finishLabel="Start Word Check"
          returnFocusRef={guideButtonRef}
        />
      )}

      {activeModule === "gap-fill" && (
        <PageFocusGuide
          isOpen={guideOpen}
          onClose={closeGuide}
          steps={GAP_FILL_GUIDE_STEPS}
          finishLabel="Start Gap Fill"
          returnFocusRef={guideButtonRef}
        />
      )}
    </div>
  );
}
