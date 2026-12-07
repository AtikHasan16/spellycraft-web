import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabaseClient";
import { lookupFreeDictionaryWord } from "../../services/dictionaryService";
import { generateNativeWordMeaning } from "../../services/aiService";
import {
  ACADEMIC_TOPIC_PRESETS,
  buildCustomPassage,
  fetchAcademicSciencePassage,
  fetchWikipediaPassage,
} from "../../services/readingPassageService";
import {
  listSavedReadingWords,
  saveReadingWord,
} from "../../services/savedWordsService";
import { MEANING_LANGUAGES } from "../../utils/meaningLanguages";
import {
  clampRightSidebarWidth,
  DEFAULT_READING_ZOOM,
  DEFAULT_RIGHT_SIDEBAR_WIDTH,
  loadCachedPassages,
  loadReadingPreferences,
  MAX_RIGHT_SIDEBAR_WIDTH,
  MIN_RIGHT_SIDEBAR_WIDTH,
  removeCachedPassage,
  savePassageToCache,
  saveReadingPreferences,
} from "../../utils/readingPassageStorage";
import {
  buildChunkRanges,
  computeSpeedGlideSeconds,
  computeTargetWordCount,
  countWords,
  DEFAULT_IELTS_WPM,
  DEFAULT_PRACTICE_MINUTES,
  tokenizeParagraphWords,
} from "../../utils/readingSpeed";
import { showSuccessToast } from "../../utils/sweetalert";
import PageFocusGuide from "../../components/PageFocusGuide";
import { buildSkillsFocusGuideSteps } from "../../data/pageFocusGuideSteps";
import PassageControls from "./PassageControls";
import ReadingPassageView from "./ReadingPassageView";
import VocabUnlockPanel from "./VocabUnlockPanel";

