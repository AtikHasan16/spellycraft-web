/**
 * Flashcard corpus card (src/components/flashcards/FlashcardGroupCard.jsx)
 * Inspired by clean category cards with top-right launch icon and bottom progress bar.
 */
import { getFlashcardMasterySummary } from "../../utils/flashcardMastery";

export default function FlashcardGroupCard({
  group,
  masteryRecords,
  userName,
  isAdmin,
  onStartDrill,
  onStartQuiz,
}) {
  const summary = getFlashcardMasterySummary(masteryRecords, group.title);
  const uploader = group.uploaderName || userName || (isAdmin ? "Admin" : "You");
  const subtitle =
    group.part === "Uploaded"
      ? `Uploaded by ${uploader} · ${group.wordsCount} words`
      : group.description || `${group.wordsCount} words`;

  return (
    <article className="theme-card rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between gap-3 hover:shadow-md hover:border-plum/35 transition-all duration-200">
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-bold text-base text-body-dark leading-snug truncate">
              {group.title}
            </h3>
            <span className="text-xs text-muted-label">
              {group.wordsCount} words · {summary.knew} known
            </span>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-muted-label leading-snug line-clamp-2">
          {subtitle}
        </p>
      </div>

      <div className="space-y-2.5 pt-1">
        <div className="flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-plum/10">
            <div
              className="h-full rounded-full bg-plum-accent transition-all duration-500"
              style={{ width: `${group.percent}%` }}
            />
          </div>
          <span className="font-mono text-xs text-muted-label shrink-0">
            {group.percent}%
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 pt-1 border-t border-plum/10">
          {group.hasMistakes ? (
            <button
              type="button"
              onClick={() => onStartDrill(group, true)}
              className="imlaa-btn-secondary min-h-11 flex-1 whitespace-nowrap rounded-xl border-rose-300 px-2 sm:px-3 py-2 text-xs sm:text-sm font-semibold text-rose-700 hover:bg-rose-50"
              aria-label={`View mistakes in ${group.title}`}
              title={`View mistakes in ${group.title}`}
            >
              Mistakes ({group.mistakesCount})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onStartQuiz(group)}
              className="imlaa-btn-secondary min-h-11 flex-1 whitespace-nowrap rounded-xl px-2 sm:px-3 py-2 text-xs sm:text-sm font-bold"
            >
              Quiz
            </button>
          )}

          {group.part !== "Mistakes" && (
            <button
              type="button"
              disabled={!group.wordsCount}
              onClick={() => onStartDrill(group, false)}
              className="imlaa-btn-primary min-h-11 flex-1 whitespace-nowrap rounded-xl px-2 sm:px-3.5 py-2 text-xs sm:text-sm font-bold"
            >
              Study
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
