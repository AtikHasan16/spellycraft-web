import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  HiArrowPath,
  HiCheckCircle,
  HiClock,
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
} from "../../utils/wordGapFillEngine";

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

  const loadNewExercise = useCallback(
    async ({
      nextMode = mode,
      nextScope = scope,
      nextLevel = level,
      nextSource = source,
      nextTimed = timed,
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
            title: sci.title,
            text: sci.paragraphs[0] || "",
          };
        } else {
          const bank = CURATED_GAP_FILL_BANK[nextLevel]?.[nextScope] || CURATED_GAP_FILL_BANK.medium.paragraph;
          baseItem = secureShuffle([...bank])[0];
        }

        const nextExercise = generateGapFillExercise({
          title: baseItem.title,
          text: baseItem.text,
          scope: nextScope,
          mode: nextMode,
          level: nextLevel,
        });
        setExercise(nextExercise);
        startCountdown(nextExercise.timerSeconds, nextTimed);
      } catch (error) {
        setLoadError(error.message || "Could not load a live article. Using curated bank instead.");
        const fallbackBank = CURATED_GAP_FILL_BANK[nextLevel]?.[nextScope] || CURATED_GAP_FILL_BANK.medium.paragraph;
        const fallbackItem = secureShuffle([...fallbackBank])[0];
        const fallbackEx = generateGapFillExercise({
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
    [level, mode, scope, source, startCountdown, timed],
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    stopTimer();
    setGraded(gradeGapFillAnswers(exercise.gaps, userInputs));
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
                  className={`min-h-11 rounded-xl text-xs font-bold transition cursor-pointer ${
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
                  className={`min-h-11 rounded-xl text-xs font-bold transition cursor-pointer ${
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
                  className={`min-h-11 rounded-xl text-xs font-bold transition cursor-pointer ${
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
                className={`min-h-11 rounded-xl px-3 text-xs font-bold border transition cursor-pointer ${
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
        className="theme-card rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-plum/10 pb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-plum">
              {GAP_FILL_LEVELS[exercise.level]?.label} &bull;{" "}
              {exercise.mode === "partial" ? "Letter Completion" : "Whole-Word Blank"} &bull;{" "}
              {exercise.gaps.length} Gaps
            </p>
            <h2 className="mt-0.5 text-lg sm:text-xl font-bold text-body-dark">
              {exercise.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {timed && (
              <span
                aria-live="polite"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-plum px-3.5 font-mono text-sm font-bold text-white"
              >
                <HiClock className="h-4 w-4" aria-hidden="true" />
                <span>{formatDurationClock(remainingSeconds)}</span>
              </span>
            )}
            <button
              type="button"
              disabled={loadingExercise}
              onClick={() => loadNewExercise()}
              className="imlaa-btn-secondary min-h-11 gap-1.5 px-3.5 text-xs font-bold"
            >
              <HiArrowPath className="h-4 w-4 text-plum" aria-hidden="true" />
              <span>{loadingExercise ? "Loading..." : "New Prompt"}</span>
            </button>
          </div>
        </div>

        {exercise.mode === "whole" && exercise.wordBank.length > 0 && level !== "advanced" && (
          <div className="theme-card-soft rounded-xl p-3 flex flex-wrap items-center gap-2">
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

        <div className="text-base sm:text-lg leading-[2.4] text-body-dark">
          {exercise.tokens.map((token) => {
            if (!token.isGap) {
              return <span key={token.tokenIndex}>{token.raw} </span>;
            }

            const result = gradedById.get(token.gapId);
            const widthCh = Math.max(4, token.expectedInput.length + 2);
            const inputStateClass = result
              ? result.isCorrect
                ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                : "border-rose-500 bg-rose-50 text-rose-800"
              : "border-plum/40 bg-plum-light/40 text-body-dark focus:border-plum";

            return (
              <span key={token.tokenIndex} className="inline-flex items-baseline flex-wrap">
                <span>{token.leading}</span>
                {token.prefix && (
                  <span className="font-mono font-bold text-body-dark">{token.prefix}</span>
                )}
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
                  aria-label={
                    token.prefix
                      ? `Complete word starting with ${token.prefix}`
                      : `Fill blank word`
                  }
                  style={{ width: `${widthCh}ch` }}
                  className={`mx-0.5 inline-block min-h-11 rounded-lg border-2 px-2 text-center font-mono text-sm sm:text-base font-bold outline-none transition ${inputStateClass}`}
                />
                {result && !result.isCorrect && (
                  <span className="ml-1 rounded-md bg-emerald-100 px-1.5 py-0.5 text-xs font-bold text-emerald-800">
                    {token.fullWord}
                  </span>
                )}
                <span>{token.trailing} </span>
              </span>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-plum/10 pt-3">
          {graded ? (
            <div className="flex items-center gap-2 text-sm font-bold text-body-dark">
              <HiSparkles className="h-5 w-5 text-plum" aria-hidden="true" />
              <span>
                Score: {graded.correctCount} / {graded.totalGaps} correct
              </span>
            </div>
          ) : (
            <p className="text-xs text-muted-label">
              {exercise.mode === "partial"
                ? "Type only the missing letters after each visible prefix."
                : "Type the complete missing word for each blank."}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {!graded ? (
              <button
                type="submit"
                className="imlaa-btn-primary min-h-11 gap-2 px-5 text-sm font-bold"
              >
                <HiCheckCircle className="h-4 w-4" aria-hidden="true" />
                <span>Check Answers</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setGraded(null);
                    setUserInputs({});
                    startCountdown(exercise.timerSeconds, timed);
                  }}
                  className="imlaa-btn-secondary min-h-11 px-4 text-sm font-bold"
                >
                  Retry Same
                </button>
                <button
                  type="button"
                  onClick={() => loadNewExercise()}
                  className="imlaa-btn-primary min-h-11 gap-1.5 px-5 text-sm font-bold"
                >
                  <HiArrowPath className="h-4 w-4" aria-hidden="true" />
                  <span>Next Exercise</span>
                </button>
              </>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
