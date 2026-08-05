import { createFileRoute, Link } from "@tanstack/react-router";
import { edition } from "@/content/august-2026";
import { ArticleCard } from "@/components/magazine/ArticleCard";
import { Masthead } from "@/components/magazine/Masthead";
import { MagazineFooter } from "@/components/magazine/MagazineFooter";
import { ReaderPrefsProvider } from "@/components/magazine/reader-prefs";
import { BookOpen, Sparkles } from "lucide-react";
import { PremiumStatusBar } from "@/components/magazine/PremiumStatus";

export const Route = createFileRoute("/stacked-care/")({
  head: () => ({
    meta: [
      { title: "Stacked Care — August 2026 Premium Edition | MediReach Digital Health" },
      {
        name: "description",
        content:
          "The August 2026 premium digital edition of Stacked Care: AI agents in healthcare, Kenya focus, cybersecurity, health IT infrastructure, research, grants and career intelligence.",
      },
      {
        property: "og:title",
        content: "Stacked Care — August 2026 Premium Edition",
      },
      {
        property: "og:description",
        content:
          "A premium healthcare publication by MediReach Digital Health: AI, cybersecurity, digital health, research and opportunities.",
      },
    ],
  }),
  component: MagazineLanding,
});

function MagazineLanding() {
  const [feature, ...rest] = edition.articles;
  const featured = edition.articles.filter((a) => a.featured).slice(1, 4);

  return (
    <ReaderPrefsProvider>
      <Masthead />
      <PremiumStatusBar />

      <main>
        {/* Cover */}
        <section className="border-b border-rule bg-paper-deep">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-20 lg:px-8">
            <div className="animate-rise">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 bg-primary px-3 py-1 font-mono text-[0.625rem] tracking-[0.18em] text-primary-foreground uppercase">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Premium Edition
                </span>
                <span className="kicker">{edition.issue}</span>
              </div>

              <h1 className="display mt-6 text-5xl sm:text-6xl lg:text-7xl">
                Stacked Care
                <span className="mt-3 block font-sans text-base font-normal tracking-normal text-muted-foreground sm:text-lg">
                  {edition.editionLabel} · published by {edition.publisher}
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-lg text-muted-foreground">
                Healthcare is no longer defined by the walls of a hospital. This edition documents the
                technologies, policies and people extending care to everyone — from autonomous AI agents
                and hospital cyber defence to Kenya's workforce, research and funding landscape.
              </p>

              <ul className="mt-7 flex flex-wrap gap-x-4 gap-y-2 font-mono text-[0.6875rem] tracking-widest text-secondary uppercase">
                {edition.themes.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  to="/stacked-care/$slug"
                  params={{ slug: feature!.slug }}
                  className="inline-flex items-center gap-2 bg-secondary px-6 py-3 font-mono text-xs tracking-widest text-secondary-foreground uppercase transition-colors hover:bg-secondary-deep"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Start reading
                </Link>
                <Link
                  to="/stacked-care/subscribe"
                  className="inline-flex items-center gap-2 border border-ink px-6 py-3 font-mono text-xs tracking-widest uppercase transition-colors hover:border-primary hover:text-primary-deep"
                >
                  Subscribe · from KES 150
                </Link>
              </div>
            </div>

            <figure className="relative mx-auto w-full max-w-md">
              <img
                src={edition.cover}
                alt="Stacked Care August 2026 cover artwork"
                width={1280}
                height={1600}
                className="w-full shadow-[var(--shadow-lift)]"
              />
              <figcaption className="ink-wash absolute inset-x-0 bottom-0 p-6">
                <p className="font-mono text-[0.625rem] tracking-[0.2em] text-primary uppercase">
                  {edition.publisher}
                </p>
                <p className="display mt-1 text-2xl text-white">{edition.tagline}</p>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Featured */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 border-b border-rule pb-4">
            <h2 className="display min-w-0 text-2xl">In this edition</h2>
            <span className="shrink-0 font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
              {edition.articles.length} features
            </span>
          </div>

          <div className="mt-8 grid gap-6">
            <ArticleCard article={feature!} variant="feature" />
            <div className="grid gap-6 md:grid-cols-3">
              {featured.map((a) => (
                <ArticleCard key={a.slug} article={a} />
              ))}
            </div>
          </div>
        </section>

        {/* Full contents + reading experience */}
        <section className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 sm:px-6 lg:grid-cols-[1.4fr_0.6fr] lg:px-8">
          <div>
            <h2 className="display border-b border-rule pb-4 text-2xl">Contents</h2>
            <div className="mt-2">
              {rest.map((a, i) => (
                <ArticleCard key={a.slug} article={a} variant="compact" index={i + 1} />
              ))}
            </div>
          </div>

          <aside className="border-t-2 border-t-primary bg-paper-deep p-7">
            <p className="kicker">The reading experience</p>
            <h3 className="display mt-2 text-2xl">Built for long-form clinical reading</h3>
            <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
              {[
                "Reading progress and sticky article navigation",
                "Adjustable text size and distraction-free focus mode",
                "Light and dark reading themes",
                "Bookmark and share any article",
                "Clinical Pearls, Research Updates and AI Perspectives",
                "Optimised for mobile, tablet and desktop",
              ].map((f) => (
                <li key={f} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </aside>
        </section>
      </main>

      <MagazineFooter />
    </ReaderPrefsProvider>
  );
}
