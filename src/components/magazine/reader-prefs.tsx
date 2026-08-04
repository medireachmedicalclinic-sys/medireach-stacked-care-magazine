import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type ReaderSize = "md" | "lg" | "xl";
export type Theme = "light" | "dark";

type Prefs = {
  theme: Theme;
  size: ReaderSize;
  focus: boolean;
  bookmarks: string[];
  setTheme: (t: Theme) => void;
  setSize: (s: ReaderSize) => void;
  setFocus: (f: boolean) => void;
  toggleBookmark: (slug: string) => void;
};

const STORAGE_KEY = "stacked-care-reader";

const ReaderPrefsContext = createContext<Prefs | null>(null);

export function ReaderPrefsProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [size, setSize] = useState<ReaderSize>("md");
  const [focus, setFocus] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Read persisted prefs after hydration to avoid SSR mismatches.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          theme: Theme;
          size: ReaderSize;
          focus: boolean;
          bookmarks: string[];
        }>;
        if (parsed.theme) setTheme(parsed.theme);
        if (parsed.size) setSize(parsed.size);
        if (typeof parsed.focus === "boolean") setFocus(parsed.focus);
        if (Array.isArray(parsed.bookmarks)) setBookmarks(parsed.bookmarks);
      }
    } catch {
      /* ignore unreadable storage */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, size, focus, bookmarks }));
    } catch {
      /* ignore write failures */
    }
  }, [loaded, theme, size, focus, bookmarks]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.dataset["readerSize"] = size;
    root.dataset["readerFocus"] = focus ? "on" : "off";
  }, [theme, size, focus]);

  const value = useMemo<Prefs>(
    () => ({
      theme,
      size,
      focus,
      bookmarks,
      setTheme,
      setSize,
      setFocus,
      toggleBookmark: (slug: string) =>
        setBookmarks((prev) =>
          prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
        ),
    }),
    [theme, size, focus, bookmarks],
  );

  return <ReaderPrefsContext.Provider value={value}>{children}</ReaderPrefsContext.Provider>;
}

export function useReaderPrefs(): Prefs {
  const ctx = useContext(ReaderPrefsContext);
  if (!ctx) throw new Error("useReaderPrefs must be used inside ReaderPrefsProvider");
  return ctx;
}
