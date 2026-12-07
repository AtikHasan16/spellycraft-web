import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  HiArrowLeft,
  HiArrowRight,
  HiCheck,
  HiXMark,
} from "react-icons/hi2";

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function computeCardLayout(rect, viewportWidth, viewportHeight, cardWidth, cardHeight) {
  const gap = 16;
  const margin = 12;

  if (!rect) {
    return {
      left: Math.round((viewportWidth - cardWidth) / 2),
      top: Math.round((viewportHeight - cardHeight) / 2),
    };
  }

  if (viewportWidth >= 1024) {
    if (rect.right + gap + cardWidth <= viewportWidth - margin) {
      return {
        left: Math.round(rect.right + gap),
        top: Math.round(clamp(rect.top, margin, viewportHeight - cardHeight - margin)),
      };
    }
    if (rect.left - gap - cardWidth >= margin) {
      return {
        left: Math.round(rect.left - gap - cardWidth),
        top: Math.round(clamp(rect.top, margin, viewportHeight - cardHeight - margin)),
      };
    }
  }

  if (rect.top - gap - cardHeight >= margin) {
    return {
      left: Math.round(clamp(rect.left, margin, viewportWidth - cardWidth - margin)),
      top: Math.round(rect.top - gap - cardHeight),
    };
  }

  if (rect.bottom + gap + cardHeight <= viewportHeight - margin) {
    return {
      left: Math.round(clamp(rect.left, margin, viewportWidth - cardWidth - margin)),
      top: Math.round(rect.bottom + gap),
    };
  }

  return {
    left: Math.round((viewportWidth - cardWidth) / 2),
    top: Math.round((viewportHeight - cardHeight) / 2),
  };
}

