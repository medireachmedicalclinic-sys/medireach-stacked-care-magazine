import { Link } from "@tanstack/react-router";
import { edition } from "@/content/august-2026";
import { Moon, Sun, UserRound } from "lucide-react";
import { useReaderPrefs } from "./reader-prefs";
import { usePremiumAccess } from "./PremiumStatus";

export function Masthead({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useReaderPrefs();
  const { signedIn, hasAccess } = usePremiumAccess();


  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/92 backdrop-blur-md">
      <div className="hairline" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/stacked-care" className="min-w-0 group">
          <p className="kicker">{edition.publisher}</p>
          <p className="display truncate text-lg leading-none tracking-tight group-hover:text-primary-deep sm:text-xl">
            Stacked&nbsp;Care
          </p>
        </Link>

        <div className="flex shrink-0 items-center gap-3">
          {!compact ? (
            <span className="hidden font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase md:inline">
              {edition.issue} · August 2026
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Switch to light reading" : "Switch to dark reading"}
            className="grid h-9 w-9 place-items-center border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary-deep"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
