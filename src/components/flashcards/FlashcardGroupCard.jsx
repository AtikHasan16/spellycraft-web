/**
 * Flashcard corpus card (src/components/flashcards/FlashcardGroupCard.jsx)
 * Inspired by clean category cards with top-right launch icon and bottom progress bar.
 */
import { HiArrowUpRight } from "react-icons/hi2";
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
            <h3 className="text-sm font-bold sm:text-base text-body-dark leading-snug truncate">
              {group.title}
            </h3>
            <span className="text-[11px] text-muted-label">
              {group.wordsCount} words · {summary.knew} known
            </span>
          </div>

          {group.part !== "Mistakes" && (
            <button
              type="button"
              disabled={!group.wordsCount}
              onClick={() => onStartDrill(group, false)}
              aria-label={`Study ${group.title}`}
              title={`Study ${group.title}`}
              className="inline-flex sm:hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-plum/20 text-body-dark hover:bg-plum hover:text-white hover:border-plum transition cursor-pointer disabled:opacity-40"
            >
              <HiArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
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
          <span className="font-mono text-[11px] text-muted-label shrink-0">
            {group.percent}%
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 pt-1 border-t border-plum/10">
          {group.hasMistakes ? (
            <button
              type="button"
              onClick={() => onStartDrill(group, true)}
              className="min-h-11 flex-1 whitespace-nowrap rounded-xl border border-rose-300 px-1.5 sm:px-3 text-[10px] sm:text-[13px] font-semibold text-rose-700 hover:bg-rose-50 transition cursor-pointer"
              aria-label={`View mistakes in ${group.title}`}
              title={`View mistakes in ${group.title}`}
            >
              Mistakes ({group.mistakesCount})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onStartQuiz(group)}
              className="min-h-11 flex-1 whitespace-nowrap rounded-xl border border-plum/20 px-1.5 sm:px-3 text-[10px] sm:text-[13px] font-bold text-body-dark hover:bg-plum/10 transition cursor-pointer"
            >
              Quiz
            </button>
          )}

          {group.part !== "Mistakes" && (
            <button
              type="button"
              disabled={!group.wordsCount}
              onClick={() => onStartDrill(group, false)}
              className="min-h-11 flex-1 whitespace-nowrap rounded-xl bg-plum px-1.5 sm:px-3.5 text-[10px] sm:text-[13px] font-bold text-white hover:bg-plum-hover transition cursor-pointer disabled:opacity-40"
            >
              Study
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
