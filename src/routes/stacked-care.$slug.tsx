import { createFileRoute, notFound } from "@tanstack/react-router";
import { getArticle, relatedArticles } from "@/content/august-2026";
import { BlockRenderer } from "@/components/magazine/BlockRenderer";
import { ArticleCard } from "@/components/magazine/ArticleCard";
import { Masthead } from "@/components/magazine/Masthead";
import { MagazineFooter } from "@/components/magazine/MagazineFooter";
import { ReaderPrefsProvider } from "@/components/magazine/reader-prefs";
import {
  BackToEdition,
  ReaderControls,
  ReadingProgress,
  TableOfContents,
} from "@/components/magazine/ReaderControls";
import { Clock } from "lucide-react";
import type { Article } from "@/content/types";
import { Paywall } from "@/components/magazine/Paywall";
import { usePremiumAccess } from "@/components/magazine/PremiumStatus";
import { FREE_PREVIEW_BLOCKS, isFreeArticle } from "@/lib/subscription";
import { ArticleViewTracker } from "@/components/magazine/ArticleViewTracker";
import { useSession } from "@/hooks/use-auth";


export const Route = createFileRoute("/stacked-care/$slug")({
  loader: ({ params }) => {
    const article = getArticle(params.slug);
    if (!article) throw notFound();
    return { article, related: relatedArticles(params.slug) };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Article unavailable — Stacked Care" }, { name: "robots", content: "noindex" }],
      };
    }
    const { article } = loaderData;
    const title = `${article.title} — Stacked Care`;
    return {
      meta: [
        { title },
        { name: "description", content: article.standfirst.slice(0, 155) },
        { property: "og:title", content: article.title },
        { property: "og:description", content: article.standfirst.slice(0, 155) },
        { property: "article:section", content: article.section },
      ],
    };
  },
  component: ArticleReader,
});

function ArticleReader() {
  const { article, related } = Route.useLoaderData();
  const { signedIn, loading, hasAccess, pending } = usePremiumAccess();
  const { user } = useSession();

  const gated = !isFreeArticle(article.slug) && !hasAccess;
  const blocks = gated ? article.blocks.slice(0, FREE_PREVIEW_BLOCKS) : article.blocks;



  return (
    <ReaderPrefsProvider>
      <ArticleViewTracker
        slug={article.slug}
        title={article.title}
        section={article.section}
        subscriber={hasAccess}
        userId={user?.id}
      />
      <ReadingProgress />
      <Masthead compact />

      <main>
        <article>
          <header className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
            <p className="kicker">{article.section}</p>
            <h1 className="display mt-4 text-4xl sm:text-5xl">{article.title}</h1>
            {article.subtitle ? (
              <p className="mt-4 font-display text-xl text-muted-foreground">{article.subtitle}</p>
            ) : null}
            <p className="mt-6 text-lg text-muted-foreground">{article.standfirst}</p>

            <div className="mt-8 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-y border-rule py-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{article.author}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {article.authorRole ?? "STACKED CARE"} · {article.displayDate}
                </p>
              </div>
              <span className="flex shrink-0 items-center gap-1.5 font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {article.readingTime} min
              </span>
            </div>

            <div className="focus-hide mt-5">
              <ReaderControls slug={article.slug} />
            </div>
          </header>

          <figure className="focus-hide mx-auto mt-10 max-w-5xl px-4 sm:px-6">
            <img
              src={article.image}
              alt={article.imageAlt}
              width={1600}
              height={1000}
              className="w-full object-cover"
            />
            <figcaption className="mt-3 font-mono text-[0.6875rem] tracking-wide text-muted-foreground">
              {article.imageAlt}
            </figcaption>
          </figure>

          <div className="mx-auto mt-14 grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.28fr_1fr] lg:px-8">
            <aside className="focus-hide lg:sticky lg:top-28 lg:h-fit">
              <TableOfContents article={article} />
              <div className="mt-6 flex flex-wrap gap-2">
                {article.tags.map((t: string) => (
                  <span
                    key={t}
                    className="border border-border px-2.5 py-1 font-mono text-[0.625rem] tracking-widest text-muted-foreground uppercase"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </aside>

            <div className="prose-reader mx-auto max-w-2xl lg:mx-0">
              <BlockRenderer blocks={blocks} />

              {gated && !loading ? (
                <Paywall slug={article.slug} signedIn={signedIn} pending={pending} />
              ) : null}



              <div className="mt-16 border-t border-rule pt-6">
                <BackToEdition />
              </div>
            </div>
          </div>
        </article>

        <section className="focus-hide mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="display border-b border-rule pb-4 text-2xl">Related reading</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {related.map((a: Article) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </section>
      </main>

      <MagazineFooter />
    </ReaderPrefsProvider>
  );
}
