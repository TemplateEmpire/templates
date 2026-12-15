import { SURFACE } from "@/lib/tokens";

export type StoredTheme = "dark" | "light" | "system";
export type ResolvedStoredTheme = "dark" | "light";

export const THEME_STORAGE_KEY = "te-theme";
export const THEME_EVENT = "theme-change";
export const THEME_COLOR = {
  dark: SURFACE.deep,
  light: SURFACE.lightDeep,
} as const;

export function readStoredTheme(fallback: StoredTheme = "dark"): StoredTheme {
  if (typeof window === "undefined") return fallback;

  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "dark" || value === "light" || value === "system" ? value : fallback;
  } catch {
    return fallback;
  }
}

export function writeStoredTheme(theme: StoredTheme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked in private/corporate contexts; the DOM class still updates.
  }
}

export function emitThemeChange(): void {
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function applyTheme(theme: ResolvedStoredTheme): void {
  document.documentElement.classList.toggle("light", theme === "light");
  const selector = 'meta[name="theme-color"][data-te-theme-color]';
  const existing = document.head.querySelector<HTMLMetaElement>(selector);
  const meta = existing ?? document.createElement("meta");
  meta.name = "theme-color";
  meta.dataset.teThemeColor = "true";
  meta.content = THEME_COLOR[theme];
  if (!existing) document.head.appendChild(meta);
}
