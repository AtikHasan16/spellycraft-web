import { useState } from "react";
import {
  HiAcademicCap,
  HiArchiveBox,
  HiClock,
  HiClipboardDocument,
  HiGlobeAlt,
  HiMagnifyingGlass,
  HiTrash,
} from "react-icons/hi2";
import { ACADEMIC_TOPIC_PRESETS } from "../../services/readingPassageService";
import {
  computeSpeedGlideSeconds,
  computeTargetWordCount,
  formatDurationClock,
  MAX_IELTS_WPM,
  MAX_PRACTICE_MINUTES,
  MIN_IELTS_WPM,
  MIN_PRACTICE_MINUTES,
} from "../../utils/readingSpeed";

const SOURCE_TABS = [
  { id: "wikipedia", label: "Wikipedia", icon: HiGlobeAlt },
  { id: "science", label: "Science", icon: HiAcademicCap },
  { id: "custom", label: "Paste", icon: HiClipboardDocument },
  { id: "cached", label: "Cache", icon: HiArchiveBox },
];

export default function PassageControls({
  minutes,
  targetWpm,
  onMinutesChange,
  onWpmChange,
  activeSource,
  onSourceChange,
  loadingPassage,
  passageError,
  onLoadWikipedia,
  onLoadScience,
  onApplyCustom,
  cachedPassages,
  onSelectCached,
  onDeleteCached,
}) {
  const [searchQuery, setSearchQuery] = useState(ACADEMIC_TOPIC_PRESETS[0].wikiQuery);
  const [customTitle, setCustomTitle] = useState("");
  const [customText, setCustomText] = useState("");

  const targetWords = computeTargetWordCount(minutes, targetWpm);
  const sampleDuration = formatDurationClock(computeSpeedGlideSeconds(targetWords, targetWpm));

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (activeSource === "science") {
      onLoadScience(searchQuery);
    } else {
      onLoadWikipedia(searchQuery);
    }
  };

  const handlePresetClick = (preset) => {
    const query = activeSource === "science" ? preset.scienceQuery : preset.wikiQuery;
    setSearchQuery(query);
    if (activeSource === "science") {
      onLoadScience(query);
    } else {
      onLoadWikipedia(query);
    }
  };

  const handleCustomSubmit = (event) => {
    event.preventDefault();
    onApplyCustom({ title: customTitle, rawText: customText });
  };

  return (
    <section aria-label="Reading session setup" className="space-y-4">
      {/* Duration */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="reading-minutes-select"
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-body-dark"
          >
            <HiClock className="h-4 w-4 text-plum" aria-hidden="true" />
            <span>Duration (Max 10m)</span>
          </label>
          <span className="text-xs font-semibold text-plum">
            ~{targetWords}w · {sampleDuration}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick duration presets">
          {[1, 2, 3, 5, 8, 10].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => onMinutesChange(val)}
              className={`min-h-11 min-w-11 rounded-xl px-2.5 text-xs font-bold transition cursor-pointer ${
                minutes === val
                  ? "bg-plum text-white shadow-xs"
                  : "border border-plum/20 text-body-dark hover:bg-plum/10"
              }`}
            >
              {val}m
            </button>
          ))}
          <select
            id="reading-minutes-select"
            aria-label="Exact minutes from 1 to 10"
            value={minutes}
            onChange={(e) => onMinutesChange(Number(e.target.value))}
            className="imlaa-input min-h-11 w-22 rounded-xl px-2 text-xs font-semibold"
          >
            {Array.from(
              { length: MAX_PRACTICE_MINUTES - MIN_PRACTICE_MINUTES + 1 },
              (_, idx) => idx + MIN_PRACTICE_MINUTES,
            ).map((m) => (
              <option key={m} value={m}>
                {m} min
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Target IELTS Speed */}
      <div className="space-y-1 border-t border-plum/10 pt-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="reading-wpm-range"
            className="text-xs font-bold uppercase tracking-wider text-body-dark"
          >
            Target IELTS Speed
          </label>
          <span className="rounded-full bg-plum-light px-2.5 py-0.5 text-xs font-bold text-plum">
            {targetWpm} WPM
          </span>
        </div>
        <div className="flex min-h-11 items-center">
          <input
            id="reading-wpm-range"
            type="range"
            min={MIN_IELTS_WPM}
            max={MAX_IELTS_WPM}
            step={10}
            value={targetWpm}
            onChange={(e) => onWpmChange(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-plum/20 accent-plum focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum"
          />
        </div>
        <p className="text-[11px] text-muted-label">
          IELTS target: 200–220 WPM. Pass 3 scales to selected text.
        </p>
      </div>

      {/* Source Tabs */}
      <div className="space-y-3 border-t border-plum/10 pt-3">
        <p className="text-xs font-bold uppercase tracking-wider text-body-dark">
          Passage Source
        </p>
        <div className="grid grid-cols-2 gap-1.5" role="tablist" aria-label="Passage sources">
          {SOURCE_TABS.map(({ id, label, icon: Icon }) => {
            const isSelected = activeSource === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSourceChange(id)}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition cursor-pointer ${
                  isSelected
                    ? "bg-plum text-white shadow-xs"
                    : "border border-plum/20 text-body-dark hover:bg-plum/10"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {(activeSource === "wikipedia" || activeSource === "science") && (
          <div className="space-y-2.5">
            <form onSubmit={handleSearchSubmit} className="space-y-2">
              <label htmlFor="reading-topic-search" className="sr-only">
                Search reading passage topic
              </label>
              <div className="relative">
                <HiMagnifyingGlass
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-label"
                  aria-hidden="true"
                />
                <input
                  id="reading-topic-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    activeSource === "science"
                      ? "Search scientific abstracts..."
                      : "Search Wikipedia articles..."
                  }
                  className="imlaa-input min-h-11 w-full rounded-xl pl-9 pr-3 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={loadingPassage}
                className="imlaa-btn-primary min-h-11 w-full text-xs font-bold disabled:opacity-60"
              >
                {loadingPassage ? "Loading Passage..." : `Load ${minutes}-Min Passage`}
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {ACADEMIC_TOPIC_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  disabled={loadingPassage}
                  onClick={() => handlePresetClick(preset)}
                  className="min-h-11 rounded-full border border-plum/20 px-3 text-[11px] font-semibold text-plum transition hover:bg-plum/10 cursor-pointer disabled:opacity-50"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeSource === "custom" && (
          <form onSubmit={handleCustomSubmit} className="space-y-2.5">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-muted-label">
                Title (optional)
              </span>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g. Cambridge 18 Passage 3"
                className="imlaa-input min-h-11 w-full rounded-xl px-3 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-muted-label">
                Paste Paragraphs
              </span>
              <textarea
                rows={4}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Paste IELTS / academic paragraphs..."
                className="imlaa-input w-full rounded-xl p-2.5 text-xs leading-relaxed"
              />
            </label>
            <button type="submit" className="imlaa-btn-primary min-h-11 w-full text-xs font-bold">
              Start With Pasted Text
            </button>
          </form>
        )}

        {activeSource === "cached" && (
          <div className="space-y-2">
            {cachedPassages.length === 0 ? (
              <p className="theme-card-soft rounded-xl p-3 text-xs text-muted-label">
                No passages cached yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {cachedPassages.map((item) => (
                  <li
                    key={item.id}
                    className="theme-card-soft flex items-center justify-between gap-2 rounded-xl p-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectCached(item)}
                      className="min-h-11 flex-1 text-left cursor-pointer"
                    >
                      <p className="font-bold text-xs text-body-dark line-clamp-1">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-muted-label">
                        {item.wordCount}w · {item.paragraphs?.length || 1} ¶
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCached(item.id)}
                      aria-label={`Remove cached passage ${item.title}`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-label hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                    >
                      <HiTrash className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {passageError && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
        >
          {passageError}
        </p>
      )}
    </section>
  );
}
