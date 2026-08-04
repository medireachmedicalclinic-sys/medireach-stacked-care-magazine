import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { Article } from "@/content/types";
import { headingId } from "@/content/types";
import { Bookmark, BookmarkCheck, Focus, Link2, Minus, Plus } from "lucide-react";
import { useReaderPrefs, type ReaderSize } from "./reader-prefs";

const sizes: ReaderSize[] = ["md", "lg", "xl"];

export function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? Math.min(1, window.scrollY / height) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      className="fixed left-0 top-0 z-50 h-[3px] w-full bg-transparent"
      role="progressbar"
      aria-label="Reading progress"
      aria-valuenow={Math.round(progress * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full origin-left bg-primary transition-[transform] duration-150"
        style={{ transform: `scaleX(${progress})`, width: "100%" }}
      />
    </div>
  );
}

export function ReaderControls({ slug }: { slug: string }) {
  const { size, setSize, focus, setFocus, bookmarks, toggleBookmark } = useReaderPrefs();
  const [copied, setCopied] = useState(false);
  const bookmarked = bookmarks.includes(slug);
  const sizeIndex = sizes.indexOf(size);

  const share = async () => {
    const url = typeof window === "undefined" ? "" : window.location.href;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* sharing cancelled */
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center border border-border">
        <button
          type="button"
          aria-label="Decrease text size"
          disabled={sizeIndex <= 0}
          onClick={() => setSize(sizes[Math.max(0, sizeIndex - 1)]!)}
          className="grid h-9 w-9 place-items-center text-muted-foreground transition-colors hover:text-primary-deep disabled:opacity-40"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <span className="border-x border-border px-3 font-mono text-[0.625rem] tracking-widest uppercase">
          Aa
        </span>
        <button
          type="button"
          aria-label="Increase text size"
          disabled={sizeIndex >= sizes.length - 1}
          onClick={() => setSize(sizes[Math.min(sizes.length - 1, sizeIndex + 1)]!)}
          className="grid h-9 w-9 place-items-center text-muted-foreground transition-colors hover:text-primary-deep disabled:opacity-40"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => setFocus(!focus)}
        aria-pressed={focus}
        className={`inline-flex h-9 items-center gap-2 border px-3 font-mono text-[0.625rem] tracking-widest uppercase transition-colors ${
          focus
            ? "border-primary bg-accent text-accent-foreground"
            : "border-border text-muted-foreground hover:border-primary hover:text-primary-deep"
        }`}
      >
        <Focus className="h-3.5 w-3.5" aria-hidden="true" />
        Focus
      </button>

      <button
        type="button"
        onClick={() => toggleBookmark(slug)}
        aria-pressed={bookmarked}
        className={`inline-flex h-9 items-center gap-2 border px-3 font-mono text-[0.625rem] tracking-widest uppercase transition-colors ${
          bookmarked
            ? "border-primary bg-accent text-accent-foreground"
            : "border-border text-muted-foreground hover:border-primary hover:text-primary-deep"
        }`}
      >
        {bookmarked ? (
          <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {bookmarked ? "Saved" : "Save"}
      </button>

      <button
        type="button"
        onClick={share}
        className="inline-flex h-9 items-center gap-2 border border-border px-3 font-mono text-[0.625rem] tracking-widest text-muted-foreground uppercase transition-colors hover:border-primary hover:text-primary-deep"
      >
        <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
        {copied ? "Copied" : "Share"}
      </button>
    </div>
  );
}

export function TableOfContents({ article }: { article: Article }) {
  const headings = article.blocks.flatMap((b) => (b.type === "h2" ? [b.text] : []));
  if (headings.length === 0) return null;

  return (
    <nav aria-label="In this article" className="border-t border-rule pt-5">
      <p className="kicker">In this article</p>
      <ol className="mt-3 space-y-2 text-sm">
        {headings.map((h, i) => (
          <li key={h} className="flex gap-3">
            <span className="font-mono text-[0.625rem] text-muted-foreground">
              {String(i + 1).padStart(2, "0")}
            </span>
            <a
              href={`#${headingId(h)}`}
              className="text-muted-foreground transition-colors hover:text-primary-deep"
            >
              {h}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function BackToEdition() {
  return (
    <Link
      to="/stacked-care"
      className="kicker inline-flex items-center gap-2 transition-colors hover:text-primary-deep"
    >
      ← Back to the August 2026 edition
    </Link>
  );
}
