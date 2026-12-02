import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  HiArrowPath,
  HiCheckCircle,
  HiClock,
  HiPlay,
  HiXCircle,
} from "react-icons/hi2";
import { createDynamicIsItEnglishDeck } from "../../services/isItEnglishService";
import {
  computeAutoTimeSeconds,
  INTENSITY_PRESETS,
  WORD_QUANTITY_OPTIONS,
} from "../../utils/isItEnglishEngine";
import { formatDurationClock } from "../../utils/readingSpeed";

export default function IsItEnglishTrainer() {
  const [quantity, setQuantity] = useState(18);
  const [intensity, setIntensity] = useState("medium");
  const [timed, setTimed] = useState(true);

  const [phase, setPhase] = useState("setup"); // "setup" | "active" | "summary"
  const [loadingDeck, setLoadingDeck] = useState(false);
  const [deck, setDeck] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState("next");

  const timerRef = useRef(null);
  const startTimeRef = useRef(0);
  const touchStartXRef = useRef(null);

  const autoTimeSeconds = useMemo(
    () => computeAutoTimeSeconds(quantity, intensity),
    [quantity, intensity],
  );

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => stopTimer, [stopTimer]);

  const finishRun = useCallback(() => {
    stopTimer();
    const used = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    setElapsedSeconds(used);
    setPhase("summary");
  }, [stopTimer]);

  const handleStart = async () => {
    stopTimer();
    setLoadingDeck(true);
    try {
      const nextDeck = await createDynamicIsItEnglishDeck({ quantity, intensity });
      setDeck(nextDeck);
      setCurrentIndex(0);
      setAnswers([]);
      setElapsedSeconds(0);
      startTimeRef.current = Date.now();
      const totalSeconds = computeAutoTimeSeconds(quantity, intensity);
      setRemainingSeconds(totalSeconds);
      setPhase("active");

      if (timed) {
        timerRef.current = setInterval(() => {
          setRemainingSeconds((prev) => {
            if (prev <= 1) {
              finishRun();
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } finally {
      setLoadingDeck(false);
    }
  };

  const handleAnswer = useCallback(
    (userSaysEnglish) => {
      if (phase !== "active") return;
      const item = deck[currentIndex];
      if (!item) return;

      const isCorrect = userSaysEnglish === item.isEnglish;
      setSwipeDirection(userSaysEnglish ? "next" : "prev");
      setAnswers((prev) => [
        ...prev,
        { ...item, userSaysEnglish, isCorrect },
      ]);

      if (currentIndex + 1 >= deck.length) {
        finishRun();
      } else {
        setCurrentIndex((prev) => prev + 1);
      }
    },
    [currentIndex, deck, finishRun, phase],
  );

  useEffect(() => {
    if (phase !== "active") return undefined;
    const onKeyDown = (event) => {
      const key = event.key.toLowerCase();
      if (key === "y") {
        event.preventDefault();
        handleAnswer(true);
      } else if (key === "n") {
        event.preventDefault();
        handleAnswer(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, handleAnswer]);

  const summary = useMemo(() => {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const incorrectCount = deck.length - correctCount;
    const accuracy = deck.length > 0 ? Math.round((correctCount / deck.length) * 100) : 0;
    const answerByWord = new Map(answers.map((a) => [a.id, a]));
    const reviewItems = deck.map((item) => {
      const recorded = answerByWord.get(item.id);
      return (
        recorded || {
          ...item,
          userSaysEnglish: null,
          isCorrect: false,
        }
      );
    });
    return { correctCount, incorrectCount, accuracy, reviewItems };
  }, [answers, deck]);

  if (phase === "setup") {
    return (
      <div className="mx-auto w-full max-w-2xl py-2">
        <section
          data-guide-target="is-english-setup"
          aria-label="Is It English practice setup"
          className="theme-card rounded-2xl p-5 sm:p-7 space-y-6"
        >
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-plum">
              Distraction-Free Word Check
            </p>
            <h2 className="text-2xl font-black text-body-dark">Is It English?</h2>
            <p className="text-sm text-muted-label">
              Spot real English words mixed with deceptive, lookalike pseudowords. Nothing is saved
              to your word list — just pure recognition speed.
            </p>
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-body-dark">
              Number of Words
            </span>
            <div className="grid grid-cols-4 gap-2">
              {WORD_QUANTITY_OPTIONS.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setQuantity(count)}
                  className={`min-h-11 rounded-xl text-sm font-bold transition cursor-pointer ${
                    quantity === count
                      ? "bg-plum text-white shadow-xs"
                      : "border border-plum/20 text-body-dark hover:bg-plum/10"
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>

          {/* Intensity */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-body-dark">
              Intensity &amp; Confusion Level
            </span>
            <div className="grid gap-2 sm:grid-cols-3">
              {Object.values(INTENSITY_PRESETS).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setIntensity(preset.id)}
                  className={`min-h-11 rounded-xl border p-3 text-left transition cursor-pointer ${
                    intensity === preset.id
                      ? "border-plum bg-plum-light ring-2 ring-plum/20"
                      : "border-plum/20 hover:bg-plum/5"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-body-dark">{preset.label}</span>
                    <span className="text-xs font-bold text-plum">{preset.secondsPerWord}s/word</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-label leading-snug">{preset.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Auto-Calculated Timer Summary */}
          <div className="theme-card-soft rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <HiClock className="h-5 w-5 text-plum shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-body-dark">
                  Auto-Set Time: {timed ? formatDurationClock(autoTimeSeconds) : "Untimed"}
                </p>
                <p className="text-xs text-muted-label">
                  Calculated from {quantity} words &times; {INTENSITY_PRESETS[intensity].secondsPerWord}s
                </p>
              </div>
            </div>

            <label className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-body-dark cursor-pointer">
              <input
                type="checkbox"
                checked={timed}
                onChange={(e) => setTimed(e.target.checked)}
                className="checkbox checkbox-sm accent-plum"
              />
              <span>Use countdown timer</span>
            </label>
          </div>

          <button
            type="button"
            disabled={loadingDeck}
            onClick={handleStart}
            className="imlaa-btn-primary min-h-12 w-full gap-2 text-base font-bold disabled:opacity-60"
          >
            <HiPlay className="h-5 w-5" aria-hidden="true" />
            <span>{loadingDeck ? "Generating Random Words..." : "Start Practice"}</span>
          </button>
        </section>
      </div>
    );
  }

  if (phase === "active") {
    const activeItem = deck[currentIndex];
    return (
      <div className="mx-auto w-full max-w-xl py-4">
        <section
          data-guide-target="is-english-card"
          aria-label="Word verification card"
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const startX = touchStartXRef.current;
            touchStartXRef.current = null;
            const endX = e.changedTouches?.[0]?.clientX ?? null;
            if (startX == null || endX == null) return;
            const deltaX = endX - startX;
            if (Math.abs(deltaX) < 48) return;
            handleAnswer(deltaX > 0);
          }}
          className="theme-card rounded-2xl p-6 sm:p-8 space-y-7 text-center animate-tab-enter"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span className="rounded-full bg-plum-light px-3 py-1 text-plum">
              Word {currentIndex + 1} / {deck.length}
            </span>
            {timed && (
              <span
                aria-live="polite"
                className="rounded-full bg-plum px-3 py-1 font-mono text-white"
              >
                {formatDurationClock(remainingSeconds)}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                stopTimer();
                setPhase("setup");
              }}
              className="min-h-11 px-2 text-muted-label hover:text-plum active:scale-95 transition cursor-pointer"
            >
              Quit
            </button>
          </div>

          <div
            key={activeItem?.id || currentIndex}
            className={`py-8 ${
              swipeDirection === "next" ? "animate-card-next" : "animate-card-prev"
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-label mb-3">
              Is this a real English word?
            </p>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-body-dark select-none">
              {activeItem?.word}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleAnswer(true)}
              className="imlaa-btn-primary min-h-12 gap-2 text-sm sm:text-base font-bold"
            >
              <HiCheckCircle className="h-5 w-5" aria-hidden="true" />
              <span>Yes, English (Y)</span>
            </button>
            <button
              type="button"
              onClick={() => handleAnswer(false)}
              className="imlaa-btn-secondary min-h-12 gap-2 text-sm sm:text-base font-bold"
            >
              <HiXCircle className="h-5 w-5 text-plum" aria-hidden="true" />
              <span>Not English (N)</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl py-2 space-y-4">
      <section aria-label="Session feedback" className="theme-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-plum/10 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-plum">Session Complete</p>
            <h2 className="text-2xl font-black text-body-dark">
              {summary.accuracy}% Accuracy
            </h2>
            <p className="text-xs text-muted-label">
              Finished in {formatDurationClock(elapsedSeconds)} · {INTENSITY_PRESETS[intensity].label} intensity
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleStart}
              className="imlaa-btn-primary min-h-11 gap-1.5 px-4 text-xs sm:text-sm font-bold"
            >
              <HiArrowPath className="h-4 w-4" aria-hidden="true" />
              <span>New Random Set</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase("setup")}
              className="imlaa-btn-secondary min-h-11 px-4 text-xs sm:text-sm font-bold"
            >
              Change Settings
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Correct</p>
            <p className="mt-1 text-3xl font-black text-emerald-800">{summary.correctCount}</p>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-800">Incorrect</p>
            <p className="mt-1 text-3xl font-black text-rose-800">{summary.incorrectCount}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-label">
            Word Breakdown (Temporary Session Review)
          </h3>
          <ul className="grid gap-2 sm:grid-cols-2 max-h-80 overflow-y-auto pr-1">
            {summary.reviewItems.map((item) => (
              <li
                key={item.id}
                className={`rounded-xl border p-3 flex items-center justify-between gap-2 text-xs ${
                  item.isCorrect
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-rose-800"
                }`}
              >
                <div>
                  <p className="font-bold text-sm">{item.word}</p>
                  <p className="opacity-85">
                    {item.isEnglish ? "Real English word" : "Confusable pseudoword"}
                  </p>
                </div>
                <span className="font-bold uppercase">
                  {item.isCorrect ? "Correct" : item.userSaysEnglish === null ? "Timed out" : "Missed"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
