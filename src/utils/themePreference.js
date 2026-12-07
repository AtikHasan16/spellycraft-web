export const THEME_PREFERENCE_KEY = "spellycraft_theme";

export const THEME_OPTIONS = Object.freeze([
  {
    value: "system",
    label: "System",
    detail: "Follow device appearance",
    isDark: false,
    previewBg: "linear-gradient(135deg, #ffffff 50%, #181417 50%)",
    previewCard: "#f3eef0",
    previewAccent: "#4a2c33",
  },
  {
    value: "light",
    label: "Light Daylight",
    detail: "Crisp white & plum",
    isDark: false,
    previewBg: "#faf8f7",
    previewCard: "#ffffff",
    previewAccent: "#4a2c33",
  },
  {
    value: "dark",
    label: "Plum Night",
    detail: "Soft plum twilight",
    isDark: true,
    previewBg: "#181417",
    previewCard: "#221d21",
    previewAccent: "#53323a",
  },
  {
    value: "dark-charcoal",
    label: "Charcoal Black",
    detail: "Minimal monochrome #121212",
    isDark: true,
    previewBg: "#121212",
    previewCard: "#1b1b1b",
    previewAccent: "#888888",
  },
  {
    value: "dark-slate",
    label: "Midnight Slate",
    detail: "Onyx, Jet Black & Blue Slate",
    isDark: true,
    previewBg: "#0b110d",
    previewCard: "#162a2e",
    previewAccent: "#53627a",
  },
]);

const VALID_THEME_PREFERENCES = new Set(THEME_OPTIONS.map((t) => t.value));

export function isThemePreference(value) {
  return VALID_THEME_PREFERENCES.has(value);
}

export function resolveTheme(preference, systemPrefersDark) {
  if (preference === "light") return "light";
  if (preference === "system") return systemPrefersDark ? "dark" : "light";
  return isThemePreference(preference) ? preference : "light";
}

export function resolveColorScheme(resolvedTheme) {
  return String(resolvedTheme || "").startsWith("dark") ? "dark" : "light";
}
