import { useMemo } from "react";
import {
  HiArrowPath,
  HiArrowTopRightOnSquare,
  HiBolt,
  HiCheckCircle,
  HiChevronLeft,
  HiChevronRight,
  HiMagnifyingGlassMinus,
  HiMagnifyingGlassPlus,
  HiPlay,
  HiStop,
  HiViewColumns,
} from "react-icons/hi2";
import {
  clampReadingZoom,
  DEFAULT_READING_ZOOM,
  MAX_READING_ZOOM,
  MIN_READING_ZOOM,
} from "../../utils/readingPassageStorage";
import {
  buildChunkRanges,
  formatDurationClock,
  tokenizeParagraphWords,
} from "../../utils/readingSpeed";

const PASS_STEPS = [
  {
    step: 1,
    shortLabel: "1. Untimed Read",
    hint: "Read naturally from start to finish. Click any slow word to add it on the right.",
  },
  {
    step: 2,
    shortLabel: "2. Vocab Unlock",
    hint: "Review meanings, synonyms, and antonyms on the right (~30s) before Speed Glide.",
  },
  {
    step: 3,
    shortLabel: "3. Speed Glide",
    hint: "Re-read smoothly across 3-word groups before the relative IELTS timer finishes.",
  },
];

export default function ReadingPassageView({
  passage,
  loadingPassage,
  selectedParagraphIndex,
  onSelectParagraph,
  activePass,
  onChangePass,
  selectedWordsMap,
  onToggleWord,
  minutes,
  targetWpm,
  activeWordCount,
  glideTotalSeconds,
  glideRemainingSeconds,
  glideRunning,
  glideCompletedStats,
  pacerEnabled,
  onTogglePacer,
  readingZoom = DEFAULT_READING_ZOOM,
  onChangeZoom,
  activeChunkIndex,
  onStartGlide,
  onCompleteGlideEarly,
  onResetSession,
  onOpenSetup,
  rightSidebarOpen = true,
  onToggleRightSidebar,
}) {
  const visibleParagraphs = useMemo(() => {
    if (!passage?.paragraphs?.length) return [];
    if (selectedParagraphIndex === "all") {
      return passage.paragraphs.map((text, idx) => ({ index: idx, text }));
    }
    const text = passage.paragraphs[selectedParagraphIndex];
    return text ? [{ index: selectedParagraphIndex, text }] : [];
  }, [passage, selectedParagraphIndex]);

  const tokenizedParagraphs = useMemo(() => {
    return visibleParagraphs.reduce(
      (acc, { index, text }) => {
        const offset = acc.offset;
        const tokens = tokenizeParagraphWords(text).map((token) =>
          token.isSelectable
            ? { ...token, globalWordIndex: offset + token.wordIndex }
            : { ...token, globalWordIndex: -1 },
        );
        const selectableCount = tokens.filter((t) => t.isSelectable).length;
        return {
          offset: offset + selectableCount,
          items: [...acc.items, { index, tokens }],
        };
      },
      { offset: 0, items: [] },
    ).items;
  }, [visibleParagraphs]);

  const allTokensFlat = useMemo(
    () =>
      tokenizedParagraphs.flatMap(({ tokens }) =>
        tokens.map((t) => (t.isSelectable ? { ...t, wordIndex: t.globalWordIndex } : t)),
      ),
    [tokenizedParagraphs],
  );

  const chunks = useMemo(() => buildChunkRanges(allTokensFlat, 3), [allTokensFlat]);
  const activeChunk =
    glideRunning && pacerEnabled && chunks.length > 0
      ? chunks[Math.min(activeChunkIndex, chunks.length - 1)]
      : null;

  const activePassMeta = PASS_STEPS.find((item) => item.step === activePass) || PASS_STEPS[0];
  const totalParagraphs = passage?.paragraphs?.length || 0;
  const currentNumericParagraph =
    typeof selectedParagraphIndex === "number" ? selectedParagraphIndex : 0;
  const safeZoom = clampReadingZoom(readingZoom);

  if (!passage) {
    return (
      <section
        data-guide-target="passage-pane"
        className="theme-card rounded-2xl p-6 lg:h-full flex flex-col items-center justify-center text-center gap-3"
      >
        <p className="text-base font-semibold text-body-dark">
          {loadingPassage
            ? "Loading your 3-minute IELTS reading passage..."
            : "Use Setup & Source on the right to load a Wikipedia, Science, or pasted passage."}
        </p>
        {!loadingPassage && (
          <button
            type="button"
            onClick={onOpenSetup}
            className="imlaa-btn-primary min-h-11 px-4 text-sm font-bold"
          >
            Open Setup &amp; Source
          </button>
        )}
      </section>
    );
  }

  return (
    <section
      data-guide-target="passage-pane"
      aria-label="Reading passage workspace"
      className="theme-card rounded-2xl p-4 sm:p-5 flex flex-col gap-3 lg:h-full lg:min-h-0"
    >
      {/* Top Strip: 3-Pass Stepper + Paragraph Scope + Config Summary */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-plum/10 pb-2.5">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="3-Pass Speed Builder Steps">
          {PASS_STEPS.map(({ step, shortLabel }) => {
            const isCurrent = activePass === step;
            return (
              <button
                key={step}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => onChangePass(step)}
                className={`min-h-11 rounded-xl px-3 text-xs font-bold transition cursor-pointer border ${
                  isCurrent
                    ? "bg-plum text-white border-plum shadow-xs"
                    : "border-plum/20 bg-plum-light/40 text-body-dark hover:bg-plum/10"
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {totalParagraphs > 1 && (
            <div className="flex flex-wrap items-center gap-1" aria-label="Paragraph selector">
              <button
                type="button"
                disabled={selectedParagraphIndex === "all" || currentNumericParagraph <= 0}
                onClick={() => onSelectParagraph(Math.max(0, currentNumericParagraph - 1))}
                aria-label="Previous paragraph"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-plum/20 text-body-dark hover:bg-plum/10 disabled:opacity-40 cursor-pointer"
              >
                <HiChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              {passage.paragraphs.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectParagraph(idx)}
                  className={`min-h-11 min-w-11 rounded-xl px-2 text-xs font-bold transition cursor-pointer ${
                    selectedParagraphIndex === idx
                      ? "bg-plum text-white"
                      : "border border-plum/20 text-body-dark hover:bg-plum/10"
                  }`}
                >
                  ¶{idx + 1}
                </button>
              ))}
              <button
                type="button"
                disabled={
                  selectedParagraphIndex === "all" ||
                  currentNumericParagraph >= totalParagraphs - 1
                }
                onClick={() =>
                  onSelectParagraph(Math.min(totalParagraphs - 1, currentNumericParagraph + 1))
                }
                aria-label="Next paragraph"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-plum/20 text-body-dark hover:bg-plum/10 disabled:opacity-40 cursor-pointer"
              >
                <HiChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSelectParagraph("all")}
                className={`min-h-11 rounded-xl px-2.5 text-xs font-bold transition cursor-pointer ${
                  selectedParagraphIndex === "all"
                    ? "bg-plum text-white"
                    : "border border-plum/20 text-body-dark hover:bg-plum/10"
                }`}
              >
                All ({totalParagraphs})
              </button>
            </div>
          )}

          <div
            role="group"
            aria-label="Reading area zoom"
            className="inline-flex items-center rounded-xl border border-plum/20 p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeZoom?.(clampReadingZoom(safeZoom - 10))}
              disabled={safeZoom <= MIN_READING_ZOOM}
              aria-label="Zoom out reading text"
              title="Zoom out"
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-body-dark hover:bg-plum/10 disabled:opacity-35 cursor-pointer"
            >
              <HiMagnifyingGlassMinus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onChangeZoom?.(DEFAULT_READING_ZOOM)}
              aria-label={`Reset reading zoom (currently ${safeZoom}%)`}
              title="Reset zoom to 100%"
              className="min-h-10 px-2 font-mono text-xs font-bold text-body-dark hover:bg-plum/10 rounded-lg cursor-pointer"
            >
              {safeZoom}%
            </button>
            <button
              type="button"
              onClick={() => onChangeZoom?.(clampReadingZoom(safeZoom + 10))}
              disabled={safeZoom >= MAX_READING_ZOOM}
              aria-label="Zoom in reading text"
              title="Zoom in"
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-body-dark hover:bg-plum/10 disabled:opacity-35 cursor-pointer"
            >
              <HiMagnifyingGlassPlus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenSetup}
            title="Adjust duration, WPM, or passage source on the right"
            className="min-h-11 rounded-full bg-plum-light px-3 text-xs font-bold text-plum hover:bg-plum/15 cursor-pointer"
          >
            {activeWordCount}w · {formatDurationClock(glideTotalSeconds)} @ {targetWpm} WPM ({minutes}m)
          </button>

          {onToggleRightSidebar && (
            <button
              type="button"
              onClick={onToggleRightSidebar}
              aria-expanded={rightSidebarOpen}
              aria-label={rightSidebarOpen ? "Hide reading tools sidebar" : "Show reading tools sidebar"}
              title={rightSidebarOpen ? "Hide sidebar" : "Show sidebar"}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold transition cursor-pointer ${
                rightSidebarOpen
                  ? "border-plum/20 text-body-dark hover:bg-plum/10"
                  : "border-plum bg-plum text-white shadow-xs"
              }`}
            >
              <HiViewColumns className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{rightSidebarOpen ? "Hide panel" : "Show panel"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Article Header + Pass Cue */}
      <header className="shrink-0 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-plum">
              {passage.sourceLabel}
            </span>
            <span className="text-xs text-muted-label">· {activePassMeta.hint}</span>
          </div>
          <h2 className="mt-0.5 text-lg sm:text-xl font-bold text-body-dark leading-snug truncate">
            {passage.title}
          </h2>
        </div>

        {passage.sourceUrl && (
          <a
            href={passage.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-plum/20 px-3 text-xs font-semibold text-plum hover:bg-plum/10 shrink-0"
          >
            <span>Source</span>
            <HiArrowTopRightOnSquare className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </header>

      {/* Pass 3 Timer & Pacer Bar */}
      {activePass === 3 && (
        <div
          aria-live="polite"
          className="theme-card-accent shrink-0 flex flex-wrap items-center justify-between gap-3 rounded-xl px-3.5 py-2.5"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-plum px-3.5 py-1.5 text-center text-white shadow-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider opacity-85">
                Speed Glide
              </p>
              <p className="font-mono text-xl font-black">
                {formatDurationClock(glideRemainingSeconds)}
              </p>
            </div>
            <label className="inline-flex min-h-11 items-center gap-2 text-xs font-medium text-body-dark cursor-pointer">
              <input
                type="checkbox"
                checked={pacerEnabled}
                onChange={onTogglePacer}
                className="checkbox checkbox-sm accent-plum"
              />
              <span>3-word eye-glide pacer ({targetWpm} WPM)</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!glideRunning ? (
              <button
                type="button"
                onClick={onStartGlide}
                className="imlaa-btn-primary min-h-11 gap-2 px-4 text-xs font-bold"
              >
                <HiPlay className="h-4 w-4" aria-hidden="true" />
                <span>{glideCompletedStats ? "Re-run Speed Glide" : "Start Speed Glide"}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onCompleteGlideEarly}
                  className="imlaa-btn-primary min-h-11 gap-1.5 px-4 text-xs font-bold"
                >
                  <HiCheckCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Finish Read</span>
                </button>
                <button
                  type="button"
                  onClick={onResetSession}
                  className="imlaa-btn-secondary min-h-11 gap-1.5 px-3 text-xs font-semibold"
                >
                  <HiStop className="h-4 w-4" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Pass 3 Completion Summary */}
      {activePass === 3 && glideCompletedStats && (
        <div className="shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-emerald-900">
              Speed Glide Complete — {glideCompletedStats.achievedWpm} WPM
            </p>
            <p className="text-xs text-emerald-800">
              Read {glideCompletedStats.words} words in{" "}
              {formatDurationClock(glideCompletedStats.elapsedSeconds)}.
              {glideCompletedStats.achievedWpm >= 200
                ? " IELTS 200+ WPM target met!"
                : " Glide again to push past 200 WPM."}
            </p>
          </div>
          <button
            type="button"
            onClick={onStartGlide}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
          >
            <HiArrowPath className="h-4 w-4" aria-hidden="true" />
            <span>Glide Again</span>
          </button>
        </div>
      )}

      {/* Internal-Scroll Prose Body (fits cleanly above the fold on desktop) */}
      <div
        className="font-reading lg:flex-1 lg:min-h-0 lg:overflow-y-auto pr-1 space-y-4 text-body-dark transition-[font-size] duration-150"
        style={{ fontSize: `${(1.125 * safeZoom) / 100}rem`, lineHeight: 1.85 }}
      >
        {tokenizedParagraphs.map(({ index, tokens }) => (
          <p key={index} className="leading-loose">
            <span className="mr-2 inline-block rounded-md bg-plum-light px-2 py-0.5 text-xs font-bold text-plum align-middle">
              ¶ {index + 1}
            </span>
            {tokens.map((token) => {
              const isSelected = Boolean(selectedWordsMap[token.normalizedWord]);
              const isPaced =
                activeChunk &&
                token.isSelectable &&
                token.globalWordIndex >= activeChunk.startWordIndex &&
                token.globalWordIndex <= activeChunk.endWordIndex;

              if (!token.isSelectable) {
                return <span key={token.tokenIndex}>{token.raw} </span>;
              }

              return (
                <span key={token.tokenIndex}>
                  {token.leading}
                  <button
                    type="button"
                    onClick={() => onToggleWord(token)}
                    aria-pressed={isSelected}
                    title={
                      isSelected
                        ? `Remove "${token.cleanWord}" from vocabulary panel`
                        : `Select "${token.cleanWord}" for Pass 2 vocabulary unlock`
                    }
                    className={`inline rounded-md px-1 py-0.5 text-left transition cursor-pointer focus-visible:outline-2 focus-visible:outline-plum ${
                      isPaced
                        ? "bg-plum text-white font-semibold shadow-xs"
                        : isSelected
                          ? "bg-plum/15 text-plum font-semibold ring-1 ring-plum/35"
                          : "hover:bg-plum/10"
                    }`}
                  >
                    {token.core}
                  </button>
                  {token.trailing}{" "}
                </span>
              );
            })}
          </p>
        ))}
      </div>

      {/* Pinned Bottom Pass Footer */}
      <div
        data-guide-target="pass-action"
        className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-t border-plum/10 pt-2.5"
      >
        <p className="text-xs text-muted-label">
          Click slow words in Pass 1 · Check right panel in Pass 2 · Glide in Pass 3.
        </p>
        <div className="flex flex-wrap gap-2">
          {activePass === 1 && (
            <button
              type="button"
              onClick={() => onChangePass(2)}
              className="imlaa-btn-primary min-h-11 px-4 text-xs font-bold"
            >
              Proceed to Pass 2 (Vocab Unlock)
            </button>
          )}
          {activePass === 2 && (
            <button
              type="button"
              onClick={() => {
                onChangePass(3);
                onStartGlide();
              }}
              className="imlaa-btn-primary min-h-11 gap-1.5 px-4 text-xs font-bold"
            >
              <HiBolt className="h-4 w-4" aria-hidden="true" />
              <span>Start Pass 3 Speed Glide ({formatDurationClock(glideTotalSeconds)})</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
