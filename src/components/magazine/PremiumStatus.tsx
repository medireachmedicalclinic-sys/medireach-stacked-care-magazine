import { Link } from "@tanstack/react-router";
import { Lock, ShieldCheck, Sparkles, Clock } from "lucide-react";
import { useSession, useEditionAccess, useMySubmissions } from "@/hooks/use-auth";

/** Shared premium access state for magazine surfaces. */
export function usePremiumAccess() {
  const { user, loading } = useSession();
  const { data: access, isLoading: accessLoading } = useEditionAccess(user?.id);
  const { data: submissions } = useMySubmissions(user?.id);

  const pending = (submissions ?? []).some((s) => s.status === "pending");

  return {
    signedIn: !!user,
    loading: loading || (!!user && accessLoading),
    hasAccess: !!access?.active,
    pending,
  };
}

/** Badge + CTA strip shown on the magazine landing page. */
export function PremiumStatusBar() {
  const { signedIn, loading, hasAccess, pending } = usePremiumAccess();

  return (
    <div className="border-b border-rule bg-background">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-1.5 bg-primary px-3 py-1 font-mono text-[0.625rem] tracking-[0.18em] text-primary-foreground uppercase">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          Premium Edition
        </span>

        {loading ? (
          <span className="font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
            Checking access…
          </span>
        ) : hasAccess ? (
          <>
            <span className="inline-flex items-center gap-1.5 font-mono text-[0.6875rem] tracking-widest text-secondary uppercase">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Full access active
            </span>
            <Link
              to="/stacked-care/account"
              className="ml-auto border border-ink px-4 py-2 font-mono text-[0.6875rem] tracking-widest uppercase transition-colors hover:border-primary hover:text-primary-deep"
            >
              My account
            </Link>
          </>
        ) : pending ? (
          <>
            <span className="inline-flex items-center gap-1.5 font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Payment under review
            </span>
            <Link
              to="/stacked-care/account"
              className="ml-auto border border-ink px-4 py-2 font-mono text-[0.6875rem] tracking-widest uppercase transition-colors hover:border-primary hover:text-primary-deep"
            >
              View status
            </Link>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Free preview — subscribe for the full edition
            </span>
            <div className="ml-auto flex flex-wrap gap-2">
              <Link
                to="/stacked-care/subscribe"
                className="bg-secondary px-4 py-2 font-mono text-[0.6875rem] tracking-widest text-secondary-foreground uppercase transition-colors hover:bg-secondary-deep"
              >
                Subscribe
              </Link>
              {!signedIn ? (
                <Link
                  to="/auth"
                  search={{ redirect: "/stacked-care" }}
                  className="border border-ink px-4 py-2 font-mono text-[0.6875rem] tracking-widest uppercase transition-colors hover:border-primary hover:text-primary-deep"
                >
                  Sign in
                </Link>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
