import { useEffect, useRef, useState } from "react";
import { HiCheck, HiSwatch } from "react-icons/hi2";
import { useTheme } from "../context/ThemeContext";
import { THEME_OPTIONS } from "../utils/themePreference";

export default function ThemeSwitcher({ placement = "navbar", compact = false }) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const panelPosition =
    placement === "dock"
      ? "left-full ml-3 bottom-0"
      : placement === "drawer"
        ? "left-0 bottom-13 max-w-[calc(100vw-3rem)]"
        : "right-0 top-13 max-w-[calc(100vw-1.5rem)]";

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Switch color theme"
        aria-expanded={open}
        title="Color theme preferences"
        className={`inline-flex min-h-11 items-center justify-center rounded-xl border border-plum/20 text-plum transition-all duration-150 hover:bg-plum/10 hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
          compact || placement === "dock" ? "w-11 h-11" : "gap-1.5 px-3"
        }`}
      >
        <HiSwatch className="h-5 w-5 shrink-0" aria-hidden="true" />
        {!compact && placement !== "dock" && (
          <span className="hidden xl:inline text-xs font-semibold">Theme</span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Select color palette"
          className={`theme-floating-panel absolute ${panelPosition} z-50 w-64 rounded-2xl p-2 shadow-xl space-y-1 animate-tab-enter`}
        >
          <p className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-label">
            Appearance &amp; Dark Palettes
          </p>
          {THEME_OPTIONS.map((option) => {
            const active = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setTheme(option.value);
                  setOpen(false);
                }}
                className={`flex min-h-11 w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition cursor-pointer ${
                  active
                    ? "bg-plum-light text-body-dark font-bold"
                    : "hover:bg-plum/5 text-body-dark"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 rounded-full border border-plum/30 shadow-2xs"
                    style={{ background: option.previewBg }}
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold">
                      {option.label}
                    </span>
                    <span className="block truncate text-[10px] text-muted-label">
                      {option.detail}
                    </span>
                  </span>
                </span>
                {active && (
                  <HiCheck className="h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
