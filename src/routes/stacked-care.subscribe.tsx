import { createFileRoute, Link } from "@tanstack/react-router";
import { edition } from "@/content/august-2026";
import { Masthead } from "@/components/magazine/Masthead";
import { MagazineFooter } from "@/components/magazine/MagazineFooter";
import { ReaderPrefsProvider } from "@/components/magazine/reader-prefs";
import { PLANS, PAYMENT_STEPS, MPESA } from "@/lib/subscription";
import { Check, Smartphone, Sparkles } from "lucide-react";

export const Route = createFileRoute("/stacked-care/subscribe")({
  head: () => ({
    meta: [
      { title: "Subscribe — Stacked Care August 2026 Premium Edition | MediReach" },
      {
        name: "description",
        content:
          "Subscribe to the Stacked Care August 2026 Premium Edition. Healthcare Professional KES 300, Healthcare Student KES 150. Pay by M-Pesa Buy Goods Till 6473886.",
      },
      { property: "og:title", content: "Subscribe — Stacked Care August 2026 Premium Edition" },
      {
        property: "og:description",
        content:
          "Premium digital health journalism from MediReach Digital Health. Professional KES 300 · Student KES 150.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/stacked-care/subscribe" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Periodical",
          name: "Stacked Care",
          issn: undefined,
          publisher: { "@type": "Organization", name: "MediReach Digital Health" },
          hasPart: {
            "@type": "PublicationIssue",
            issueNumber: "August 2026",
            datePublished: "2026-08-01",
            name: "Stacked Care — August 2026 Premium Edition",
          },
          offers: PLANS.map((p) => ({
            "@type": "Offer",
            name: p.name,
            price: p.price,
            priceCurrency: p.currency,
            category: "Digital magazine subscription",
          })),
        }),
      },
    ],
  }),
  component: SubscribePage,
});

function SubscribePage() {
  return (
    <ReaderPrefsProvider>
      <Masthead compact />

      <main>
        <section className="border-b border-rule bg-paper-deep">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-primary px-3 py-1 font-mono text-[0.625rem] tracking-[0.18em] text-primary-foreground uppercase">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                August 2026 Premium Edition
              </span>
              <h1 className="display mt-6 text-4xl sm:text-5xl">
                Subscribe to Stacked Care
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted-foreground">
                {edition.tagline}. Fourteen sections of original healthcare reporting from MediReach
                Digital Health — AI agents in care delivery, Kenya's workforce and policy landscape,
                hospital cyber defence, health IT, research, grants, scholarships and careers.
              </p>
              <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 font-mono text-[0.6875rem] tracking-widest text-secondary uppercase">
                {edition.themes.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <figure className="mx-auto w-full max-w-sm">
              <img
                src={edition.cover}
                alt="Stacked Care August 2026 premium edition cover"
                width={1280}
                height={1600}
                className="w-full shadow-[var(--shadow-lift)]"
              />
            </figure>
          </div>
        </section>

        {/* Pricing */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="display border-b border-rule pb-4 text-2xl">Choose your edition</h2>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {PLANS.map((plan) => (
              <article key={plan.id} className="border border-border bg-background p-7">
                <p className="kicker">{plan.name}</p>
                <p className="display mt-2 text-4xl">
                  KES {plan.price}
                  <span className="ml-2 font-sans text-sm tracking-normal text-muted-foreground">
                    one-off · this edition
                  </span>
                </p>
                <p className="mt-3 text-sm text-muted-foreground">{plan.audience}</p>

                <p className="kicker mt-6">Who it's for</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {plan.who.map((w) => (
                    <li
                      key={w}
                      className="border border-border px-2 py-0.5 font-mono text-[0.625rem] tracking-wide text-muted-foreground uppercase"
                    >
                      {w}
                    </li>
                  ))}
                </ul>

                <p className="kicker mt-6">What you get</p>
                <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                  {plan.benefits.map((b) => (
                    <li key={b} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      {b}
                    </li>
                  ))}
                </ul>

                <Link
                  to="/stacked-care/verify-payment"
                  search={{ plan: plan.id }}
                  className="mt-7 inline-block w-full bg-secondary px-6 py-3 text-center font-mono text-xs tracking-widest text-secondary-foreground uppercase transition-colors hover:bg-secondary-deep"
                >
                  {plan.cta}
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* Payment instructions */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="grid gap-10 border-t-2 border-t-primary bg-paper-deep p-7 lg:grid-cols-[1fr_1fr]">
            <div>
              <p className="kicker flex items-center gap-2">
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                {MPESA.method}
              </p>
              <h2 className="display mt-2 text-2xl">How to pay</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Till Number{" "}
                <strong className="font-mono text-base text-foreground">{MPESA.tillNumber}</strong>
              </p>
              <ol className="mt-5 space-y-2 text-sm text-muted-foreground">
                {PAYMENT_STEPS.map((step, i) => (
                  <li key={step} className="flex gap-3">
                    <span className="font-mono text-xs text-primary">{i + 1}.</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="display text-2xl">After paying</h3>
              <p className="mt-3 text-sm text-muted-foreground">
                Submit your M-Pesa confirmation code on the verification page. Access will be
                activated after payment verification by the MediReach Digital Health team.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/stacked-care/verify-payment"
                  className="bg-primary px-6 py-3 font-mono text-xs tracking-widest text-primary-foreground uppercase transition-colors hover:bg-primary-deep"
                >
                  Verify my payment
                </Link>
                <Link
                  to="/auth"
                  search={{ mode: "signup" }}
                  className="border border-ink px-6 py-3 font-mono text-xs tracking-widest uppercase transition-colors hover:border-primary hover:text-primary-deep"
                >
                  Create an account
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <MagazineFooter />
    </ReaderPrefsProvider>
  );
}
