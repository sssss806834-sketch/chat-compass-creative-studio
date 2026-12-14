import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
export type Language = "en" | "hi";
export const THEME_STORAGE = "vibe_theme";
export const LANGUAGE_STORAGE = "vibe_language";
const PREFS_EVENT = "vibe-prefs";

function subscribe(onChange: () => void) {
  window.addEventListener(PREFS_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(PREFS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    console.error("Could not save this setting", error);
  }
  window.dispatchEvent(new Event(PREFS_EVENT));
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    subscribe,
    () => (read(THEME_STORAGE) === "dark" ? "dark" : "light"),
    () => "light",
  );
}

export function setTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  write(THEME_STORAGE, theme);
}

export function useLanguage(): Language {
  return useSyncExternalStore(
    subscribe,
    () => (read(LANGUAGE_STORAGE) === "hi" ? "hi" : "en"),
    () => "en",
  );
}

export function setLanguage(language: Language) {
  write(LANGUAGE_STORAGE, language);
}

// Runs before the first paint so a saved dark theme never flashes white.
export const THEME_SCRIPT = `try{if(localStorage.getItem("${THEME_STORAGE}")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;
