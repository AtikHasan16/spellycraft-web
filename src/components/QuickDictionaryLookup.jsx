import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { HiBookOpen, HiMagnifyingGlass, HiXMark } from "react-icons/hi2";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../services/supabaseClient";
import { lookupFreeDictionaryWord } from "../services/dictionaryService";
import { generateNativeWordMeaning } from "../services/aiService";
import { saveReadingWord } from "../services/savedWordsService";
import { MEANING_LANGUAGES } from "../utils/meaningLanguages";
import WordMeaningCard from "./skills/WordMeaningCard";
import { SkeletonWordMeaning } from "./Skeletons";

export default function QuickDictionaryLookup({ variant = "floating" }) {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [preferredLanguageCode, setPreferredLanguageCode] = useState("en");
  const [loading, setLoading] = useState(false);
  const [entry, setEntry] = useState(null);
  const [lookupError, setLookupError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const inputRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 20);
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    let active = true;
    async function loadLanguagePref() {
      if (!open || !userId) return;
      try {
        const { data } = await supabase
          .from("profiles")
          .select("preferred_meaning_language")
          .eq("id", userId)
          .maybeSingle();
        if (!active) return;
        const lang = data?.preferred_meaning_language || "en";
        if (MEANING_LANGUAGES.some((item) => item.code === lang)) {
          setPreferredLanguageCode(lang);
        }
      } catch {
        // Ignore profile lookup failures cleanly.
      }
    }
    loadLanguagePref();
    return () => {
      active = false;
    };
  }, [open, userId]);

  const handleSearch = async (event) => {
    event.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setLookupError("");
    setSaved(false);
    const result = await lookupFreeDictionaryWord(query, preferredLanguageCode);
    setLoading(false);
    if (!result.found) {
      setEntry(null);
      setLookupError(result.error || "No dictionary entry found.");
      return;
    }
    setEntry(result);
  };

  const handleLanguageChange = (nextLang) => {
    setPreferredLanguageCode(nextLang);
    if (!entry) return;
    const dictNative =
      nextLang !== "en" && Array.isArray(entry.translationsByLang?.[nextLang])
        ? entry.translationsByLang[nextLang].slice(0, 3).join(", ")
        : "";
    setEntry((prev) =>
      prev
        ? {
            ...prev,
            preferredLanguageCode: nextLang,
            preferredMeaning: dictNative,
          }
        : prev,
    );
  };

  const handleGenerateAiMeaning = async (currentEntry) => {
    setAiLoading(true);
    setLookupError("");
    try {
      const meaning = await generateNativeWordMeaning(
        currentEntry.word,
        preferredLanguageCode,
      );
      setEntry((prev) =>
        prev
          ? {
              ...prev,
              preferredLanguageCode,
              preferredMeaning: meaning,
            }
          : prev,
      );
      setSaved(false);
    } catch (error) {
      setLookupError(error.message || "Could not generate AI translation.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSave = async (currentEntry) => {
    if (!userId) return;
    setSaving(true);
    setLookupError("");
    try {
      await saveReadingWord(userId, {
        ...currentEntry,
        preferredLanguageCode,
        exampleSentence: currentEntry.examples?.[0] || "",
        sourceTitle: "Quick Dictionary",
      });
      setSaved(true);
    } catch (error) {
      setLookupError(error.message || "Could not save word card.");
    } finally {
      setSaving(false);
    }
  };

  const triggerButton =
    variant === "navbar" ? (
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="quick-dictionary-dialog"
        aria-label="Quick Dictionary Lookup"
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum/20 px-3.5 text-sm font-semibold text-plum transition hover:bg-plum/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum cursor-pointer"
      >
        <HiBookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Dictionary</span>
      </button>
    ) : variant === "mobile-nav" ? (
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="quick-dictionary-dialog"
        aria-label={open ? "Close Quick Dictionary" : "Search Dictionary"}
        title="Quick Dictionary"
        className="inline-flex h-11 w-11 min-[390px]:h-12 min-[390px]:w-12 shrink-0 items-center justify-center rounded-full bg-plum text-white shadow-xl border border-white/15 transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum cursor-pointer"
      >
        {open ? (
          <HiXMark className="h-5 w-5 shrink-0" aria-hidden="true" />
        ) : (
          <HiMagnifyingGlass className="h-5 w-5 shrink-0" aria-hidden="true" />
        )}
      </button>
    ) : (
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="quick-dictionary-dialog"
        aria-label={open ? "Close Quick Dictionary" : "Open Quick Dictionary"}
        className="theme-floating-panel inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-plum shadow-md transition hover:border-plum/50 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum cursor-pointer"
      >
        {open ? (
          <HiXMark className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <HiBookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>Dictionary</span>
      </button>
    );

  const panelPositionClass =
    variant === "navbar"
      ? "fixed right-3 top-20 z-50 w-[min(94vw,26rem)] sm:right-6"
      : variant === "mobile-nav"
        ? "fixed left-3 right-3 bottom-20 z-[60] max-h-[70vh]"
        : "fixed right-4 top-16 z-50 w-[min(94vw,26rem)] md:right-6";

  const wrapperClass =
    variant === "navbar" || variant === "mobile-nav"
      ? "relative inline-flex items-center shrink-0"
      : "hidden md:block fixed right-6 top-4 z-50";

  return (
    <div className={wrapperClass}>
      {triggerButton}

      {open && (
        <div
          id="quick-dictionary-dialog"
          role="dialog"
          aria-modal="false"
          aria-label="Quick English Dictionary"
          className={`${panelPositionClass} bg-base-100  rounded-2xl p-4 shadow-2xl space-y-3 max-h-[80vh] overflow-y-auto`}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-body-dark">Quick Dictionary</h2>
              <p className="text-[11px] text-muted-label">
                Powered by Free Dictionary API
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Quick Dictionary"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-label hover:bg-plum/10 hover:text-plum"
            >
              <HiXMark className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSearch} className="flex gap-2">
            <label className="flex-1">
              <span className="sr-only">Search an English word</span>
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Look up any word..."
                className="imlaa-input min-h-11 w-full rounded-xl text-sm"
              />
            </label>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              aria-label="Search dictionary"
              className="imlaa-btn-primary min-h-11 min-w-11 px-3.5 text-sm font-semibold disabled:opacity-50"
            >
              <HiMagnifyingGlass className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {isAuthenticated && (
            <label className="flex items-center justify-between gap-2 text-xs text-muted-label">
              <span className="font-semibold">Meaning language:</span>
              <select
                value={preferredLanguageCode}
                onChange={(event) => handleLanguageChange(event.target.value)}
                className="imlaa-input min-h-11 rounded-xl text-xs"
              >
                {MEANING_LANGUAGES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          {loading && <SkeletonWordMeaning />}

          {lookupError && (
            <p
              role="alert"
              className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
            >
              {lookupError}
            </p>
          )}

          {entry && !loading && (
            <div className="space-y-2">
              <WordMeaningCard
                entry={entry}
                preferredLanguageCode={preferredLanguageCode}
                onGenerateAiMeaning={
                  isAuthenticated && preferredLanguageCode !== "en"
                    ? handleGenerateAiMeaning
                    : undefined
                }
                aiLoading={aiLoading}
                onSave={isAuthenticated ? handleSave : undefined}
                saving={saving}
                saved={saved}
                compact
              />
              {isAuthenticated ? (
                <div className="flex justify-end">
                  <Link
                    to="/workspace/saved-words"
                    onClick={() => setOpen(false)}
                    className="inline-flex min-h-11 items-center text-xs font-semibold text-plum hover:opacity-80"
                  >
                    Open Saved Word List →
                  </Link>
                </div>
              ) : (
                <p className="text-center text-xs text-muted-label">
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="font-semibold text-plum"
                  >
                    Sign in
                  </Link>{" "}
                  to save word cards or generate AI native meanings.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