export default function ReadingSpeedBuilder({
  guideOpen = false,
  onCloseGuide,
  guideReturnFocusRef,
} = {}) {
  const { user } = useAuth();
  const userId = user?.id || null;

  const initialPrefs = useMemo(() => loadReadingPreferences(userId), [userId]);
  const [minutes, setMinutes] = useState(initialPrefs.minutes || DEFAULT_PRACTICE_MINUTES);
  const [targetWpm, setTargetWpm] = useState(initialPrefs.targetWpm || DEFAULT_IELTS_WPM);
  const [pacerEnabled, setPacerEnabled] = useState(initialPrefs.pacerEnabled ?? true);
  const [readingZoom, setReadingZoom] = useState(
    initialPrefs.readingZoom ?? DEFAULT_READING_ZOOM,
  );
  const [rightSidebarWidth, setRightSidebarWidth] = useState(
    initialPrefs.rightSidebarWidth ?? DEFAULT_RIGHT_SIDEBAR_WIDTH,
  );
  const [rightSidebarOpen, setRightSidebarOpen] = useState(
    initialPrefs.rightSidebarOpen ?? true,
  );

  const [activeSource, setActiveSource] = useState("wikipedia");
  const [cachedPassages, setCachedPassages] = useState(() => loadCachedPassages(userId));
  const [passage, setPassage] = useState(() => loadCachedPassages(userId)[0] || null);
  const [loadingPassage, setLoadingPassage] = useState(false);
  const [passageError, setPassageError] = useState("");

  // Default to paragraph 1 (index 0) for scroll-less single-paragraph practice
  const [selectedParagraphIndex, setSelectedParagraphIndex] = useState(0);
  const [activePass, setActivePass] = useState(1);
  const [rightTab, setRightTab] = useState(() =>
    loadCachedPassages(userId).length > 0 ? "vocab" : "setup",
  );
  const [preferredLanguage, setPreferredLanguage] = useState("en");

  const [selectedWordsMap, setSelectedWordsMap] = useState({});
  const [savedNormalizedWords, setSavedNormalizedWords] = useState(() => new Set());

  const [unlockSecondsLeft, setUnlockSecondsLeft] = useState(30);
  const [glideRemainingSeconds, setGlideRemainingSeconds] = useState(0);
  const [glideRunning, setGlideRunning] = useState(false);
  const [glideCompletedStats, setGlideCompletedStats] = useState(null);
  const [activeChunkIndex, setActiveChunkIndex] = useState(0);

  const glideIntervalRef = useRef(null);
  const pacerIntervalRef = useRef(null);
  const glideStartTimeRef = useRef(0);
  const autoLoadedRef = useRef(false);
  const layoutContainerRef = useRef(null);

  const stopGlideTimers = useCallback(() => {
    if (glideIntervalRef.current) {
      clearInterval(glideIntervalRef.current);
      glideIntervalRef.current = null;
    }
    if (pacerIntervalRef.current) {
      clearInterval(pacerIntervalRef.current);
      pacerIntervalRef.current = null;
    }
  }, []);

  useEffect(() => stopGlideTimers, [stopGlideTimers]);

  useEffect(() => {
    saveReadingPreferences(userId, {
      minutes,
      targetWpm,
      pacerEnabled,
      readingZoom,
      rightSidebarWidth,
      rightSidebarOpen,
    });
  }, [userId, minutes, targetWpm, pacerEnabled, readingZoom, rightSidebarWidth, rightSidebarOpen]);

  useEffect(() => {
    let active = true;
    async function loadUserContext() {
      if (!userId) return;
      try {
        const [{ data: profile }, savedRes] = await Promise.all([
          supabase
            .from("profiles")
            .select("preferred_meaning_language")
            .eq("id", userId)
            .maybeSingle(),
          listSavedReadingWords(userId),
        ]);
        if (!active) return;
        const lang = profile?.preferred_meaning_language;
        if (MEANING_LANGUAGES.some((item) => item.code === lang)) {
          setPreferredLanguage(lang);
        }
        setSavedNormalizedWords(new Set(savedRes.items.map((item) => item.normalizedWord)));
      } catch {
        // Non-blocking: defaults remain usable.
      }
    }
    loadUserContext();
    return () => {
      active = false;
    };
  }, [userId]);

  const activeText = useMemo(() => {
    if (!passage?.paragraphs?.length) return "";
    if (selectedParagraphIndex === "all") {
      return passage.paragraphs.join(" ");
    }
    return passage.paragraphs[selectedParagraphIndex] || passage.paragraphs[0] || "";
  }, [passage, selectedParagraphIndex]);

  const activeWordCount = useMemo(() => countWords(activeText), [activeText]);
  const glideTotalSeconds = useMemo(
    () => computeSpeedGlideSeconds(activeWordCount, targetWpm),
    [activeWordCount, targetWpm],
  );

  const chunkCount = useMemo(() => {
    if (!activeText) return 0;
    const paragraphs =
      selectedParagraphIndex === "all"
        ? passage?.paragraphs || []
        : [passage?.paragraphs?.[selectedParagraphIndex] || passage?.paragraphs?.[0]].filter(Boolean);
    const flat = paragraphs.reduce(
      (acc, p) => {
        const offset = acc.offset;
        const tokens = tokenizeParagraphWords(p).map((token) =>
          token.isSelectable ? { ...token, wordIndex: offset + token.wordIndex } : token,
        );
        const count = tokens.filter((t) => t.isSelectable).length;
        return { offset: offset + count, tokens: [...acc.tokens, ...tokens] };
      },
      { offset: 0, tokens: [] },
    ).tokens;
    return buildChunkRanges(flat, 3).length;
  }, [activeText, passage, selectedParagraphIndex]);

  useEffect(() => {
    if (!glideRunning) {
      setGlideRemainingSeconds(glideTotalSeconds);
    }
  }, [glideTotalSeconds, glideRunning]);

  useEffect(() => {
    if (activePass !== 2) {
      setUnlockSecondsLeft(30);
      return undefined;
    }
    setUnlockSecondsLeft(30);
    const id = setInterval(() => {
      setUnlockSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [activePass]);

  const applyLoadedPassage = useCallback(
    (nextPassage) => {
      stopGlideTimers();
      setGlideRunning(false);
      setGlideCompletedStats(null);
      setActiveChunkIndex(0);
      setSelectedParagraphIndex(0);
      setActivePass(1);
      setSelectedWordsMap({});
      setPassage(nextPassage);
      setRightTab("vocab");
      const nextCache = savePassageToCache(userId, nextPassage);
      setCachedPassages(nextCache);
    },
    [stopGlideTimers, userId],
  );

  const handleLoadWikipedia = useCallback(
    async (query) => {
      setLoadingPassage(true);
      setPassageError("");
      try {
        const targetWords = computeTargetWordCount(minutes, targetWpm);
        const loaded = await fetchWikipediaPassage({ query, targetWords });
        applyLoadedPassage(loaded);
      } catch (error) {
        setPassageError(error.message || "Could not load Wikipedia passage.");
      } finally {
        setLoadingPassage(false);
      }
    },
    [applyLoadedPassage, minutes, targetWpm],
  );

  const handleLoadScience = useCallback(
    async (query) => {
      setLoadingPassage(true);
      setPassageError("");
      try {
        const targetWords = computeTargetWordCount(minutes, targetWpm);
        const loaded = await fetchAcademicSciencePassage({ query, targetWords });
        applyLoadedPassage(loaded);
      } catch (error) {
        setPassageError(error.message || "Could not load scientific passage.");
      } finally {
        setLoadingPassage(false);
      }
    },
    [applyLoadedPassage, minutes, targetWpm],
  );

  const handleApplyCustom = useCallback(
    ({ title, rawText }) => {
      setPassageError("");
      try {
        const created = buildCustomPassage({ title, rawText });
        applyLoadedPassage(created);
      } catch (error) {
        setPassageError(error.message || "Could not parse pasted text.");
      }
    },
    [applyLoadedPassage],
  );

  useEffect(() => {
    if (autoLoadedRef.current || passage) return;
    autoLoadedRef.current = true;
    handleLoadWikipedia(ACADEMIC_TOPIC_PRESETS[0].wikiQuery);
  }, [passage, handleLoadWikipedia]);

  const handleToggleWord = useCallback(
    async (token) => {
      const key = token.normalizedWord;
      if (!key) return;

      let removed = false;
      setSelectedWordsMap((prev) => {
        if (prev[key]) {
          const copy = { ...prev };
          delete copy[key];
          removed = true;
          return copy;
        }
        return {
          ...prev,
          [key]: {
            word: token.cleanWord,
            normalizedWord: key,
            contextSentence: token.contextSentence,
            loading: true,
            dictionary: null,
            aiMeaning: "",
            aiLoading: false,
            aiError: "",
            saving: false,
            saveError: "",
          },
        };
      });

      if (removed) return;
      setRightTab("vocab");

      const dictResult = await lookupFreeDictionaryWord(token.cleanWord, preferredLanguage);
      setSelectedWordsMap((prev) => {
        if (!prev[key]) return prev;
        return {
          ...prev,
          [key]: {
            ...prev[key],
            word: dictResult.found ? dictResult.word : prev[key].word,
            loading: false,
            dictionary: dictResult,
          },
        };
      });
    },
    [preferredLanguage],
  );

  const handleChangePreferredLanguage = useCallback((nextLang) => {
    setPreferredLanguage(nextLang);
    setSelectedWordsMap((prev) => {
      const updated = {};
      for (const [key, entry] of Object.entries(prev)) {
        const translations = entry.dictionary?.translationsByLang?.[nextLang];
        updated[key] = {
          ...entry,
          aiMeaning: "",
          aiError: "",
          dictionary: entry.dictionary?.found
            ? {
                ...entry.dictionary,
                preferredLanguageCode: nextLang,
                preferredMeaning:
                  nextLang !== "en" && Array.isArray(translations)
                    ? translations.slice(0, 3).join(", ")
                    : "",
              }
            : entry.dictionary,
        };
      }
      return updated;
    });
  }, []);

  const handleGenerateAiMeaning = useCallback(
    async (normalizedWord) => {
      const target = selectedWordsMap[normalizedWord];
      if (!target || preferredLanguage === "en") return;

      setSelectedWordsMap((prev) => ({
        ...prev,
        [normalizedWord]: { ...prev[normalizedWord], aiLoading: true, aiError: "" },
      }));

      try {
        const aiMeaning = await generateNativeWordMeaning(
          target.word,
          preferredLanguage,
          target.contextSentence,
        );
        setSelectedWordsMap((prev) => {
          if (!prev[normalizedWord]) return prev;
          return {
            ...prev,
            [normalizedWord]: {
              ...prev[normalizedWord],
              aiLoading: false,
              aiMeaning,
            },
          };
        });
      } catch (error) {
        setSelectedWordsMap((prev) => {
          if (!prev[normalizedWord]) return prev;
          return {
            ...prev,
            [normalizedWord]: {
              ...prev[normalizedWord],
              aiLoading: false,
              aiError: error.message || "Could not generate AI meaning.",
            },
          };
        });
      }
    },
    [preferredLanguage, selectedWordsMap],
  );

  const handleSaveWordCard = useCallback(
    async (normalizedWord) => {
      const entry = selectedWordsMap[normalizedWord];
      if (!entry?.dictionary?.found) return;

      setSelectedWordsMap((prev) => ({
        ...prev,
        [normalizedWord]: { ...prev[normalizedWord], saving: true, saveError: "" },
      }));

      try {
        const dict = entry.dictionary;
        await saveReadingWord(userId, {
          word: dict.word || entry.word,
          partOfSpeech: dict.partOfSpeech,
          ipa: dict.ipa,
          englishMeaning: dict.englishMeaning,
          preferredLanguageCode: preferredLanguage,
          preferredMeaning: entry.aiMeaning || dict.preferredMeaning || "",
          synonyms: dict.synonyms,
          antonyms: dict.antonyms,
          exampleSentence: dict.examples?.[0] || "",
          contextSentence: entry.contextSentence,
          sourceTitle: passage?.title || "",
        });
        setSavedNormalizedWords((prev) => new Set([...prev, normalizedWord]));
        setSelectedWordsMap((prev) => {
          if (!prev[normalizedWord]) return prev;
          return {
            ...prev,
            [normalizedWord]: { ...prev[normalizedWord], saving: false },
          };
        });
        showSuccessToast(`Saved "${dict.word || entry.word}" to Saved Words`);
      } catch (error) {
        setSelectedWordsMap((prev) => {
          if (!prev[normalizedWord]) return prev;
          return {
            ...prev,
            [normalizedWord]: {
              ...prev[normalizedWord],
              saving: false,
              saveError: error.message || "Could not save word card.",
            },
          };
        });
      }
    },
    [passage, preferredLanguage, selectedWordsMap, userId],
  );

  const finishGlideSession = useCallback(() => {
    stopGlideTimers();
    setGlideRunning(false);
    const elapsedSeconds = Math.max(
      1,
      Math.round((Date.now() - glideStartTimeRef.current) / 1000),
    );
    const achievedWpm = Math.round((activeWordCount / elapsedSeconds) * 60);
    setGlideCompletedStats({
      words: activeWordCount,
      elapsedSeconds,
      achievedWpm,
    });
  }, [activeWordCount, stopGlideTimers]);

  const handleStartGlide = useCallback(() => {
    if (glideTotalSeconds <= 0) return;
    stopGlideTimers();
    setGlideCompletedStats(null);
    setActiveChunkIndex(0);
    setGlideRemainingSeconds(glideTotalSeconds);
    setGlideRunning(true);
    glideStartTimeRef.current = Date.now();

    glideIntervalRef.current = setInterval(() => {
      setGlideRemainingSeconds((prev) => {
        if (prev <= 1) {
          finishGlideSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    if (chunkCount > 1) {
      const stepMs = Math.max(250, Math.round((glideTotalSeconds * 1000) / chunkCount));
      pacerIntervalRef.current = setInterval(() => {
        setActiveChunkIndex((prev) => (prev + 1 < chunkCount ? prev + 1 : prev));
      }, stepMs);
    }
  }, [chunkCount, finishGlideSession, glideTotalSeconds, stopGlideTimers]);

  const handleResetSession = useCallback(() => {
    stopGlideTimers();
    setGlideRunning(false);
    setActiveChunkIndex(0);
    setGlideRemainingSeconds(glideTotalSeconds);
  }, [glideTotalSeconds, stopGlideTimers]);

  const selectedWordsList = useMemo(() => Object.values(selectedWordsMap), [selectedWordsMap]);
  const focusGuideSteps = useMemo(
    () => buildSkillsFocusGuideSteps(setRightTab),
    [],
  );

  const handleResizePointerDown = useCallback((event) => {
    event.preventDefault();
    const container = layoutContainerRef.current;
    if (!container) return;

    const updateWidth = (clientX) => {
      const rect = container.getBoundingClientRect();
      setRightSidebarWidth(clampRightSidebarWidth(rect.right - clientX));
    };

    const handlePointerMove = (moveEvent) => updateWidth(moveEvent.clientX);
    const handlePointerUp = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  }, []);

  const handleResizeKeyDown = useCallback((event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setRightSidebarWidth((prev) => clampRightSidebarWidth(prev + 20));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setRightSidebarWidth((prev) => clampRightSidebarWidth(prev - 20));
    } else if (event.key === "Home") {
      event.preventDefault();
      setRightSidebarWidth(MIN_RIGHT_SIDEBAR_WIDTH);
    } else if (event.key === "End") {
      event.preventDefault();
      setRightSidebarWidth(MAX_RIGHT_SIDEBAR_WIDTH);
    }
  }, []);

  return (
    <div
      ref={layoutContainerRef}
      className="flex flex-col gap-3 lg:flex-row lg:gap-0 lg:h-full lg:min-h-0"
    >
      {/* Left: Scroll-less Reading Workspace */}
      <div className="flex-1 min-w-0 lg:h-full lg:min-h-0">
        <ReadingPassageView
          passage={passage}
          loadingPassage={loadingPassage}
          selectedParagraphIndex={selectedParagraphIndex}
          onSelectParagraph={(idx) => {
            stopGlideTimers();
            setGlideRunning(false);
            setGlideCompletedStats(null);
            setSelectedParagraphIndex(idx);
          }}
          activePass={activePass}
          onChangePass={(nextPass) => {
            if (nextPass !== 3) {
              stopGlideTimers();
              setGlideRunning(false);
            }
            if (nextPass === 2) {
              setRightTab("vocab");
              setRightSidebarOpen(true);
            }
            setActivePass(nextPass);
          }}
          selectedWordsMap={selectedWordsMap}
          onToggleWord={handleToggleWord}
          minutes={minutes}
          targetWpm={targetWpm}
          activeWordCount={activeWordCount}
          glideTotalSeconds={glideTotalSeconds}
          glideRemainingSeconds={glideRemainingSeconds}
          glideRunning={glideRunning}
          glideCompletedStats={glideCompletedStats}
          pacerEnabled={pacerEnabled}
          onTogglePacer={() => setPacerEnabled((prev) => !prev)}
          readingZoom={readingZoom}
          onChangeZoom={setReadingZoom}
          activeChunkIndex={activeChunkIndex}
          onStartGlide={handleStartGlide}
          onCompleteGlideEarly={finishGlideSession}
          onResetSession={handleResetSession}
          onOpenSetup={() => {
            setRightTab("setup");
            setRightSidebarOpen(true);
          }}
          rightSidebarOpen={rightSidebarOpen}
          onToggleRightSidebar={() => setRightSidebarOpen((prev) => !prev)}
        />
      </div>

      {rightSidebarOpen && (
        <>
          <div
            role="separator"
            tabIndex={0}
            aria-orientation="vertical"
            aria-label="Resize reading tools sidebar"
            aria-valuemin={MIN_RIGHT_SIDEBAR_WIDTH}
            aria-valuemax={MAX_RIGHT_SIDEBAR_WIDTH}
            aria-valuenow={rightSidebarWidth}
            title="Drag to resize sidebar (double-click to reset)"
            onPointerDown={handleResizePointerDown}
            onDoubleClick={() => setRightSidebarWidth(DEFAULT_RIGHT_SIDEBAR_WIDTH)}
            onKeyDown={handleResizeKeyDown}
            className="hidden lg:flex w-3 shrink-0 cursor-col-resize items-center justify-center group select-none focus-visible:outline-none"
          >
            <span className="h-12 w-1 rounded-full bg-plum/20 transition-colors group-hover:bg-plum group-focus-visible:bg-plum" />
          </div>

          {/* Right: Unified Tools, Configs & Vocabulary Unlock Sidebar */}
          <aside
            data-guide-target="right-sidebar"
            aria-label="Reading tools and vocabulary sidebar"
            style={{ "--right-sidebar-width": `${rightSidebarWidth}px` }}
            className="theme-card rounded-2xl flex flex-col w-full lg:w-[var(--right-sidebar-width)] lg:shrink-0 lg:h-full lg:min-h-0 overflow-hidden"
          >
        <div
          role="tablist"
          aria-label="Right sidebar tools"
          className="shrink-0 grid grid-cols-2 gap-1.5 border-b border-plum/10 p-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === "vocab"}
            onClick={() => setRightTab("vocab")}
            className={`min-h-11 rounded-xl px-3 text-xs font-bold transition cursor-pointer ${
              rightTab === "vocab"
                ? "bg-plum text-white shadow-xs"
                : "border border-plum/20 text-body-dark hover:bg-plum/10"
            }`}
          >
            Vocab ({selectedWordsList.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === "setup"}
            onClick={() => setRightTab("setup")}
            className={`min-h-11 rounded-xl px-3 text-xs font-bold transition cursor-pointer ${
              rightTab === "setup"
                ? "bg-plum text-white shadow-xs"
                : "border border-plum/20 text-body-dark hover:bg-plum/10"
            }`}
          >
            Setup &amp; Source
          </button>
        </div>

        <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto p-3.5 sm:p-4 pb-16">
          {rightTab === "setup" ? (
            <PassageControls
              minutes={minutes}
              targetWpm={targetWpm}
              onMinutesChange={setMinutes}
              onWpmChange={setTargetWpm}
              activeSource={activeSource}
              onSourceChange={setActiveSource}
              loadingPassage={loadingPassage}
              passageError={passageError}
              onLoadWikipedia={handleLoadWikipedia}
              onLoadScience={handleLoadScience}
              onApplyCustom={handleApplyCustom}
              cachedPassages={cachedPassages}
              onSelectCached={(item) => applyLoadedPassage(item)}
              onDeleteCached={(id) => setCachedPassages(removeCachedPassage(userId, id))}
            />
          ) : (
            <VocabUnlockPanel
              selectedWords={selectedWordsList}
              preferredLanguage={preferredLanguage}
              onChangePreferredLanguage={handleChangePreferredLanguage}
              onGenerateAiMeaning={handleGenerateAiMeaning}
              onSaveWordCard={handleSaveWordCard}
              onRemoveWord={(normalizedWord) =>
                setSelectedWordsMap((prev) => {
                  const copy = { ...prev };
                  delete copy[normalizedWord];
                  return copy;
                })
              }
              onClearAll={() => setSelectedWordsMap({})}
              savedNormalizedWords={savedNormalizedWords}
              activePass={activePass}
              unlockSecondsLeft={unlockSecondsLeft}
            />
          )}
          </div>
        </aside>
        </>
      )}

      <PageFocusGuide
        isOpen={guideOpen}
        onClose={onCloseGuide}
        steps={focusGuideSteps}
        finishLabel="Start Reading"
        returnFocusRef={guideReturnFocusRef}
      />
    </div>
  );
}
