import { Link } from "react-router";
import {
  HiBookmark,
  HiCheckCircle,
  HiLanguage,
  HiSparkles,
  HiTrash,
} from "react-icons/hi2";
import { MEANING_LANGUAGES } from "../../utils/meaningLanguages";

export default function VocabUnlockPanel({
  selectedWords,
  preferredLanguage,
  onChangePreferredLanguage,
  onGenerateAiMeaning,
  onSaveWordCard,
  onRemoveWord,
  onClearAll,
  savedNormalizedWords,
  activePass,
  unlockSecondsLeft,
}) {
  const targetLanguageLabel =
    MEANING_LANGUAGES.find((item) => item.code === preferredLanguage)?.label || "English";

  return (
    <div aria-label="Pass 1 selected vocabulary unlock panel" className="space-y-3">
      {activePass === 2 && (
        <p className="rounded-xl bg-plum-light px-3 py-2 text-xs font-semibold text-plum">
          Quick Pass 2 cue: ~{unlockSecondsLeft}s target to clear blind spots
        </p>
      )}

      {/* Native Language Selector + Saved List link */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="vocab-panel-language"
          className="flex items-center gap-1.5 text-xs font-semibold text-muted-label"
        >
          <HiLanguage className="h-4 w-4 text-plum" aria-hidden="true" />
          <span>Native:</span>
        </label>
        <div className="flex items-center gap-1.5">
          <select
            id="vocab-panel-language"
            value={preferredLanguage}
            onChange={(e) => onChangePreferredLanguage(e.target.value)}
            className="imlaa-input min-h-11 rounded-xl px-2.5 text-xs font-semibold"
          >
            {MEANING_LANGUAGES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
          <Link
            to="/workspace/saved-words"
            className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-plum/20 px-2.5 text-xs font-bold text-plum hover:bg-plum/10"
          >
            <HiBookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Saved</span>
          </Link>
        </div>
      </div>

      {selectedWords.length === 0 ? (
        <div className="theme-card-soft rounded-xl p-4 text-center space-y-1.5">
          <p className="text-sm font-semibold text-body-dark">No slow words selected yet</p>
          <p className="text-xs leading-relaxed text-muted-label">
            Click any unfamiliar word in the reading pane during Pass 1 to unlock its Free
            Dictionary definition, synonyms, antonyms, and optional AI native translation.
          </p>
        </div>
      ) : (
        <>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClearAll}
              className="min-h-11 px-2 text-xs font-semibold text-muted-label hover:text-plum cursor-pointer"
            >
              Clear list
            </button>
          </div>

          <ul className="space-y-3">
            {selectedWords.map((entry) => {
              const isSaved = savedNormalizedWords.has(entry.normalizedWord);
              const dict = entry.dictionary;
              return (
                <li
                  key={entry.normalizedWord}
                  className="theme-card-soft rounded-xl p-3 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <h3 className="text-base font-bold text-body-dark">{entry.word}</h3>
                      {dict?.partOfSpeech && (
                        <span className="rounded-full bg-plum-light px-2 py-0.5 text-[11px] font-semibold text-plum">
                          {dict.partOfSpeech}
                        </span>
                      )}
                      {dict?.ipa && (
                        <span className="font-mono text-xs text-muted-label">{dict.ipa}</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveWord(entry.normalizedWord)}
                      aria-label={`Remove ${entry.word}`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-label hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                    >
                      <HiTrash className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {entry.loading && (
                    <p className="text-xs font-medium text-plum animate-pulse">
                      Looking up in Free Dictionary...
                    </p>
                  )}

                  {!entry.loading && dict && !dict.found && (
                    <p className="text-xs text-rose-700">{dict.error}</p>
                  )}

                  {!entry.loading && dict?.found && (
                    <div className="space-y-2 text-xs">
                      <p className="text-sm leading-relaxed text-body-dark">
                        {dict.englishMeaning}
                      </p>

                      {preferredLanguage !== "en" && (
                        <div className="rounded-lg border border-plum/15 bg-white/70 p-2.5 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold uppercase tracking-wider text-[10px] text-plum">
                              {targetLanguageLabel}
                            </span>
                            <button
                              type="button"
                              disabled={entry.aiLoading}
                              onClick={() => onGenerateAiMeaning(entry.normalizedWord)}
                              className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-xs font-bold text-plum hover:bg-plum/10 cursor-pointer disabled:opacity-50"
                            >
                              <HiSparkles className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                {entry.aiLoading
                                  ? "Generating..."
                                  : entry.aiMeaning || dict.preferredMeaning
                                    ? "Regenerate AI"
                                    : "Generate AI"}
                              </span>
                            </button>
                          </div>
                          {entry.aiMeaning || dict.preferredMeaning ? (
                            <p className="text-sm font-medium text-body-dark">
                              {entry.aiMeaning || dict.preferredMeaning}
                            </p>
                          ) : (
                            <p className="text-xs text-muted-label">
                              No dictionary {targetLanguageLabel} entry — click Generate AI if needed.
                            </p>
                          )}
                          {entry.aiError && (
                            <p className="text-xs text-rose-700">{entry.aiError}</p>
                          )}
                        </div>
                      )}

                      {dict.synonyms?.length > 0 && (
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-label">
                            Synonyms:{" "}
                          </span>
                          <span className="text-body-dark font-medium">
                            {dict.synonyms.join(", ")}
                          </span>
                        </div>
                      )}

                      {dict.antonyms?.length > 0 && (
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-label">
                            Antonyms:{" "}
                          </span>
                          <span className="text-body-dark font-medium">
                            {dict.antonyms.join(", ")}
                          </span>
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={entry.saving}
                        onClick={() => onSaveWordCard(entry.normalizedWord)}
                        className={`min-h-11 w-full rounded-xl px-3 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          isSaved
                            ? "border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                            : "imlaa-btn-primary"
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <HiCheckCircle className="h-4 w-4" aria-hidden="true" />
                            <span>{entry.saving ? "Updating..." : "Saved in Word List"}</span>
                          </>
                        ) : (
                          <>
                            <HiBookmark className="h-4 w-4" aria-hidden="true" />
                            <span>{entry.saving ? "Saving..." : "Save Word Card"}</span>
                          </>
                        )}
                      </button>
                      {entry.saveError && (
                        <p className="text-xs text-rose-700">{entry.saveError}</p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
