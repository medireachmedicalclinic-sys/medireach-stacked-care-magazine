import { createFileRoute, Link } from "@tanstack/react-router";
import { EDITIONS } from "@/content/editions";
import { Masthead } from "@/components/magazine/Masthead";
import { MagazineFooter } from "@/components/magazine/MagazineFooter";
import { ReaderPrefsProvider } from "@/components/magazine/reader-prefs";
import { BookOpen } from "lucide-react";

export const Route = createFileRoute("/stacked-care/editions/")({
  head: () => ({
    meta: [
      { title: "Editions — Stacked Care | MediReach Digital Health" },
      {
        name: "description",
        content:
          "Browse every Stacked Care edition from MediReach Digital Health, including the August 2026 premium digital edition.",
      },
      { property: "og:title", content: "Stacked Care Editions" },
      {
        property: "og:description",
        content: "Every edition of Stacked Care, the premium healthcare publication by MediReach Digital Health.",
      },
    ],
  }),
  component: EditionsIndex,
});

function EditionsIndex() {
  return (
    <ReaderPrefsProvider>
      <Masthead compact />
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="kicker">Archive</p>
        <h1 className="display mt-4 text-4xl sm:text-5xl">Editions</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Stacked Care is published by MediReach Digital Health. Each edition is a complete,
          self-contained issue.
        </p>

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {EDITIONS.map((entry) => (
            <article key={entry.slug} className="border border-rule">
              {entry.edition ? (
                <img
                  src={entry.edition.cover}
                  alt={`${entry.label} edition cover`}
                  className="aspect-[4/5] w-full object-cover"
                />
              ) : null}
              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-primary px-2 py-1 font-mono text-[0.625rem] tracking-widest text-primary-foreground uppercase">
                    {entry.status === "current" ? "Current" : "Archive"}
                  </span>
                  <span className="kicker">{entry.issue}</span>
                </div>
                <h2 className="display mt-3 text-2xl">{entry.label}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{entry.summary}</p>
                {entry.status === "current" ? (
                  <Link
                    to="/stacked-care"
                    className="mt-5 inline-flex items-center gap-2 bg-foreground px-4 py-2 font-mono text-[0.6875rem] tracking-widest text-background uppercase"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Read edition
                  </Link>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </main>
      <MagazineFooter />
    </ReaderPrefsProvider>
  );
}
