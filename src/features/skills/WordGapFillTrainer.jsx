import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  HiCheckCircle,
  HiChevronRight,
  HiSparkles,
} from "react-icons/hi2";
import {
  ACADEMIC_TOPIC_PRESETS,
  fetchAcademicSciencePassage,
  fetchWikipediaPassage,
} from "../../services/readingPassageService";
import { secureShuffle } from "../../utils/cryptoRandom";
import { formatDurationClock } from "../../utils/readingSpeed";
import {
  CURATED_GAP_FILL_BANK,
  GAP_FILL_LEVELS,
  generateGapFillExercise,
  gradeGapFillAnswers,
  pickCuratedPassage,
} from "../../utils/wordGapFillEngine";

function getPromptHeading(mode, scope) {
  const noun = mode === "partial" ? "letters" : "words";
  const target = scope === "sentence" ? "sentence" : "paragraph";
  return `Type the missing ${noun} to complete the ${target} below`;
}

export default function WordGapFillTrainer() {
  const [mode, setMode] = useState("partial"); // "partial" | "whole"
  const [scope, setScope] = useState("paragraph"); // "sentence" | "paragraph"
  const [level, setLevel] = useState("medium"); // "basic" | "medium" | "advanced"
  const [timed, setTimed] = useState(true);
  const [source, setSource] = useState("curated"); // "curated" | "wikipedia" | "science"

  const [exercise, setExercise] = useState(() =>
    generateGapFillExercise({
      ...CURATED_GAP_FILL_BANK.medium.paragraph[0],
      scope: "paragraph",
      mode: "partial",
      level: "medium",
    }),
  );
  const [userInputs, setUserInputs] = useState({});
  const [graded, setGraded] = useState(null);
  const [loadingExercise, setLoadingExercise] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [remainingSeconds, setRemainingSeconds] = useState(exercise.timerSeconds);

  const timerRef = useRef(null);
  const cellRefs = useRef(new Map());

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => stopTimer, [stopTimer]);

  const startCountdown = useCallback(
    (seconds, isTimed) => {
      stopTimer();
      setRemainingSeconds(seconds);
      if (!isTimed || seconds <= 0) return;

      timerRef.current = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            stopTimer();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    },
    [stopTimer],
  );

  useEffect(() => {
    if (remainingSeconds === 0 && timed && !graded && exercise.gaps.length > 0) {
      setGraded(gradeGapFillAnswers(exercise.gaps, userInputs));
    }
  }, [remainingSeconds, timed, graded, exercise.gaps, userInputs]);

  const orderedCellKeys = useMemo(() => {
    if (exercise.mode !== "partial") return [];
    const keys = [];
    exercise.gaps.forEach((gap) => {
      for (let i = 0; i < gap.expectedInput.length; i += 1) {
        keys.push({ key: `${gap.id}:${i}`, gapId: gap.id, charIndex: i });
      }
    });
    return keys;
  }, [exercise.gaps, exercise.mode]);

  const focusCellByFlatIndex = useCallback(
    (flatIdx) => {
      const target = orderedCellKeys[flatIdx];
      if (!target) return;
      cellRefs.current.get(target.key)?.focus();
    },
    [orderedCellKeys],
  );

  const loadNewExercise = useCallback(
    async ({
      nextMode = mode,
      nextScope = scope,
      nextLevel = level,
      nextSource = source,
      nextTimed = timed,
      excludeId = exercise.sourceId,
    } = {}) => {
      setLoadingExercise(true);
      setLoadError("");
      setGraded(null);
      setUserInputs({});

      try {
        let baseItem;
        if (nextSource === "wikipedia") {
          const preset = secureShuffle([...ACADEMIC_TOPIC_PRESETS])[0];
          const wiki = await fetchWikipediaPassage({
            query: preset.wikiQuery,
            targetWords: nextScope === "sentence" ? 140 : 180,
          });
          baseItem = {
            id: wiki.title,
            title: wiki.title,
            text: wiki.paragraphs[0] || "",
          };
        } else if (nextSource === "science") {
          const preset = secureShuffle([...ACADEMIC_TOPIC_PRESETS])[0];
          const sci = await fetchAcademicSciencePassage({
            query: preset.scienceQuery,
            targetWords: nextScope === "sentence" ? 140 : 180,
          });
          baseItem = {
            id: sci.title,
            title: sci.title,
            text: sci.paragraphs[0] || "",
          };
        } else {
          baseItem = pickCuratedPassage(nextLevel, nextScope, excludeId);
        }

        const nextExercise = generateGapFillExercise({
          id: baseItem.id || "",
          title: baseItem.title,
          text: baseItem.text,
          scope: nextScope,
          mode: nextMode,
          level: nextLevel,
        });
        setExercise(nextExercise);
        startCountdown(nextExercise.timerSeconds, nextTimed);
      } catch (error) {
        setLoadError(
          error.message || "Could not load a live article. Using curated bank instead.",
        );
        const fallbackItem = pickCuratedPassage(nextLevel, nextScope, excludeId);
        const fallbackEx = generateGapFillExercise({
          id: fallbackItem.id,
          title: fallbackItem.title,
          text: fallbackItem.text,
          scope: nextScope,
          mode: nextMode,
          level: nextLevel,
        });
        setExercise(fallbackEx);
        startCountdown(fallbackEx.timerSeconds, nextTimed);
      } finally {
        setLoadingExercise(false);
      }
    },
    [exercise.sourceId, level, mode, scope, source, startCountdown, timed],
  );

  const handleRetrySame = () => {
    setGraded(null);
    setUserInputs({});
    startCountdown(exercise.timerSeconds, timed);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    stopTimer();
    setGraded(gradeGapFillAnswers(exercise.gaps, userInputs));
  };

  const decodeGapChars = (rawValue, expectedLen) => {
    const raw = String(rawValue || "");
    return Array.from({ length: expectedLen }, (_, idx) =>
      raw[idx] && raw[idx] !== " " ? raw[idx] : "",
    );
  };

  const encodeGapChars = (chars) =>
    chars.map((ch) => (ch ? ch : " ")).join("").replace(/\s+$/, "");

  const getBlankChars = (gapId, expectedLen) =>
    decodeGapChars(userInputs[gapId], expectedLen);

  const updateBlankChar = (gapId, expectedLen, charIndex, nextChar, flatIndex) => {
    const clean = String(nextChar || "").replace(/[^A-Za-z]/g, "").slice(-1);
    setUserInputs((prev) => {
      const chars = decodeGapChars(prev[gapId], expectedLen);
      chars[charIndex] = clean;
      return { ...prev, [gapId]: encodeGapChars(chars) };
    });
    if (clean) {
      focusCellByFlatIndex(flatIndex + 1);
    }
  };

  const handleCellKeyDown = (event, gapId, expectedLen, charIndex, flatIndex) => {
    if (graded) return;
    if (event.key === "Backspace") {
      event.preventDefault();
      const chars = getBlankChars(gapId, expectedLen);
      if (chars[charIndex]) {
        setUserInputs((prev) => {
          const currentChars = decodeGapChars(prev[gapId], expectedLen);
          currentChars[charIndex] = "";
          return { ...prev, [gapId]: encodeGapChars(currentChars) };
        });
        return;
      }
      if (flatIndex > 0) {
        const prevTarget = orderedCellKeys[flatIndex - 1];
        if (prevTarget) {
          const prevGap = exercise.gaps.find((g) => g.id === prevTarget.gapId);
          if (prevGap) {
            setUserInputs((prev) => {
              const prevChars = decodeGapChars(
                prev[prevGap.id],
                prevGap.expectedInput.length,
              );
              prevChars[prevTarget.charIndex] = "";
              return { ...prev, [prevGap.id]: encodeGapChars(prevChars) };
            });
          }
          focusCellByFlatIndex(flatIndex - 1);
        }
      }
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusCellByFlatIndex(flatIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusCellByFlatIndex(flatIndex + 1);
    }
  };

  const handleCellPaste = (event, gapId, expectedLen, startCharIndex, flatIndex) => {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/[^A-Za-z]/g, "");
    if (!pasted) return;
    event.preventDefault();
    let offset = 0;
    while (startCharIndex + offset < expectedLen && offset < pasted.length) {
      offset += 1;
    }
    setUserInputs((prev) => {
      const chars = decodeGapChars(prev[gapId], expectedLen);
      for (let i = 0; i < offset; i += 1) {
        chars[startCharIndex + i] = pasted[i];
      }
      return { ...prev, [gapId]: encodeGapChars(chars) };
    });
    const nextFlat = Math.min(orderedCellKeys.length - 1, flatIndex + offset);
    focusCellByFlatIndex(nextFlat);
  };

  const gradedById = useMemo(() => {
    if (!graded) return new Map();
    return new Map(graded.results.map((r) => [r.id, r]));
  }, [graded]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      {/* Customization Bar */}
      <section
        data-guide-target="gapfill-controls"
        aria-label="Word gap fill configuration"
        className="theme-card rounded-2xl p-4 sm:p-5 space-y-4"
      >
        <div className="grid gap-3 md:grid-cols-4">
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-label">
              Gap Format
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: "partial", label: "Letters" },
                { id: "whole", label: "Whole Word" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setMode(opt.id);
                    loadNewExercise({ nextMode: opt.id });
                  }}
                  className={`min-h-11 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                    mode === opt.id
                      ? "bg-plum text-white shadow-xs"
                      : "border border-plum/20 text-body-dark hover:bg-plum/10"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-label">
              Scope
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: "sentence", label: "Sentence" },
                { id: "paragraph", label: "Paragraph" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setScope(opt.id);
                    loadNewExercise({ nextScope: opt.id });
                  }}
                  className={`min-h-11 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                    scope === opt.id
                      ? "bg-plum text-white shadow-xs"
                      : "border border-plum/20 text-body-dark hover:bg-plum/10"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-label">
              Difficulty
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {Object.values(GAP_FILL_LEVELS).map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => {
                    setLevel(lvl.id);
                    loadNewExercise({ nextLevel: lvl.id });
                  }}
                  className={`min-h-11 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                    level === lvl.id
                      ? "bg-plum text-white shadow-xs"
                      : "border border-plum/20 text-body-dark hover:bg-plum/10"
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-label">
              Content &amp; Timer
            </span>
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Gap fill content source"
                value={source}
                onChange={(e) => {
                  const nextSrc = e.target.value;
                  setSource(nextSrc);
                  loadNewExercise({ nextSource: nextSrc });
                }}
                className="imlaa-input min-h-11 flex-1 rounded-xl px-2.5 text-xs font-semibold"
              >
                <option value="curated">Curated Bank</option>
                <option value="wikipedia">Wikipedia</option>
                <option value="science">Science Article</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  const nextTimed = !timed;
                  setTimed(nextTimed);
                  startCountdown(exercise.timerSeconds, nextTimed);
                }}
                className={`min-h-11 rounded-xl px-3 text-xs font-bold border transition-all active:scale-95 cursor-pointer ${
                  timed
                    ? "bg-plum text-white border-plum"
                    : "border-plum/20 text-body-dark hover:bg-plum/10"
                }`}
              >
                {timed ? "Timed" : "Untimed"}
              </button>
            </div>
          </div>
        </div>

        {loadError && (
          <p role="alert" className="text-xs font-medium text-rose-700">
            {loadError}
          </p>
        )}
      </section>

      {/* Active Gap-Fill Exercise */}
      <form
        data-guide-target="gapfill-exercise"
        onSubmit={handleSubmit}
        className="theme-card rounded-2xl p-5 sm:p-8 space-y-6 animate-tab-enter"
      >
        {/* Exam Header: Topic Meta + Prominent Timer + Difficulty Pill */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center rounded-full border border-plum/20 bg-plum-light px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-plum">
              {exercise.title} &bull; {exercise.gaps.length} Gaps
            </span>
          </div>

          <div className="ml-auto flex flex-col items-end gap-1">
            {timed ? (
              <span
                aria-live="polite"
                className="font-mono text-2xl sm:text-3xl font-black tracking-tight text-body-dark tabular-nums"
              >
                {formatDurationClock(remainingSeconds)}
              </span>
            ) : (
              <span className="font-mono text-sm font-bold text-muted-label">
                Untimed Practice
              </span>
            )}
            <span className="rounded-full bg-plum px-3 py-0.5 text-[11px] font-bold text-white shadow-xs">
              {GAP_FILL_LEVELS[exercise.level]?.label}
            </span>
          </div>
        </div>

        <h2 className="text-center text-xl sm:text-2xl font-black tracking-tight text-body-dark">
          {getPromptHeading(exercise.mode, exercise.scope)}
        </h2>

        {exercise.mode === "whole" &&
          exercise.wordBank.length > 0 &&
          level !== "advanced" && (
            <div className="theme-card-soft rounded-xl p-3 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-plum mr-1">
                Word Bank:
              </span>
              {exercise.wordBank.map((word) => (
                <span
                  key={word}
                  className="rounded-full bg-plum-light px-3 py-1 text-xs font-semibold text-plum"
                >
                  {word}
                </span>
              ))}
            </div>
          )}

        {/* Passage Body with Segmented Character Boxes (Partial) or Blank Pill (Whole Word) */}
        <div className="mx-auto max-w-4xl text-base sm:text-[17px] leading-[2.7] text-body-dark">
          {exercise.tokens.map((token) => {
            if (!token.isGap) {
              return <span key={token.tokenIndex}>{token.raw} </span>;
            }

            const result = gradedById.get(token.gapId);

            if (exercise.mode === "partial") {
              const prefixChars = Array.from(token.prefix);
              const missingChars = getBlankChars(
                token.gapId,
                token.expectedInput.length,
              );
              const groupBorderClass = result
                ? result.isCorrect
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-rose-500 bg-rose-50"
                : "border-plum/35 bg-plum-light/25 focus-within:border-plum focus-within:shadow-xs";

              return (
                <span key={token.tokenIndex}>
                  <span className="inline-flex items-center align-middle max-w-full">
                    {token.leading && <span>{token.leading}</span>}
                    <span
                      className={`mx-1 inline-flex max-w-full overflow-x-auto items-stretch rounded-lg border transition-colors ${groupBorderClass}`}
                    >
                      {prefixChars.map((ch, idx) => (
                        <span
                          key={`${token.gapId}-p-${idx}`}
                          aria-hidden="true"
                          className="inline-flex min-h-11 w-6 sm:w-8 items-center justify-center border-r border-plum/20 bg-plum-light/40 font-mono text-sm sm:text-base font-bold text-body-dark select-none"
                        >
                          {ch}
                        </span>
                      ))}
                      {missingChars.map((ch, charIndex) => {
                        const flatIndex = orderedCellKeys.findIndex(
                          (item) =>
                            item.gapId === token.gapId &&
                            item.charIndex === charIndex,
                        );
                        const cellTone = result
                          ? result.isCorrect
                            ? "text-emerald-800"
                            : "text-rose-800"
                          : "text-body-dark";

                        return (
                          <input
                            key={`${token.gapId}-m-${charIndex}`}
                            ref={(el) => {
                              const key = `${token.gapId}:${charIndex}`;
                              if (el) cellRefs.current.set(key, el);
                              else cellRefs.current.delete(key);
                            }}
                            type="text"
                            inputMode="text"
                            autoComplete="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            maxLength={1}
                            value={ch}
                            disabled={Boolean(graded)}
                            aria-label={`Letter ${prefixChars.length + charIndex + 1} of word starting with ${token.prefix}`}
                            onChange={(e) =>
                              updateBlankChar(
                                token.gapId,
                                token.expectedInput.length,
                                charIndex,
                                e.target.value,
                                flatIndex,
                              )
                            }
                            onKeyDown={(e) =>
                              handleCellKeyDown(
                                e,
                                token.gapId,
                                token.expectedInput.length,
                                charIndex,
                                flatIndex,
                              )
                            }
                            onPaste={(e) =>
                              handleCellPaste(
                                e,
                                token.gapId,
                                token.expectedInput.length,
                                charIndex,
                                flatIndex,
                              )
                            }
                            className={`min-h-11 w-6 sm:w-8 border-r last:border-r-0 border-plum/20 bg-transparent text-center font-mono text-sm sm:text-base font-bold outline-none focus:bg-plum/10 transition-colors ${cellTone}`}
                          />
                        );
                      })}
                    </span>
                    {token.trailing && <span>{token.trailing}</span>}
                    {result && !result.isCorrect && (
                      <span className="ml-1 rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                        {token.fullWord}
                      </span>
                    )}
                  </span>{" "}
                </span>
              );
            }

            const widthCh = Math.max(5, token.expectedInput.length + 2);
            const wholeInputClass = result
              ? result.isCorrect
                ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                : "border-rose-500 bg-rose-50 text-rose-800"
              : "border-plum/35 bg-plum-light/30 text-body-dark focus:border-plum";

            return (
              <span key={token.tokenIndex}>
                <span className="inline-flex items-baseline flex-wrap">
                  <span>{token.leading}</span>
                  <input
                    type="text"
                    value={userInputs[token.gapId] || ""}
                    disabled={Boolean(graded)}
                    onChange={(e) =>
                      setUserInputs((prev) => ({
                        ...prev,
                        [token.gapId]: e.target.value,
                      }))
                    }
                    aria-label="Fill blank word"
                    style={{ width: `${widthCh}ch` }}
                    className={`mx-1 inline-block min-h-11 rounded-lg border px-2.5 text-center font-mono text-sm sm:text-base font-bold outline-none transition ${wholeInputClass}`}
                  />
                  {token.trailing && <span>{token.trailing}</span>}
                  {result && !result.isCorrect && (
                    <span className="ml-1 rounded-md bg-emerald-100 px-1.5 py-0.5 text-xs font-bold text-emerald-800">
                      {token.fullWord}
                    </span>
                  )}
                </span>{" "}
              </span>
            );
          })}
        </div>

        {/* Centered Retry / Submit Pill Actions */}
        <div className="flex flex-col items-center gap-3 pt-2">
          {graded && (
            <div className="inline-flex items-center gap-2 rounded-full border border-plum/20 bg-plum-light px-4 py-1.5 text-sm font-bold text-body-dark animate-tab-enter">
              <HiSparkles className="h-4 w-4 text-plum" aria-hidden="true" />
              <span>
                Score: {graded.correctCount} / {graded.totalGaps} correct
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-14">
            <button
              type="button"
              onClick={handleRetrySame}
              className="imlaa-btn-secondary min-h-11 min-w-28 rounded-full px-6 text-xs font-bold uppercase tracking-wider"
            >
              Retry
            </button>
            <button
              type="submit"
              disabled={Boolean(graded)}
              className="imlaa-btn-primary min-h-11 min-w-28 gap-2 rounded-full px-6 text-xs font-bold uppercase tracking-wider"
            >
              <HiCheckCircle className="h-4 w-4" aria-hidden="true" />
              <span>Submit</span>
            </button>
          </div>
        </div>

        {/* Bottom Divider + Next Question Affordance */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-plum/15 pt-4">
          <p className="text-xs text-muted-label">
            {exercise.mode === "partial"
              ? "Letters advance automatically across boxes as you type; Backspace steps back."
              : "Type the complete missing word for each blank."}
          </p>

          <button
            type="button"
            disabled={loadingExercise}
            onClick={() => loadNewExercise()}
            className="ml-auto inline-flex min-h-11 items-center gap-2.5 rounded-full pl-3 pr-1 text-xs sm:text-sm font-semibold text-body-dark hover:text-plum transition-all active:scale-95 cursor-pointer"
          >
            <span>{loadingExercise ? "Loading..." : "Next Question"}</span>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-plum text-white shadow-sm">
              <HiChevronRight className="h-5 w-5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
