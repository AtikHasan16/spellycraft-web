import { useState } from "react";
import { Link } from "react-router";
import {
  HiArrowRight,
  HiBookOpen,
  HiMagnifyingGlass,
  HiSparkles,
  HiSpeakerWave,
} from "react-icons/hi2";
import AdShowcaseSlot from "../components/ads/AdShowcaseSlot";
import MinimalFooter from "../components/MinimalFooter";
import PublicNavbar from "../components/PublicNavbar";
import { SkeletonDictionaryEntry } from "../components/Skeletons";
import { lookupFreeDictionaryWord } from "../services/dictionaryService";
import { speakWithMicrosoftTTS } from "../utils/speechTts";

const FEATURED_WORDS = [
  "orthography",
  "ephemeral",
  "resilient",
  "eloquent",
  "pragmatic",
  "consensus",
];

export default function DictionaryPage() {
  const [query, setQuery] = useState("orthography");
  const [loading, setLoading] = useState(false);
  const [entry, setEntry] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const runLookup = async (rawTerm) => {
    const clean = String(rawTerm || query).trim();
    if (!clean) return;
    setQuery(clean);
    setLoading(true);
    setError("");
    try {
      const result = await lookupFreeDictionaryWord(clean, "en");
      if (!result?.found) {
        setEntry(null);
        setError(
          result?.error ||
            `No English entry found for "${clean}". Check the spelling and try again.`,
        );
      } else {
        setEntry(result);
        setHistory((prev) => [
          result.word,
          ...prev.filter((w) => w.toLowerCase() !== result.word.toLowerCase()),
        ].slice(0, 8));
      }
    } catch (err) {
      setError(err.message || "Dictionary lookup failed cleanly. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    runLookup(query);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-body-dark">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Top Fixed-Height Leaderboard Ad Showcase Slot */}
        <AdShowcaseSlot slotId="dictionary-top-leaderboard" variant="leaderboard" />

        {/* Search Hero */}
        <section className="theme-hero rounded-3xl border border-plum/20 p-6 sm:p-8 space-y-5">
          <div className="max-w-3xl space-y-2">
            <span className="theme-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider">
              <HiBookOpen className="h-3.5 w-3.5 text-plum" aria-hidden="true" />
              <span>Open English Lexicon &amp; Phonetics</span>
            </span>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-body-dark">
              Public English Dictionary &amp; Audio Lookup
            </h1>
            <p className="text-sm sm:text-base text-muted-label leading-relaxed">
              Check IPA phonetic transcription, natural speech pronunciation, definitions,
              synonyms, and antonyms—supported cleanly by reserved partner showcase placements.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-3xl">
            <label className="relative flex-1">
              <span className="sr-only">Look up any English word</span>
              <HiMagnifyingGlass
                className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-label"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type an English word (e.g. orthography, resilient)..."
                className="imlaa-input min-h-12 pl-11 text-base"
              />
            </label>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="imlaa-btn-primary min-h-12 px-6 text-sm sm:text-base font-bold gap-2"
            >
              <span>{loading ? "Looking up..." : "Look Up Word"}</span>
              <HiArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-label mr-1">
              Try:
            </span>
            {FEATURED_WORDS.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => runLookup(word)}
                className="min-h-11 rounded-full border border-plum/20 bg-plum-light/40 px-3.5 text-xs font-semibold text-plum hover:bg-plum hover:text-white transition cursor-pointer active:scale-95"
              >
                {word}
              </button>
            ))}
          </div>
        </section>

        {/* Main 2-Column Lookup Stage + Sticky Right Ad Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Result Area (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            {error && (
              <div role="alert" className="theme-card rounded-2xl border border-rose-300 bg-rose-50 p-5 text-sm font-medium text-rose-800">
                {error}
              </div>
            )}

            {loading ? (
              <SkeletonDictionaryEntry />
            ) : entry ? (
              <article className="theme-card rounded-3xl p-6 sm:p-8 space-y-5 animate-tab-enter">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-plum/15 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-body-dark">
                        {entry.word}
                      </h2>
                      {entry.partOfSpeech && (
                        <span className="imlaa-badge text-xs font-bold lowercase">
                          {entry.partOfSpeech}
                        </span>
                      )}
                    </div>
                    {entry.ipa && (
                      <p className="mt-1 font-mono text-sm sm:text-base text-muted-label">
                        {entry.ipa}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => speakWithMicrosoftTTS(entry.word)}
                    aria-label={`Pronounce ${entry.word}`}
                    className="imlaa-btn-primary min-h-11 gap-2 px-4 text-xs sm:text-sm font-bold"
                  >
                    <HiSpeakerWave className="h-4 w-4" aria-hidden="true" />
                    <span>Hear Word</span>
                  </button>
                </div>

                {entry.englishMeaning && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-plum">
                      Primary Definition
                    </p>
                    <p className="text-base sm:text-lg leading-relaxed text-body-dark">
                      {entry.englishMeaning}
                    </p>
                    {entry.extraDefinitions?.length > 0 && (
                      <ul className="list-disc pl-5 pt-1 space-y-1 text-sm text-muted-label">
                        {entry.extraDefinitions.map((def) => (
                          <li key={def}>{def}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {entry.examples?.length > 0 && (
                  <div className="theme-card-soft rounded-2xl p-4 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-label">
                      Usage Example
                    </p>
                    <p className="text-sm sm:text-base italic text-body-dark">
                      &ldquo;{entry.examples[0]}&rdquo;
                    </p>
                  </div>
                )}

                {(entry.synonyms?.length > 0 || entry.antonyms?.length > 0) && (
                  <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-plum/15">
                    {entry.synonyms?.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-muted-label">
                          Synonyms
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {entry.synonyms.slice(0, 8).map((syn) => (
                            <button
                              key={syn}
                              type="button"
                              onClick={() => runLookup(syn)}
                              className="min-h-9 rounded-lg border border-plum/20 bg-plum-light/50 px-2.5 text-xs font-semibold text-plum hover:bg-plum hover:text-white transition cursor-pointer"
                            >
                              {syn}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {entry.antonyms?.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-muted-label">
                          Antonyms
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {entry.antonyms.slice(0, 6).map((ant) => (
                            <button
                              key={ant}
                              type="button"
                              onClick={() => runLookup(ant)}
                              className="min-h-9 rounded-lg border border-plum/20 px-2.5 text-xs font-semibold text-body-dark hover:border-plum hover:text-plum transition cursor-pointer"
                            >
                              {ant}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            ) : (
              !error && (
                <div className="theme-card rounded-3xl p-8 sm:p-10 text-center space-y-3">
                  <HiSparkles className="mx-auto h-8 w-8 text-plum" aria-hidden="true" />
                  <h2 className="text-xl font-black text-body-dark">
                    Search any English word above
                  </h2>
                  <p className="text-sm text-muted-label max-w-lg mx-auto">
                    Click <strong>Look Up Word</strong> or select a featured term above to inspect
                    IPA transcription, clear speech pronunciation, definitions, and related lexemes.
                  </p>
                </div>
              )
            )}

            {/* Below-Result Inline Native Partner Showcase */}
            <AdShowcaseSlot slotId="dictionary-inline-sponsor" variant="inline" />
          </div>

          {/* Sticky Right Rail (4 cols) */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <AdShowcaseSlot slotId="dictionary-sidebar-mrec" variant="rectangle" />

            {history.length > 0 && (
              <div className="theme-card rounded-2xl p-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-label">
                  Recent Lookups
                </p>
                <div className="flex flex-wrap gap-2">
                  {history.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => runLookup(term)}
                      className="min-h-9 rounded-lg theme-card-soft px-3 text-xs font-semibold text-body-dark hover:text-plum transition cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="theme-card-accent rounded-2xl p-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-plum">
                Save Words Inside Workspace
              </p>
              <p className="text-sm text-body-dark leading-relaxed">
                Signed-in learners can save reading &amp; dictionary words as personal flashcard
                cards with instant AI translations.
              </p>
              <Link
                to="/workspace/flashcard"
                className="imlaa-btn-primary w-full min-h-11 gap-2 text-xs font-bold"
              >
                <span>Open Study Workspace</span>
                <HiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </main>

      <MinimalFooter />
    </div>
  );
}
