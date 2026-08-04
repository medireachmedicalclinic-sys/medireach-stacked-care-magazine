import type { Block, CalloutKind, Opportunity } from "@/content/types";
import { headingId } from "@/content/types";
import {
  ArrowUpRight,
  BadgeCheck,
  Brain,
  CalendarClock,
  Check,
  FlaskConical,
  Lightbulb,
  Quote,
  Stethoscope,
  Telescope,
} from "lucide-react";

const calloutMeta: Record<
  CalloutKind,
  { label: string; icon: typeof Brain; tone: "primary" | "secondary" }
> = {
  pearl: { label: "Clinical Pearl", icon: Stethoscope, tone: "primary" },
  research: { label: "Research Update", icon: FlaskConical, tone: "secondary" },
  ai: { label: "AI Perspective", icon: Brain, tone: "secondary" },
  outlook: { label: "Future Outlook", icon: Telescope, tone: "primary" },
  case: { label: "Case Study", icon: BadgeCheck, tone: "primary" },
  insight: { label: "Editorial Insight", icon: Lightbulb, tone: "secondary" },
};

function Callout({
  kind,
  title,
  text,
  items,
}: {
  kind: CalloutKind;
  title: string;
  text?: string | undefined;
  items?: string[] | undefined;
}) {

  const meta = calloutMeta[kind];
  const Icon = meta.icon;
  const accent = meta.tone === "primary" ? "border-l-primary" : "border-l-secondary";
  const chip = meta.tone === "primary" ? "text-primary-deep" : "text-secondary";

  return (
    <aside
      className={`my-9 border-l-4 ${accent} bg-paper-deep px-6 py-6 sm:px-8`}
      aria-label={meta.label}
    >
      <div className={`flex items-center gap-2 ${chip}`}>
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="kicker">{meta.label}</span>
      </div>
      <h4 className="display mt-3 text-xl">{title}</h4>
      {text ? <p className="mt-3 text-[0.975em] leading-relaxed">{text}</p> : null}
      {items?.length ? (
        <ul className="mt-4 space-y-2">
          {items.map((item) => (
            <li key={item} className="flex gap-3 text-[0.95em]">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </aside>
  );
}

function Stars({ count }: { count: number }) {
  return (
    <span className="flex items-center gap-1" aria-label={`${count} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={`h-2 w-6 rounded-full ${i < count ? "bg-primary" : "bg-border"}`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function OpportunityCard({ item }: { item: Opportunity }) {
  return (
    <article className="card-elevated flex flex-col gap-3 border border-border p-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          {item.org ? <p className="kicker">{item.org}</p> : null}
          <h4 className="display mt-1 text-lg">{item.name}</h4>
        </div>
        {item.status ? (
          <span className="shrink-0 bg-accent px-2.5 py-1 font-mono text-[0.625rem] tracking-widest text-accent-foreground uppercase">
            {item.status}
          </span>
        ) : null}
      </div>

      {item.focus?.length ? (
        <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
          {item.focus.map((f) => (
            <li key={f} className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-secondary" aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>
      ) : null}

      <dl className="mt-1 space-y-1.5 text-sm">
        {item.funding ? (
          <div className="flex gap-2">
            <dt className="kicker pt-0.5">Support</dt>
            <dd className="min-w-0">{item.funding}</dd>
          </div>
        ) : null}
        {item.deadline ? (
          <div className="flex gap-2">
            <dt className="kicker pt-0.5">Deadline</dt>
            <dd className="min-w-0 font-medium text-foreground">{item.deadline}</dd>
          </div>
        ) : null}
        {item.bestFor ? (
          <div className="flex gap-2">
            <dt className="kicker pt-0.5">Best for</dt>
            <dd className="min-w-0 text-muted-foreground">{item.bestFor}</dd>
          </div>
        ) : null}
      </dl>

      {item.link ? (
        <a
          href={item.link}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-auto inline-flex items-center gap-1.5 pt-2 font-mono text-xs tracking-wide text-secondary underline decoration-secondary/40 underline-offset-4 transition-colors hover:text-primary-deep"
        >
          Official page
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      ) : null}
    </article>
  );
}

export function BlockRenderer({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "p":
            return (
              <p
                key={index}
                className={
                  block.lead
                    ? "font-display text-[1.25em] leading-snug text-ink"
                    : "mt-6 first:mt-0"
                }
              >
                {block.text}
              </p>
            );

          case "h2":
            return (
              <h2
                key={index}
                id={headingId(block.text)}
                className="display mt-14 scroll-mt-28 text-2xl sm:text-[1.75rem]"
              >
                <span className="hairline mb-4 block w-16" aria-hidden="true" />
                {block.text}
              </h2>
            );

          case "h3":
            return (
              <h3 key={index} className="display mt-9 text-xl text-secondary-deep">
                {block.text}
              </h3>
            );

          case "list":
            return (
              <ul key={index} className="mt-5 grid gap-2.5">
                {block.items.map((item, i) => (
                  <li key={item} className="flex gap-3">
                    {block.style === "check" ? (
                      <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    ) : block.style === "number" ? (
                      <span className="mt-0.5 font-mono text-xs text-secondary">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    ) : (
                      <span
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary"
                        aria-hidden="true"
                      />
                    )}
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            );

          case "quote":
            return (
              <figure key={index} className="my-12 border-y border-rule py-8">
                <Quote className="h-5 w-5 text-primary" aria-hidden="true" />
                <blockquote className="display mt-4 text-[1.6em] leading-tight">
                  {block.text}
                </blockquote>
                {block.cite ? (
                  <figcaption className="kicker mt-4">{block.cite}</figcaption>
                ) : null}
              </figure>
            );

          case "callout":
            return (
              <Callout
                key={index}
                kind={block.kind}
                title={block.title}
                text={block.text}
                items={block.items}
              />
            );

          case "stats":
            return (
              <div key={index} className="my-10 grid gap-px bg-rule sm:grid-cols-3">
                {block.items.map((s) => (
                  <div key={s.label} className="bg-card px-6 py-7">
                    <p className="display text-4xl text-primary-deep">{s.value}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
            );

          case "timeline":
            return (
              <ol key={index} className="my-10 space-y-8 border-l border-rule pl-6 sm:pl-8">
                {block.items.map((t) => (
                  <li key={t.title} className="relative">
                    <span
                      className="absolute -left-[1.9rem] top-1.5 grid h-3 w-3 place-items-center rounded-full bg-primary ring-4 ring-background sm:-left-[2.4rem]"
                      aria-hidden="true"
                    />
                    <p className="kicker flex items-center gap-2">
                      <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.when}
                    </p>
                    <h4 className="display mt-2 text-xl">{t.title}</h4>
                    <p className="mt-2 text-[0.95em] text-muted-foreground">{t.text}</p>
                  </li>
                ))}
              </ol>
            );

          case "process":
            return (
              <ol key={index} className="my-10 grid gap-4 sm:grid-cols-2">
                {block.steps.map((step) => (
                  <li key={step.title} className="border border-border bg-card p-6">
                    <p className="kicker">{step.label}</p>
                    <h4 className="display mt-1.5 text-lg">{step.title}</h4>
                    <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                      {step.items.map((i) => (
                        <li key={i} className="flex gap-2">
                          <span
                            className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary"
                            aria-hidden="true"
                          />
                          {i}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            );

          case "cards":
            return (
              <div key={index} className="my-10 grid gap-4 sm:grid-cols-2">
                {block.items.map((c) => (
                  <div key={c.title} className="border-t-2 border-t-primary bg-paper-deep p-6">
                    <h4 className="display text-lg">{c.title}</h4>
                    <ul className="mt-3 space-y-1.5 text-sm">
                      {c.items.map((i) => (
                        <li key={i} className="flex gap-2 text-muted-foreground">
                          <span
                            className="mt-2 h-1 w-1 shrink-0 rounded-full bg-secondary"
                            aria-hidden="true"
                          />
                          {i}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            );

          case "opportunities":
            return (
              <div key={index} className="my-10 grid gap-4 lg:grid-cols-2">
                {block.items.map((item) => (
                  <OpportunityCard key={item.name} item={item} />
                ))}
              </div>
            );

          case "ratings":
            return (
              <div key={index} className="my-10 border border-border bg-card p-6 sm:p-7">
                <p className="kicker">{block.title}</p>
                <ul className="mt-4 divide-y divide-border">
                  {block.rows.map((row) => (
                    <li
                      key={row.label}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3"
                    >
                      <span className="min-w-0 text-sm">{row.label}</span>
                      <Stars count={row.stars} />
                    </li>
                  ))}
                </ul>
              </div>
            );

          default:
            return null;
        }
      })}
    </>
  );
}
