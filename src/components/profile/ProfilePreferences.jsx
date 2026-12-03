import { useEffect, useState } from "react";
import {
  HiCheckCircle,
  HiLanguage,
  HiSwatch,
} from "react-icons/hi2";
import { supabase } from "../../services/supabaseClient";
import { MEANING_LANGUAGES } from "../../utils/meaningLanguages";
import { THEME_OPTIONS } from "../../utils/themePreference";
import { useTheme } from "../../context/ThemeContext";

export default function ProfilePreferences({ userId }) {
  const { theme, setTheme } = useTheme();
  const [language, setLanguage] = useState("en");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function loadPreference() {
      if (!userId) return;
      setLoading(true);
      setErrorMessage("");
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("preferred_meaning_language")
          .eq("id", userId)
          .maybeSingle();

        if (!active) return;
        if (error) {
          setErrorMessage("Could not load your language preference. Please retry.");
        } else {
          const savedLanguage = data?.preferred_meaning_language || "en";
          setLanguage(
            MEANING_LANGUAGES.some((item) => item.code === savedLanguage)
              ? savedLanguage
              : "en",
          );
        }
      } catch {
        if (active) {
          setErrorMessage("Could not load your language preference. Please retry.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPreference();
    return () => {
      active = false;
    };
  }, [userId]);

  const handleSave = async (event) => {
    event.preventDefault();
    if (!userId || saving) return;
    setSaving(true);
    setMessage("");
    setErrorMessage("");

    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({ preferred_meaning_language: language })
        .eq("id", userId)
        .select("id")
        .maybeSingle();

      if (error || !data) {
        setErrorMessage("Could not save your preference. Please try again.");
      } else {
        setMessage("Meaning language preference saved.");
      }
    } catch {
      setErrorMessage("Could not save your preference. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-labelledby="profile-preferences-title"
      className="grid grid-cols-1 gap-5 lg:grid-cols-12"
    >
      {/* Swatch Preview Appearance Card (8 cols) */}
      <div
        className="theme-card rounded-3xl p-5 sm:p-6 space-y-4 lg:col-span-8"
        aria-labelledby="appearance-title"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-plum-light text-plum">
              <HiSwatch className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="profile-preferences-title" className="text-base sm:text-lg font-bold text-body-dark">
                Appearance &amp; Dark Palettes
              </h2>
              <p className="text-xs text-muted-label">
                Instant site-wide color preference stored in this browser.
              </p>
            </div>
          </div>
          <span className="imlaa-badge text-[11px] font-bold uppercase tracking-wider">
            {THEME_OPTIONS.find((item) => item.value === theme)?.label || "System"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {THEME_OPTIONS.map((option) => {
            const selected = theme === option.value;
            return (
              <label
                key={option.value}
                className={`group relative flex cursor-pointer flex-col rounded-2xl border-2 p-2.5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] ${
                  selected
                    ? "border-plum bg-plum-light/60 ring-2 ring-plum/20"
                    : "theme-card-soft border-transparent hover:border-plum/35"
                }`}
              >
                <input
                  type="radio"
                  name="appearance"
                  value={option.value}
                  checked={selected}
                  onChange={() => setTheme(option.value)}
                  className="sr-only"
                />

                {/* Miniature UI Swatch Canvas */}
                <div
                  aria-hidden="true"
                  className="mb-2.5 flex h-16 flex-col justify-between rounded-xl border border-black/15 p-2 shadow-inner"
                  style={{ background: option.previewBg }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="h-2 w-8 rounded-full opacity-90"
                      style={{ background: option.previewAccent }}
                    />
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: option.previewAccent }}
                    />
                  </div>
                  <div
                    className="h-6 w-full rounded-lg border border-black/10 px-1.5 flex items-center gap-1"
                    style={{ background: option.previewCard }}
                  >
                    <span
                      className="h-1.5 w-10 rounded-full opacity-80"
                      style={{ background: option.previewAccent }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1 px-0.5">
                  <span className="truncate text-xs font-bold text-body-dark">
                    {option.label}
                  </span>
                  {selected && (
                    <HiCheckCircle className="h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
                  )}
                </div>
                <span className="px-0.5 text-[10px] text-muted-label leading-snug line-clamp-1">
                  {option.detail}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Meaning Language Bento Card (4 cols) */}
      <div
        className="theme-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 space-y-4 lg:col-span-4"
        aria-labelledby="meaning-language-title"
      >
        <div className="space-y-2">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-plum-light text-plum">
              <HiLanguage className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 id="meaning-language-title" className="text-base font-bold text-body-dark">
                Meaning Language
              </h3>
              <p className="mt-0.5 text-xs text-muted-label leading-relaxed">
                Choose the translation language shown alongside English definitions.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <label className="block space-y-1">
            <span className="sr-only">Meaning language</span>
            <select
              value={language}
              onChange={(event) => {
                setLanguage(event.target.value);
                setMessage("");
              }}
              disabled={loading || saving}
              className="imlaa-input min-h-11 w-full rounded-xl"
            >
              {MEANING_LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            disabled={loading || saving}
            className="imlaa-btn-primary min-h-11 w-full text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Preference"}
          </button>

          {message && (
            <p role="status" className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <HiCheckCircle className="h-4 w-4 shrink-0" />
              {message}
            </p>
          )}
          {errorMessage && (
            <p role="alert" className="text-xs font-medium text-rose-700">
              {errorMessage}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
