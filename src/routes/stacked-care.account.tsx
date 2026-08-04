import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSession, useProfile, useEditionAccess } from "@/hooks/use-auth";
import { Masthead } from "@/components/magazine/Masthead";
import { MagazineFooter } from "@/components/magazine/MagazineFooter";
import { ReaderPrefsProvider } from "@/components/magazine/reader-prefs";
import { CURRENT_EDITION_LABEL } from "@/lib/subscription";

export const Route = createFileRoute("/stacked-care/account")({
  head: () => ({
    meta: [
      { title: "My Account — Stacked Care | MediReach Digital Health" },
      {
        name: "description",
        content:
          "Manage your Stacked Care subscription, check access status for the August 2026 Premium Edition and revisit your bookmarked articles.",
      },
      { property: "og:title", content: "My Account — Stacked Care" },
      { property: "og:description", content: "Your Stacked Care subscription and bookmarks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const { user, loading } = useSession();
  const { data: profile } = useProfile(user?.id);
  const { data: access } = useEditionAccess(user?.id);

  const submissions = useQuery({
    queryKey: ["my-submissions", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payment_submissions")
        .select("id, mpesa_code, amount, edition, status, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <ReaderPrefsProvider>
      <Masthead compact />
      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <p className="kicker">Your account</p>
        <h1 className="display mt-3 text-4xl">
          {profile?.full_name ? profile.full_name : "Stacked Care subscriber"}
        </h1>

        {loading ? null : !user ? (
          <p className="mt-6 text-muted-foreground">
            <Link to="/auth" className="text-primary-deep underline">
              Sign in
            </Link>{" "}
            to view your subscription.
          </p>
        ) : (
          <>
            <section className="mt-8 border-t-2 border-t-primary bg-paper-deep p-7">
              <p className="kicker">Access status</p>
              <h2 className="display mt-2 text-2xl">
                {access ? "Active — full edition unlocked" : "No active subscription"}
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">{CURRENT_EDITION_LABEL}</p>
              {!access ? (
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to="/stacked-care/subscribe"
                    className="bg-secondary px-6 py-3 font-mono text-xs tracking-widest text-secondary-foreground uppercase"
                  >
                    Subscribe
                  </Link>
                  <Link
                    to="/stacked-care/verify-payment"
                    className="border border-ink px-6 py-3 font-mono text-xs tracking-widest uppercase"
                  >
                    Verify a payment
                  </Link>
                </div>
              ) : null}
            </section>

            <section className="mt-10">
              <h2 className="display border-b border-rule pb-3 text-2xl">Payment submissions</h2>
              <ul className="mt-4 divide-y divide-border text-sm">
                {(submissions.data ?? []).map((s) => (
                  <li key={s.id} className="grid grid-cols-[1fr_auto] gap-3 py-3">
                    <span className="min-w-0">
                      <span className="font-mono">{s.mpesa_code}</span>
                      <span className="ml-2 text-muted-foreground">KES {s.amount}</span>
                    </span>
                    <span className="font-mono text-[0.6875rem] tracking-widest uppercase text-muted-foreground">
                      {s.status}
                    </span>
                  </li>
                ))}
                {submissions.data && submissions.data.length === 0 ? (
                  <li className="py-3 text-muted-foreground">No submissions yet.</li>
                ) : null}
              </ul>
            </section>
          </>
        )}
      </main>
      <MagazineFooter />
    </ReaderPrefsProvider>
  );
}