export default function PageFocusGuide({
  isOpen,
  onClose,
  steps = [],
  finishLabel = "Got it",
  returnFocusRef,
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState(null);
  const [cardDims, setCardDims] = useState({ width: 352, height: 260 });
  const cardRef = useRef(null);
  const nextBtnRef = useRef(null);

  const safeSteps = Array.isArray(steps) && steps.length > 0 ? steps : [];
  const step = safeSteps[stepIndex] || safeSteps[0] || null;
  const stepTarget = step?.target || "";
  const isFirst = stepIndex === 0;
  const isLast = stepIndex >= safeSteps.length - 1;
  const Icon = step?.icon;

  const finishGuide = useCallback(() => {
    setStepIndex(0);
    onClose?.();
    if (returnFocusRef?.current) {
      setTimeout(() => returnFocusRef.current?.focus(), 20);
    }
  }, [onClose, returnFocusRef]);

  useEffect(() => {
    if (!isOpen) {
      setStepIndex(0);
      return;
    }
    step?.onEnter?.();
  }, [isOpen, step]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const timer = setTimeout(() => nextBtnRef.current?.focus(), 30);

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finishGuide();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setStepIndex((prev) => Math.min(safeSteps.length - 1, prev + 1));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setStepIndex((prev) => Math.max(0, prev - 1));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, finishGuide, safeSteps.length]);

  const measureTarget = useCallback(() => {
    if (!isOpen || !stepTarget || typeof document === "undefined") {
      setTargetRect(null);
      return;
    }
    const el = document.querySelector(`[data-guide-target="${stepTarget}"]`);
    if (!el) {
      setTargetRect(null);
      return;
    }

    const raw = el.getBoundingClientRect();
    if (raw.width === 0 || raw.height === 0) {
      setTargetRect(null);
      return;
    }

    const pad = 6;
    const left = clamp(raw.left - pad, 4, window.innerWidth - 16);
    const top = clamp(raw.top - pad, 4, window.innerHeight - 16);
    const right = clamp(raw.right + pad, left + 12, window.innerWidth - 4);
    const bottom = clamp(raw.bottom + pad, top + 12, window.innerHeight - 4);

    setTargetRect({
      left,
      top,
      right,
      bottom,
      width: right - left,
      height: bottom - top,
    });
  }, [isOpen, stepTarget]);

  useLayoutEffect(() => {
    if (!isOpen || !stepTarget) return undefined;
    const el = document.querySelector(`[data-guide-target="${stepTarget}"]`);
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top < 80) {
        window.scrollTo({
          top: Math.max(0, window.scrollY + rect.top - 96),
          behavior: "smooth",
        });
      } else if (rect.bottom > window.innerHeight - 24) {
        el.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    }

    const rafId = requestAnimationFrame(measureTarget);
    const settleId = setTimeout(measureTarget, 140);

    window.addEventListener("resize", measureTarget);
    window.addEventListener("scroll", measureTarget, true);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(settleId);
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("scroll", measureTarget, true);
    };
  }, [isOpen, stepTarget, stepIndex, measureTarget]);

  useLayoutEffect(() => {
    if (!isOpen || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setCardDims({ width: rect.width, height: rect.height });
    }
  }, [isOpen, stepIndex]);

  if (!isOpen || !step || typeof document === "undefined") return null;

  const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1280;
  const viewportHeight = typeof window !== "undefined" ? window.innerHeight : 800;
  const safeCardWidth = Math.min(368, viewportWidth - 24);
  const position = computeCardLayout(
    targetRect,
    viewportWidth,
    viewportHeight,
    safeCardWidth,
    cardDims.height,
  );

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="page-focus-guide-title"
      className="fixed inset-0 z-60"
    >
      {!targetRect && (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
        />
      )}

      {targetRect && (
        <div
          aria-hidden="true"
          style={{
            left: `${targetRect.left}px`,
            top: `${targetRect.top}px`,
            width: `${targetRect.width}px`,
            height: `${targetRect.height}px`,
            boxShadow: "0 0 0 9999px rgba(15, 10, 14, 0.62)",
          }}
          className="fixed pointer-events-none rounded-2xl border-2 border-plum transition-all duration-200"
        />
      )}

      <div
        ref={cardRef}
        style={{
          left: `${position.left}px`,
          top: `${position.top}px`,
          width: `${safeCardWidth}px`,
        }}
        className="theme-card fixed z-10 rounded-2xl p-4 sm:p-5 shadow-2xl space-y-4 transition-all duration-200"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {Icon && (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-plum text-white shadow-xs">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-plum">
                {step.badge} &bull; {stepIndex + 1} of {safeSteps.length}
              </p>
              <h2
                id="page-focus-guide-title"
                className="text-base font-bold text-body-dark leading-snug"
              >
                {step.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={finishGuide}
            aria-label="Close focus guide"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-label hover:bg-plum/10 hover:text-plum cursor-pointer"
          >
            <HiXMark className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-muted-label">{step.description}</p>

        <div className="flex items-center gap-1.5" aria-label="Guide steps">
          {safeSteps.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStepIndex(idx)}
              aria-label={`Go to guide step ${idx + 1}: ${item.title}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === stepIndex ? "w-7 bg-plum-accent" : "w-2 bg-plum/25 hover:bg-plum/45"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-plum/10 pt-3">
          <button
            type="button"
            onClick={finishGuide}
            className="min-h-11 px-2.5 text-xs font-semibold text-muted-label hover:text-plum cursor-pointer"
          >
            Skip Guide
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                className="imlaa-btn-secondary min-h-11 gap-1 px-3 text-xs font-bold"
              >
                <HiArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back</span>
              </button>
            )}
            <button
              ref={nextBtnRef}
              type="button"
              onClick={() => {
                if (isLast) {
                  finishGuide();
                } else {
                  setStepIndex((prev) => prev + 1);
                }
              }}
              className="imlaa-btn-primary min-h-11 gap-1.5 px-4 text-xs font-bold"
            >
              <span>{isLast ? finishLabel : "Next"}</span>
              {isLast ? (
                <HiCheck className="h-4 w-4" aria-hidden="true" />
              ) : (
                <HiArrowRight className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
