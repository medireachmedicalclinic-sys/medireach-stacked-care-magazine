import { createFileRoute, Link, useSearch, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { toast } from "sonner";
import { ShieldCheck, KeyRound, Lock } from "lucide-react";
import { useSession } from "@/hooks/use-auth";
import { getAmbassadorInvite, claimAmbassadorInvite } from "@/lib/ambassador.functions";
import { AMBASSADOR_AUDIENCES, COMMISSION_RATE, commissionFor } from "@/lib/ambassador";

const searchSchema = z.object({ token: z.string().trim().max(128).optional() });

export const Route = createFileRoute("/partner/ambassador")({
  validateSearch: (search) => searchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Private Ambassador Invitation — Stacked Care Partner Programme" },
      {
        name: "description",
        content:
          "Private, invitation-only Stacked Care Ambassador Programme for MediReach Digital Health partners.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Stacked Care Ambassador Programme" },
      { property: "og:description", content: "Invitation-only partner programme." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AmbassadorInvitePage,
});

function AmbassadorInvitePage() {
  const { token } = useSearch({ from: "/partner/ambassador" });
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const fetchInvite = useServerFn(getAmbassadorInvite);
  const claim = useServerFn(claimAmbassadorInvite);

  const invite = useQuery({
    queryKey: ["ambassador-invite", token],
    enabled: !!token,
    queryFn: () => fetchInvite({ data: { token: token! } }),
  });

  const claimMutation = useMutation({
    mutationFn: () => claim({ data: { token: token! } }),
    onSuccess: () => {
      toast.success("Ambassador access activated");
      void navigate({ to: "/ambassador/dashboard" });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="min-h-screen bg-paper-deep">
      <header className="border-b border-rule bg-background">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-5 sm:px-6">
          <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
          <p className="kicker">MediReach Digital Health · Private partner access</p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <p className="kicker">Stacked Care</p>
        <h1 className="display mt-3 text-4xl">Ambassador Programme</h1>
        <p className="mt-4 text-muted-foreground">
          A confidential partner programme for a selected cohort of healthcare students and digital
          health advocates. Access is by invitation and approval only — there is no public
          registration.
        </p>

        {!token ? (
          <div className="mt-10 border-t-2 border-t-secondary bg-background p-7">
            <p className="kicker flex items-center gap-2">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              Invitation required
            </p>
            <h2 className="display mt-2 text-2xl">This page needs a private invitation link</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Ambassadors are selected by the MediReach Digital Health editorial team. If you were
              invited, open the personal link sent to you. Already activated?{" "}
              <Link to="/ambassador/dashboard" className="text-primary-deep underline">
                Go to your dashboard
              </Link>
              .
            </p>
            <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
              {AMBASSADOR_AUDIENCES.map((a) => (
                <dd key={a} className="border-l-2 border-l-primary/40 pl-3 text-muted-foreground">
                  {a}
                </dd>
              ))}
            </dl>
          </div>
        ) : invite.isLoading ? (
          <p className="mt-10 font-mono text-xs tracking-widest uppercase">Checking invitation…</p>
        ) : !invite.data?.valid ? (
          <div className="mt-10 border-t-2 border-t-destructive bg-background p-7">
            <h2 className="display text-2xl">This invitation is not valid</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              The link may have expired or been withdrawn. Contact the MediReach team for a new
              invitation.
            </p>
          </div>
        ) : (
          <div className="mt-10 border-t-2 border-t-primary bg-background p-7">
            <p className="kicker flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Invitation verified
            </p>
            <h2 className="display mt-2 text-2xl">Welcome, {invite.data.full_name}</h2>
            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <Detail label="Ambassador ID" value={invite.data.ambassador_code} />
              <Detail label="Referral code" value={invite.data.referral_code} />
              <Detail label="Institution" value={invite.data.institution ?? "—"} />
              <Detail label="Course / profession" value={invite.data.course ?? "—"} />
            </dl>

            <div className="mt-6 border-t border-rule pt-5 text-sm text-muted-foreground">
              <p>
                Commission: <strong>{Math.round(COMMISSION_RATE * 100)}%</strong> of every active
                subscription you refer — KES {commissionFor("student")} per student subscriber and
                KES {commissionFor("professional")} per healthcare professional subscriber, for as
                long as the subscription stays active.
              </p>
            </div>

            {invite.data.suspended ? (
              <p className="mt-6 text-sm text-destructive">
                This ambassador account is currently disabled.
              </p>
            ) : loading ? null : !user ? (
              <Link
                to="/auth"
                search={{ mode: "signup", redirect: `/partner/ambassador?token=${token}` }}
                className="mt-6 inline-flex bg-primary px-6 py-3 font-mono text-xs tracking-widest text-primary-foreground uppercase transition-colors hover:bg-primary-deep"
              >
                Create your ambassador account
              </Link>
            ) : (
              <button
                onClick={() => claimMutation.mutate()}
                disabled={claimMutation.isPending}
                className="mt-6 inline-flex bg-primary px-6 py-3 font-mono text-xs tracking-widest text-primary-foreground uppercase transition-colors hover:bg-primary-deep disabled:opacity-60"
              >
                {claimMutation.isPending ? "Activating…" : "Activate ambassador access"}
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="kicker">{label}</dt>
      <dd className="mt-1 font-mono text-sm">{value}</dd>
    </div>
  );
}
