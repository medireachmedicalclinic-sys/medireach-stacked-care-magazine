import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { PLANS } from "@/lib/subscription";

/** Shown in place of the remaining article body for non-subscribers. */
export function Paywall({
  slug,
  signedIn,
  pending = false,
}: {
  slug: string;
  signedIn: boolean;
  pending?: boolean;
}) {
  return (
    <section
      aria-label="Premium content"
      className="relative mt-10 border-t-2 border-t-primary bg-paper-deep p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 left-0 h-24 bg-gradient-to-b from-transparent to-paper-deep"
      />
      <p className="kicker flex items-center gap-2">
        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
        Premium content
      </p>
      <h2 className="display mt-2 text-2xl">
        {pending
          ? "Your payment is being verified"
          : "Continue reading with a Stacked Care subscription"}
      </h2>
      <p className="mt-3 max-w-xl text-sm text-muted-foreground">
        {pending
          ? "Thanks — the MediReach team is reviewing your M-Pesa confirmation. Verification is usually completed within a few hours, and the full August 2026 Premium Edition unlocks automatically once approved."
          : "You're reading the free preview. The full August 2026 Premium Edition — every section, clinical pearl, research update and opportunity listing — is available to verified subscribers."}
      </p>


      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {PLANS.map((p) => (
          <li key={p.id} className="border border-border bg-background p-5">
            <p className="font-medium">{p.name}</p>
            <p className="display mt-1 text-2xl">
              KES {p.price}
              <span className="ml-1 font-sans text-xs tracking-normal text-muted-foreground">
                / edition
              </span>
            </p>
            <p className="mt-2 text-xs text-muted-foreground">{p.audience}</p>
          </li>
        ))}
      </ul>

      <div className="mt-7 flex flex-wrap gap-3">
        <Link
          to="/stacked-care/subscribe"
          className="bg-secondary px-6 py-3 font-mono text-xs tracking-widest text-secondary-foreground uppercase transition-colors hover:bg-secondary-deep"
        >
          Subscribe to this edition
        </Link>
        {signedIn ? (
          <Link
            to="/stacked-care/verify-payment"
            className="border border-ink px-6 py-3 font-mono text-xs tracking-widest uppercase transition-colors hover:border-primary hover:text-primary-deep"
          >
            I've paid — verify my access
          </Link>
        ) : (
          <Link
            to="/auth"
            search={{ redirect: `/stacked-care/${slug}` }}
            className="border border-ink px-6 py-3 font-mono text-xs tracking-widest uppercase transition-colors hover:border-primary hover:text-primary-deep"
          >
            Sign in to your account
          </Link>
        )}
      </div>
    </section>
  );
}
