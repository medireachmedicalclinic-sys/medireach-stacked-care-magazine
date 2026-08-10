import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { getEdition } from "@/content/editions";

// The August 2026 reader lives at /stacked-care/$slug. This route keeps the
// reusable per-edition URL shape working without duplicating the ArticleReader.
export const Route = createFileRoute("/stacked-care/editions/$edition/$slug")({
  loader: ({ params }) => {
    const entry = getEdition(params.edition);
    const article = entry?.edition?.articles.find((a) => a.slug === params.slug);
    if (article) {
      throw redirect({ to: "/stacked-care/$slug", params: { slug: params.slug } });
    }
    return { edition: params.edition, slug: params.slug };
  },
  head: () => ({
    meta: [
      { title: "Edition article unavailable — Stacked Care" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MissingEditionArticle,
});

function MissingEditionArticle() {
  const { edition, slug } = Route.useLoaderData();
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-4 text-center">
      <p className="kicker">Stacked Care</p>
      <h1 className="display mt-4 text-3xl">This article isn't in that edition</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        We couldn't find “{slug}” in the {edition} edition.
      </p>
      <Link
        to="/stacked-care/editions"
        className="mt-8 inline-flex items-center justify-center bg-primary px-4 py-2 font-mono text-[0.6875rem] tracking-widest text-primary-foreground uppercase"
      >
        Browse editions
      </Link>
    </main>
  );
}
