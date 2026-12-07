/**
 * Flashcard corpus browser (src/components/flashcards/FlashcardSetsView.jsx)
 * Renders pill category tabs, compact 2-up/3-up category cards, and pagination.
 */
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import FlashcardGroupCard from "./FlashcardGroupCard";

export default function FlashcardSetsView({
  parts,
  activePart,
  onPartChange,
  groups,
  totalPages,
  currentPage,
  onPrevPage,
  onNextPage,
  masteryRecords,
  userName,
  isAdmin,
  onStartDrill,
  onStartQuiz,
}) {
  return (
    <div className="flex flex-col space-y-4 sm:space-y-6">
      <div
        data-guide-target="flashcard-parts"
        className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
      >
        {parts.map((part) => {
          const active = activePart === part;
          return (
            <button
              key={part}
              type="button"
              onClick={() => onPartChange(part)}
              className={`shrink-0 min-h-11 rounded-full px-4 text-xs sm:text-sm transition cursor-pointer ${
                active
                  ? "bg-plum text-white shadow-xs"
                  : "theme-card-soft text-body-dark hover:border-plum/40 hover:text-plum"
              }`}
            >
              {part}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-sm sm:text-base text-body-dark">Categories</h2>
        <span className="text-xs text-muted-label">{groups.length} decks</span>
      </div>

      <div
        key={activePart}
        data-guide-target="flashcard-sets"
        className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 animate-tab-enter"
      >
        {groups.length === 0 ? (
          <p className="imlaa-card col-span-2 lg:col-span-3 p-6 text-center text-muted-label">
            {activePart === "Mistakes"
              ? "No words need review right now. Incorrect and forgotten answers will appear here."
              : "No vocabulary sets are available in this tab yet."}
          </p>
        ) : (
          groups.map((group) => (
            <FlashcardGroupCard
              key={group.id}
              group={group}
              masteryRecords={masteryRecords}
              userName={userName}
              isAdmin={isAdmin}
              onStartDrill={onStartDrill}
              onStartQuiz={onStartQuiz}
            />
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-4">
          <button
            type="button"
            onClick={onPrevPage}
            disabled={currentPage === 0}
            className="imlaa-btn-secondary min-h-11 min-w-11 p-2 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Previous page"
          >
            <HiChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm text-body-dark px-3">
            Page {currentPage + 1} of {totalPages}
          </span>
          <button
            type="button"
            onClick={onNextPage}
            disabled={currentPage === totalPages - 1}
            className="imlaa-btn-secondary min-h-11 min-w-11 p-2 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Next page"
          >
            <HiChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
