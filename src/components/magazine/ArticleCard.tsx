import { Link } from "@tanstack/react-router";
import type { Article } from "@/content/types";
import { Clock } from "lucide-react";

type Variant = "feature" | "standard" | "compact";

export function ArticleCard({
  article,
  variant = "standard",
  index,
}: {
  article: Article;
  variant?: Variant;
  index?: number;
}) {
  if (variant === "compact") {
    return (
      <Link
        to="/stacked-care/$slug"
        params={{ slug: article.slug }}
        className="group grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 border-b border-border py-5"
      >
        <div className="min-w-0">
          <p className="kicker">{article.section}</p>
          <h3 className="display mt-1.5 text-lg transition-colors group-hover:text-primary-deep">
            {article.title}
          </h3>
          <p className="mt-1.5 text-sm text-muted-foreground">{article.readingTime} min read</p>
        </div>
        {typeof index === "number" ? (
          <span className="font-display text-3xl text-rule">{String(index + 1).padStart(2, "0")}</span>
        ) : null}
      </Link>
    );
  }

  const isFeature = variant === "feature";

  return (
    <Link
      to="/stacked-care/$slug"
      params={{ slug: article.slug }}
      className={`card-elevated group flex flex-col border border-border ${
        isFeature ? "lg:flex-row" : ""
      }`}
    >
      <div className={`overflow-hidden ${isFeature ? "lg:w-1/2" : ""}`}>
        <img
          src={article.image}
          alt={article.imageAlt}
          loading="lazy"
          width={1600}
          height={1000}
          className={`w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${
            isFeature ? "h-64 lg:h-full" : "h-52"
          }`}
        />
      </div>
      <div className={`flex flex-1 flex-col p-6 sm:p-7 ${isFeature ? "lg:justify-center" : ""}`}>
        <p className="kicker">{article.section}</p>
        <h3
          className={`display mt-3 transition-colors group-hover:text-primary-deep ${
            isFeature ? "text-3xl sm:text-4xl" : "text-xl"
          }`}
        >
          {article.title}
        </h3>
        <p
          className={`mt-3 text-muted-foreground ${
            isFeature ? "text-base" : "line-clamp-3 text-sm"
          }`}
        >
          {article.standfirst}
        </p>
        <div className="mt-5 flex items-center gap-4 border-t border-border pt-4 font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
          <span className="truncate">{article.author}</span>
          <span className="ml-auto flex shrink-0 items-center gap-1.5">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {article.readingTime} min
          </span>
        </div>
      </div>
    </Link>
  );
}
