import { useCallback, useEffect, useRef, useState } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";

/**
 * Scrollbar-free horizontal category filter bar with left/right step arrows.
 * Shared across Flashcards, Spelling, and Grammar so mobile & desktop stay uniform.
 */
export default function CategoryFilterBar({
  items = [],
  activeId,
  onSelect,
  guideTarget,
  ariaLabel = "Categories",
}) {
  const scrollerRef = useRef(null);
  const [scrollState, setScrollState] = useState({ left: false, right: false });

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setScrollState({
      left: el.scrollLeft > 4,
      right: maxScroll > 4 && el.scrollLeft < maxScroll - 4,
    });
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollerRef.current;
    if (!el) return undefined;

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateScrollState) : null;
    ro?.observe(el);
    window.addEventListener("resize", updateScrollState);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateScrollState);
    };
  }, [items.length, updateScrollState]);

  const scrollByAmount = (delta) => {
    scrollerRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  const hasOverflow = scrollState.left || scrollState.right;

  return (
    <div data-guide-target={guideTarget} className="flex items-center gap-1.5">
      {hasOverflow && (
        <button
          type="button"
          onClick={() => scrollByAmount(-180)}
          disabled={!scrollState.left}
          aria-label={`Scroll ${ariaLabel} left`}
          className="imlaa-btn-secondary shrink-0 min-h-11 min-w-10 rounded-xl p-0 disabled:opacity-35 disabled:cursor-not-allowed"
        >
          <HiChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      <div
        ref={scrollerRef}
        onScroll={updateScrollState}
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-1 min-w-0 items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-0.5"
      >
        {items.map((item) => {
          const isSelected = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelect(item.id)}
              className={`imlaa-tab-btn shrink-0 min-h-11 rounded-xl inline-flex items-center gap-2 text-xs sm:text-sm ${
                isSelected ? "active" : ""
              }`}
            >
              <span>{item.label}</span>
              {item.count !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    isSelected ? "bg-white/20 text-white" : "bg-plum/10 text-plum"
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {hasOverflow && (
        <button
          type="button"
          onClick={() => scrollByAmount(180)}
          disabled={!scrollState.right}
          aria-label={`Scroll ${ariaLabel} right`}
          className="imlaa-btn-secondary shrink-0 min-h-11 min-w-10 rounded-xl p-0 disabled:opacity-35 disabled:cursor-not-allowed"
        >
          <HiChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
