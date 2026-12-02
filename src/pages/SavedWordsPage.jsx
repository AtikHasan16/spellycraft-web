import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  HiArrowLeft,
  HiBookmark,
  HiMagnifyingGlass,
  HiSparkles,
  HiTrash,
} from "react-icons/hi2";
import { useAuth } from "../context/AuthContext";
import { generateNativeWordMeaning } from "../services/aiService";
import {
  deleteSavedReadingWord,
  listSavedReadingWords,
  saveReadingWord,
} from "../services/savedWordsService";
import { supabase } from "../services/supabaseClient";
import { MEANING_LANGUAGES } from "../utils/meaningLanguages";
import { showSuccessToast } from "../utils/sweetalert";

export default function SavedWordsPage() {
  const { user } = useAuth();
  const userId = user?.id || null;

  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [storageMode, setStorageMode] = useState("supabase");
  const [errorMessage, setErrorMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("en");
  const [aiBusyId, setAiBusyId] = useState(null);

  const loadCards = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setErrorMessage("");
    try {
      const [{ items, storageMode: mode }, { data: profile }] = await Promise.all([
        listSavedReadingWords(userId),
        supabase
          .from("profiles")
          .select("preferred_meaning_language")
          .eq("id", userId)
          .maybeSingle(),
      ]);
      setCards(items);
      setStorageMode(mode);
      if (MEANING_LANGUAGES.some((item) => item.code === profile?.preferred_meaning_language)) {
        setPreferredLanguage(profile.preferred_meaning_language);
      }
    } catch (error) {
      setErrorMessage(error.message || "Could not load your saved word cards.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const filteredCards = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return cards;
    return cards.filter(
      (card) =>
        card.word.toLowerCase().includes(q) ||
        card.englishMeaning.toLowerCase().includes(q) ||
        (card.preferredMeaning || "").toLowerCase().includes(q) ||
        card.synonyms.some((syn) => syn.toLowerCase().includes(q)),
    );
  }, [cards, searchTerm]);

  const handleDelete = async (card) => {
    try {
      await deleteSavedReadingWord(userId, card.id);
      setCards((prev) => prev.filter((item) => item.id !== card.id));
      showSuccessToast(`Removed "${card.word}"`);
    } catch (error) {
      setErrorMessage(error.message || "Could not delete this word card.");
    }
  };

  const handleGenerateAiNative = async (card) => {
    if (preferredLanguage === "en") return;
    setAiBusyId(card.id);
    setErrorMessage("");
    try {
      const meaning = await generateNativeWordMeaning(
        card.word,
        preferredLanguage,
        card.contextSentence,
      );
      const { item } = await saveReadingWord(userId, {
        ...card,
        preferredLanguageCode: preferredLanguage,
        preferredMeaning: meaning,
      });
      setCards((prev) => prev.map((existing) => (existing.id === card.id ? item : existing)));
      showSuccessToast(`Added native meaning for "${card.word}"`);
    } catch (error) {
      setErrorMessage(error.message || "Could not generate AI native meaning.");
    } finally {
      setAiBusyId(null);
    }
  };

  const targetLanguageLabel =
    MEANING_LANGUAGES.find((item) => item.code === preferredLanguage)?.label || "English";

  return (
    <div className="space-y-6">
      <header className="theme-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-plum">
            Skills Lab · Personal Reading Vocabulary
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-body-dark">
            Saved Word Cards ({cards.length})
          </h1>
          <p className="mt-1 text-sm text-muted-label">
            Clean reference cards saved from reading passages and Quick Dictionary — no flashcards
            or spelling tests required.
          </p>
        </div>

        <Link
          to="/workspace/skills"
          className="imlaa-btn-secondary min-h-11 gap-2 px-4 text-sm font-bold shrink-0"
        >
          <HiArrowLeft className="h-4 w-4 text-plum" aria-hidden="true" />
          <span>Back to Skills Lab</span>
        </Link>
      </header>

      {storageMode === "local" && !loading && (
        <div
          role="status"
          className="theme-card-soft rounded-xl px-4 py-3 text-xs font-medium text-muted-label"
        >
          Cards are currently synced in browser storage while the{" "}
          <code>saved_reading_words</code> Supabase migration is pending review.
        </div>
      )}

      {/* Search & Language Filter */}
      <div className="theme-card rounded-2xl p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <HiMagnifyingGlass
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-label"
            aria-hidden="true"
          />
          <label htmlFor="saved-words-search" className="sr-only">
            Filter saved word cards
          </label>
          <input
            id="saved-words-search"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search saved words, meanings, or synonyms..."
            className="imlaa-input min-h-11 w-full rounded-xl pl-10 pr-4 text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="saved-words-lang" className="text-xs font-semibold text-muted-label">
            AI language:
          </label>
          <select
            id="saved-words-lang"
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value)}
            className="imlaa-input min-h-11 rounded-xl px-3 text-xs font-semibold"
          >
            {MEANING_LANGUAGES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {errorMessage}
        </p>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="theme-card rounded-2xl p-5 h-44 animate-pulse" />
          ))}
        </div>
      ) : filteredCards.length === 0 ? (
        <div className="theme-card rounded-2xl p-10 text-center space-y-3">
          <HiBookmark className="mx-auto h-8 w-8 text-plum" aria-hidden="true" />
          <h2 className="text-lg font-bold text-body-dark">
            {cards.length === 0 ? "No saved word cards yet" : "No matching word cards"}
          </h2>
          <p className="text-sm text-muted-label max-w-md mx-auto">
            Click unfamiliar words during Pass 1 in Skills Lab or use the top-right Quick
            Dictionary anywhere in SpellyCraft to save word cards here.
          </p>
          <Link
            to="/workspace/skills"
            className="imlaa-btn-primary min-h-11 px-5 text-sm font-bold"
          >
            Open 3-Pass Reading Builder
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCards.map((card) => (
            <li
              key={card.id}
              className="theme-card rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h2 className="text-xl font-bold text-body-dark">{card.word}</h2>
                      {card.partOfSpeech && (
                        <span className="rounded-full bg-plum-light px-2.5 py-0.5 text-xs font-semibold text-plum">
                          {card.partOfSpeech}
                        </span>
                      )}
                    </div>
                    {card.ipa && (
                      <p className="mt-0.5 font-mono text-xs text-muted-label">{card.ipa}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(card)}
                    aria-label={`Delete ${card.word}`}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-label hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                  >
                    <HiTrash className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="text-sm leading-relaxed text-body-dark">{card.englishMeaning}</p>

                {card.preferredMeaning ? (
                  <div className="theme-card-soft rounded-xl p-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-plum">
                      {MEANING_LANGUAGES.find((l) => l.code === card.preferredLanguageCode)?.label ||
                        "Native"}{" "}
                      Meaning
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-body-dark">
                      {card.preferredMeaning}
                    </p>
                  </div>
                ) : (
                  preferredLanguage !== "en" && (
                    <button
                      type="button"
                      disabled={aiBusyId === card.id}
                      onClick={() => handleGenerateAiNative(card)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-plum/20 px-3 text-xs font-bold text-plum hover:bg-plum/10 cursor-pointer disabled:opacity-50"
                    >
                      <HiSparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {aiBusyId === card.id
                          ? "Generating..."
                          : `Generate ${targetLanguageLabel} Meaning (AI)`}
                      </span>
                    </button>
                  )
                )}

                {card.synonyms.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[11px] font-bold text-muted-label mr-1 self-center">
                      Synonyms:
                    </span>
                    {card.synonyms.map((syn) => (
                      <span
                        key={syn}
                        className="rounded-full bg-plum-light px-2.5 py-0.5 text-xs font-semibold text-plum"
                      >
                        {syn}
                      </span>
                    ))}
                  </div>
                )}

                {card.antonyms.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[11px] font-bold text-muted-label mr-1 self-center">
                      Antonyms:
                    </span>
                    {card.antonyms.map((ant) => (
                      <span
                        key={ant}
                        className="rounded-full border border-plum/20 px-2.5 py-0.5 text-xs font-semibold text-body-dark"
                      >
                        {ant}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {(card.contextSentence || card.sourceTitle) && (
                <footer className="border-t border-plum/10 pt-3 text-xs text-muted-label space-y-1">
                  {card.contextSentence && (
                    <p className="italic line-clamp-2">&ldquo;{card.contextSentence}&rdquo;</p>
                  )}
                  {card.sourceTitle && (
                    <p className="font-semibold text-plum line-clamp-1">Source: {card.sourceTitle}</p>
                  )}
                </footer>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
