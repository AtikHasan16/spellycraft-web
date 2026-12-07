/**
 * Flashcard drill surface (src/components/flashcards/FlashcardDrillView.jsx)
 * Owns only the drill presentation: progress, flip card, rating buttons,
 * and previous/next controls. Persistence stays in FlashcardPage.
 */
import { useRef } from "react";
import {
  HiArrowLeft,
  HiChevronLeft,
  HiChevronRight,
  HiLanguage,
  HiSpeakerWave,
} from "react-icons/hi2";
import AudioEqualizer from "../AudioEqualizer";
import { SkeletonDrillCard } from "../Skeletons";
import { getVocabularyMeaning } from "../../utils/meaningLanguages";

export default function FlashcardDrillView({
  currentWord,
  currentIndex,
  totalWords,
  isFlipped,
  slideDirection,
  isSpeaking,
  loading,
  selectedGroup,
  languageCode,
  languageLabel,
  generationInProgress,
  hasAnsweredCurrent,
  onBack,
  onFlip,
  onSpeak,
  onRate,
  onGenerate,
  onPrev,
  onNext,
}) {
  const meaning = currentWord ? getVocabularyMeaning(currentWord, languageCode) : "";
  const touchStartXRef = useRef(null);

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    const startX = touchStartXRef.current;
    touchStartXRef.current = null;
    const endX = e.changedTouches?.[0]?.clientX ?? null;
    if (startX == null || endX == null) return;
    const deltaX = endX - startX;
    if (Math.abs(deltaX) < 48) return;
    if (deltaX < 0) onNext();
    else onPrev();
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center space-y-6">
      <div className="w-full flex items-center justify-between text-base px-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center space-x-2 text-plum hover:text-plum-hover font-semibold cursor-pointer"
        >
          <HiArrowLeft className="w-5 h-5" />
          <span>Back to Sets</span>
        </button>

        {selectedGroup && (
          <span className="imlaa-badge text-xs sm:text-sm">{selectedGroup.title}</span>
        )}
      </div>

      {loading ? (
        <SkeletonDrillCard />
      ) : !currentWord ? (
        <div className="imlaa-card w-full p-12 text-center space-y-4">
          <div className="text-2xl font-bold text-body-dark">No words in this drill</div>
          <button type="button" onClick={onBack} className="imlaa-btn-primary text-base">
            Choose Another Topic
          </button>
        </div>
      ) : (
        <div className="w-full flex flex-col space-y-5">
          <div className="w-full flex items-center justify-between px-1">
            <span className="text-base font-bold text-body-dark bg-white px-3.5 py-1.5 rounded-xl border border-plum/20 shadow-xs">
              Card <span className="text-plum">{currentIndex + 1}</span> of {totalWords}
            </span>

            <div className="flex items-center space-x-1.5 text-xs text-muted-label">
              <HiLanguage className="w-4 h-4 text-plum" />
              <span className="font-semibold text-body-dark">{languageLabel}</span>
            </div>
          </div>

          <div className="relative">
            {/* Subtle layered deck cards behind active card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-2 bottom-0 -rotate-2 rounded-3xl border border-plum/15 bg-plum-light/60"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-2 bottom-0 rotate-2 rounded-3xl border border-plum/15 bg-plum-light/40"
            />

          <div
            key={currentIndex}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`relative imlaa-flip-card-container ${
              slideDirection === "next" ? "animate-card-next" : "animate-card-prev"
            }`}
          >
            <div className={`imlaa-flip-card-inner ${isFlipped ? "is-flipped" : ""}`}>
              {/* FRONT FACE: prompt, pronunciation, flip affordance */}
              <div
                onClick={() => onFlip(true)}
                className="imlaa-flip-face imlaa-card p-5 sm:p-7 text-center border border-plum/20 shadow-lg flex flex-col justify-between cursor-pointer min-h-64 sm:min-h-95"
              >
                <div className="flex items-center justify-between text-[11px] text-muted-label uppercase tracking-wider">
                  <span>Word Recall</span>
                  <span className="text-plum">Tap or Space to flip</span>
                </div>

                <div className="flex flex-col items-center space-y-2.5 sm:space-y-4 my-auto">
                  <h2 className="text-2xl sm:text-5xl text-body-dark tracking-tight">
                    {currentWord.word}
                  </h2>
                  <span className="text-base sm:text-lg text-plum italic">
                    {currentWord.pos || "Lexeme"}
                  </span>

                  <div className="mt-2 flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSpeak();
                      }}
                      className="w-11 h-11 rounded-full bg-plum/10 hover:bg-plum hover:text-white text-plum flex items-center justify-center transition cursor-pointer active:scale-95"
                      title="Listen to pronunciation"
                      aria-label="Listen to pronunciation"
                    >
                      <HiSpeakerWave
                        className={`w-5 h-5 ${isSpeaking ? "animate-pulse" : ""}`}
                      />
                    </button>
                    <AudioEqualizer isPlaying={isSpeaking} />
                  </div>
                </div>

                <div className="pt-3 border-t border-plum/10">
                  <span className="text-xs sm:text-sm text-plum hover:underline">
                    Tap card to reveal meaning &rarr;
                  </span>
                </div>
              </div>

              {/* BACK FACE: meaning, generation actions, and self-assessment */}
              <div className="imlaa-flip-face imlaa-flip-face-back imlaa-card flex min-h-0 flex-col overflow-hidden border border-plum-border/70 bg-white p-3 text-left shadow-sm sm:p-4">
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-plum-border/40 pb-3">
                  <div className="min-w-0">
                    <h3 className="text-2xl font-bold text-body-dark wrap-anywhere">
                      {currentWord.word}
                    </h3>
                    <span className="text-sm font-medium italic text-muted-label">
                      {currentWord.pos || "Lexeme"}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <AudioEqualizer isPlaying={isSpeaking} />
                    <button
                      type="button"
                      onClick={() => onSpeak()}
                      aria-label="Listen to pronunciation"
                      className="flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-plum-light text-plum transition-colors duration-150 hover:bg-plum hover:text-white focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-plum active:bg-plum-hover"
                    >
                      <HiSpeakerWave
                        className={`h-5 w-5 ${isSpeaking ? "animate-pulse" : ""}`}
                      />
                    </button>
                  </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto py-4 ">
                  <div className="flex flex-col gap-4">
                    <section>
                      <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-label">
                        Meaning ({languageLabel})
                      </div>
                      <div className="flex flex-col items-start gap-2">
                        <div className="text-xl font-bold">
                          {!["en", "bn"].includes(languageCode) && !meaning && (
                            <button
                              type="button"
                              onClick={() => onGenerate("meaning")}
                              disabled={generationInProgress?.id === currentWord.id}
                              className=" btn *:inline-flex items-center gap-1.5 rounded-xl border border-plum/20 bg-plum-light px-3 text-sm font-semibold text-plum transition-colors duration-150 hover:bg-plum/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum disabled:cursor-wait disabled:opacity-60 "
                            >
                              {generationInProgress?.id === currentWord.id &&
                              generationInProgress.type === "meaning"
                                ? "Generating meaning..."
                                : "Generate meaning"}
                            </button>
                          )}{" "}
                          <span className="text-xl font-bold text-body-dark">
                            {meaning || `No ${languageLabel} meaning yet.`}
                          </span>
                        </div>
                      </div>
                    </section>
                    {/* definition */}
                    {(currentWord.definition || languageCode !== "en") && (
                      <section>
                        <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-label">
                          Definition (English)
                        </div>
                        <div className="text-base font-medium">
                          {!currentWord.definition && (
                            <button
                              type="button"
                              onClick={() => onGenerate("definition")}
                              disabled={generationInProgress?.id === currentWord.id}
                              className=" btn *:inline-flex items-center gap-1.5 rounded-xl border border-plum/20 bg-plum-light px-3 text-sm font-semibold text-plum transition-colors duration-150 hover:bg-plum/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum disabled:cursor-wait disabled:opacity-60 "
                            >
                              {generationInProgress?.id === currentWord.id &&
                              generationInProgress.type === "definition"
                                ? "Generating definition..."
                                : "Generate definition"}
                            </button>
                          )}{" "}
                          <span className="text-base font-medium text-body-dark px-3 py-2">
                            {currentWord.definition ||
                              "No English definition generated yet."}
                          </span>
                        </div>
                      </section>
                    )}

                    {currentWord.synonyms?.length > 0 && (
                      <section>
                        <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-label">
                          Synonyms
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {currentWord.synonyms.map((syn, idx) => (
                            <span
                              key={idx}
                              className="rounded-full bg-plum-light px-2.5 py-1 text-sm font-medium  text-plum"
                            >
                              {syn}
                            </span>
                          ))}
                        </div>
                      </section>
                    )}

                    {currentWord.exampleUsage && (
                      <blockquote className="rounded-r-lg border-l-2 border-plum bg-plum-light px-3 py-2">
                        <p className="text-base font-medium italic leading-relaxed text-body-dark">
                          "{currentWord.exampleUsage}"
                        </p>
                      </blockquote>
                    )}
                  </div>
                  <div />
                </div>

                <div className="shrink-0 border-t border-plum-border/50 pt-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
                  <div className="mb-2 text-center text-xs font-medium text-muted-label">
                    How well did you know this word?
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      disabled={hasAnsweredCurrent}
                      onClick={() => onRate("unknown")}
                      className="flex btn flex-col items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-1.5 py-2 text-rose-700 transition-colors duration-150 hover:bg-rose-100 active:bg-rose-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="text-center text-xs font-bold sm:text-sm">
                        Unknown
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={hasAnsweredCurrent}
                      onClick={() => onRate("forgot")}
                      className="flex btn flex-col items-center justify-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-1.5 py-2 text-amber-700 transition-colors duration-150 hover:bg-amber-100 active:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="text-center text-xs font-bold sm:text-sm">
                        Forgot
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={hasAnsweredCurrent}
                      onClick={() => onRate("knew")}
                      className="flex btn flex-col items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-1.5 py-2 text-emerald-700 transition-colors duration-150 hover:bg-emerald-100 active:bg-emerald-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="text-center text-xs font-bold sm:text-sm">
                        I Knew It
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2 w-full">
            <button
              type="button"
              onClick={onPrev}
              disabled={currentIndex === 0}
              aria-label="Previous word"
              className="imlaa-btn-secondary h-11 w-11 rounded-full p-0 flex items-center justify-center disabled:opacity-40"
            >
              <HiChevronLeft className="w-5 h-5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onFlip(!isFlipped)}
              className="imlaa-btn-secondary min-h-11 rounded-full px-5 text-xs sm:text-sm flex items-center justify-center"
            >
              {isFlipped ? "Flip to Word" : "Flip to Meaning"}
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={!hasAnsweredCurrent}
              aria-label={currentIndex === totalWords - 1 ? "Finish Drill" : "Next Word"}
              className="imlaa-btn-primary h-11 w-11 rounded-full p-0 flex items-center justify-center disabled:opacity-40"
            >
              <HiChevronRight className="w-5 h-5 shrink-0" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
