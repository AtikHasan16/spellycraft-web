import {
  HiBookmark,
  HiCheck,
  HiSparkles,
  HiSpeakerWave,
  HiTrash,
} from "react-icons/hi2";
import { MEANING_LANGUAGES } from "../../utils/meaningLanguages";
import { speakWithMicrosoftTTS } from "../../utils/speechTts";

export function getLanguageLabel(code) {
  return MEANING_LANGUAGES.find((item) => item.code === code)?.label || "English";
}

export default function WordMeaningCard({
  entry,
  preferredLanguageCode = "en",
  onGenerateAiMeaning,
  aiLoading = false,
  onSave,
  saving = false,
  saved = false,
  onDelete,
  deleting = false,
  compact = false,
}) {
  const showNativeSection = preferredLanguageCode && preferredLanguageCode !== "en";
  const langLabel = getLanguageLabel(preferredLanguageCode);
  const synonyms = Array.isArray(entry?.synonyms) ? entry.synonyms : [];
  const antonyms = Array.isArray(entry?.antonyms) ? entry.antonyms : [];

  return (
    <article className={`theme-card rounded-2xl ${compact ? "p-4" : "p-5"} space-y-3`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-body-dark wrap-break-word">{entry.word}</h3>
            {entry.partOfSpeech && (
              <span className="rounded-full bg-plum-light px-2.5 py-0.5 text-xs font-semibold text-plum">
                {entry.partOfSpeech}
              </span>
            )}
            {entry.ipa && (
              <span className="font-mono text-xs text-muted-label">{entry.ipa}</span>
            )}
          </div>
          {entry.sourceTitle && (
            <p className="mt-0.5 text-xs text-muted-label truncate">
              From: {entry.sourceTitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => speakWithMicrosoftTTS(entry.word)}
            aria-label={`Pronounce ${entry.word}`}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-plum/20 text-plum transition hover:bg-plum/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
          >
            <HiSpeakerWave className="h-4 w-4" aria-hidden="true" />
          </button>

          {onSave && (
            <button
              type="button"
              onClick={() => onSave(entry)}
              disabled={saving || saved}
              aria-label={saved ? `${entry.word} saved` : `Save ${entry.word} card`}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum ${
                saved
                  ? "border border-emerald-600/30 bg-emerald-50 text-emerald-700"
                  : "imlaa-btn-primary text-xs"
              } disabled:cursor-not-allowed`}
            >
              {saved ? (
                <>
                  <HiCheck className="h-4 w-4" aria-hidden="true" />
                  Saved
                </>
              ) : (
                <>
                  <HiBookmark className="h-4 w-4" aria-hidden="true" />
                  {saving ? "Saving..." : "Save Card"}
                </>
              )}
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(entry)}
              disabled={deleting}
              aria-label={`Delete ${entry.word}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-rose-200 text-rose-700 transition hover:bg-rose-50 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
            >
              <HiTrash className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-label">
          English Meaning
        </p>
        <p className="text-sm leading-relaxed text-body-dark">{entry.englishMeaning}</p>
        {Array.isArray(entry.extraDefinitions) && entry.extraDefinitions.length > 0 && (
          <p className="text-xs leading-relaxed text-muted-label">
            Also: {entry.extraDefinitions[0]}
          </p>
        )}
      </div>

      {showNativeSection && (
        <div className="theme-card-soft rounded-xl p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-plum">
              {langLabel} Meaning
            </span>
            {onGenerateAiMeaning && (
              <button
                type="button"
                onClick={() => onGenerateAiMeaning(entry)}
                disabled={aiLoading}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-plum/25 px-3 text-xs font-semibold text-plum transition hover:bg-plum/10 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
              >
                <HiSparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {aiLoading
                  ? "Generating..."
                  : entry.preferredMeaning
                    ? "Regenerate with AI"
                    : `Generate ${langLabel} with AI`}
              </button>
            )}
          </div>
          {entry.preferredMeaning ? (
            <p className="text-sm font-medium text-body-dark">{entry.preferredMeaning}</p>
          ) : (
            <p className="text-xs text-muted-label">
              No dictionary translation found for {langLabel}. Use AI above if you want a native meaning.
            </p>
          )}
        </div>
      )}

      {(synonyms.length > 0 || antonyms.length > 0) && (
        <div className="grid gap-2 sm:grid-cols-2">
          {synonyms.length > 0 && (
            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-muted-label">
                Synonyms
              </p>
              <div className="flex flex-wrap gap-1.5">
                {synonyms.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-plum-light px-2.5 py-0.5 text-xs font-semibold text-plum"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          {antonyms.length > 0 && (
            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-muted-label">
                Antonyms
              </p>
              <div className="flex flex-wrap gap-1.5">
                {antonyms.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-plum/20 px-2.5 py-0.5 text-xs font-semibold text-body-dark"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {(entry.contextSentence || entry.exampleSentence || entry.examples?.[0]) && (
        <p className="border-t border-plum/10 pt-2 text-xs italic leading-relaxed text-muted-label">
          “{entry.contextSentence || entry.exampleSentence || entry.examples[0]}”
        </p>
      )}
    </article>
  );
}
