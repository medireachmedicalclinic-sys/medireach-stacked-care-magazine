import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy, Lock, TrendingUp, Wallet, Megaphone } from "lucide-react";
import { useSession } from "@/hooks/use-auth";
import { getAmbassadorPortal } from "@/lib/ambassador.functions";
import { marketingResources, referralLink } from "@/lib/ambassador";

export const Route = createFileRoute("/ambassador/dashboard")({
  head: () => ({
    meta: [
      { title: "Ambassador Dashboard — Stacked Care Partner Programme" },
      {
        name: "description",
        content:
          "Private performance, commission and marketing dashboard for approved Stacked Care ambassadors.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Stacked Care Ambassador Dashboard" },
      { property: "og:description", content: "Private ambassador workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AmbassadorDashboard,
});

function AmbassadorDashboard() {
  const { user, loading } = useSession();
  const fetchPortal = useServerFn(getAmbassadorPortal);
  const portal = useQuery({
    queryKey: ["ambassador-portal", user?.id],
    enabled: !!user,
    queryFn: () => fetchPortal({ data: undefined }),
  });

  if (loading || (user && portal.isLoading)) {
    return <Gate title="Loading your ambassador workspace…" />;
  }
  if (!user) {
    return (
      <Gate title="Sign in to your ambassador account">
        <Link
          to="/auth"
          search={{ mode: "signin", redirect: "/ambassador/dashboard" }}
          className="mt-5 inline-flex bg-primary px-6 py-3 font-mono text-xs tracking-widest text-primary-foreground uppercase"
        >
          Sign in
        </Link>
      </Gate>
    );
  }
  const data = portal.data;
  if (!data?.ambassador) {
    return (
      <Gate title="Ambassador access requires approval">
        <p className="mt-3 text-sm text-muted-foreground">
          The Stacked Care Ambassador Programme is invitation-only. If you were selected, open the
          private invitation link sent to you by the MediReach Digital Health team.
        </p>
      </Gate>
    );
  }

  const amb = data.ambassador;
  return <Portal data={{ ...data, ambassador: amb }} />;
}

type PortalData = Awaited<ReturnType<typeof getAmbassadorPortal>> & {
  ambassador: NonNullable<Awaited<ReturnType<typeof getAmbassadorPortal>>["ambassador"]>;
};

function Portal({ data }: { data: PortalData }) {
  const amb = data.ambassador;
  const clicks = data.clicks ?? [];
  const referrals = data.referrals ?? [];
  const commissions = data.commissions ?? [];
  const [tab, setTab] = useState<"performance" | "wallet" | "marketing">("performance");

  const link = useMemo(
    () =>
      referralLink(
        amb.referral_code,
        typeof window === "undefined" ? undefined : window.location.origin,
      ),
    [amb.referral_code],
  );

  const wallet = useMemo(() => {
    const sum = (s: string) =>
      commissions.filter((c) => c.status === s).reduce((t, c) => t + Number(c.amount), 0);
    const paid = sum("paid");
    const total = commissions.reduce((t, c) => t + Number(c.amount), 0);
    return {
      total,
      pending: sum("pending"),
      approved: sum("approved"),
      paid,
      // everything not yet paid out
      pendingAll: total - paid,
    };
  }, [commissions]);

  /** Subscription revenue the ambassador generated for the magazine. */
  const revenue = useMemo(
    () => commissions.reduce((t, c) => t + Number(c.plan_amount), 0),
    [commissions],
  );


  const monthly = useMemo(() => {
    const map = new Map<string, { referrals: number; earnings: number }>();
    for (const r of referrals) {
      const k = String(r.created_at).slice(0, 7);
      const e = map.get(k) ?? { referrals: 0, earnings: 0 };
      e.referrals += 1;
      map.set(k, e);
    }
    for (const c of commissions) {
      const k = String(c.period_month).slice(0, 7);
      const e = map.get(k) ?? { referrals: 0, earnings: 0 };
      e.earnings += Number(c.amount);
      map.set(k, e);
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [referrals, commissions]);

  const conversion = clicks.length ? (referrals.length / clicks.length) * 100 : 0;

  function copy(value: string, label: string) {
    void navigator.clipboard.writeText(value).then(
      () => toast.success(`${label} copied`),
      () => toast.error("Could not copy"),
    );
  }

  return (
    <div className="min-h-screen bg-paper-deep">
      <header className="border-b border-rule bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
            <p className="kicker">Stacked Care · Private ambassador workspace</p>
          </div>
          <p className="font-mono text-xs tracking-widest uppercase">{amb.ambassador_code}</p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <p className="kicker">Ambassador</p>
        <h1 className="display mt-2 text-4xl">{amb.full_name}</h1>

        <section className="mt-8 grid gap-6 border-t-2 border-t-primary bg-background p-6 lg:grid-cols-[1.1fr_0.9fr]">
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <Detail label="Email" value={amb.email} />
            <Detail label="Phone" value={amb.phone ?? "—"} />
            <Detail label="Institution" value={amb.institution ?? "—"} />
            <Detail label="Course / profession" value={amb.course ?? "—"} />
            <Detail label="Ambassador ID" value={amb.ambassador_code} />
            <Detail label="Referral code" value={amb.referral_code} />
          </dl>
          <div className="border-l-0 border-t border-rule pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <p className="kicker">Personal referral link</p>
            <p className="mt-2 break-all font-mono text-xs">{link}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => copy(link, "Referral link")}
                className="inline-flex items-center gap-2 bg-primary px-4 py-2 font-mono text-xs tracking-widest text-primary-foreground uppercase hover:bg-primary-deep"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy link
              </button>
              <button
                onClick={() => copy(amb.referral_code, "Referral code")}
                className="border border-ink px-4 py-2 font-mono text-xs tracking-widest uppercase hover:border-primary hover:text-primary-deep"
              >
                Copy code
              </button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Commission rate: {Math.round(Number(amb.commission_rate) * 100)}% of every active
              subscription you refer.
            </p>
          </div>
        </section>

        <nav className="mt-10 flex flex-wrap gap-2 border-b border-rule">
          {(
            [
              ["performance", "Performance", TrendingUp],
              ["wallet", "Commission wallet", Wallet],
              ["marketing", "Marketing centre", Megaphone],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-3 font-mono text-xs tracking-widest uppercase ${
                tab === id ? "border-b-primary text-primary-deep" : "border-b-transparent"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>

        {tab === "performance" ? (
          <section className="mt-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Stat label="Total link clicks" value={clicks.length} />
              <Stat label="Successful referrals" value={referrals.length} />
              <Stat label="Paid subscriptions generated" value={commissions.length} />
              <Stat label="Active subscriptions" value={data.activeSubscribers ?? 0} />
              <Stat label="Revenue generated" value={`KES ${revenue.toLocaleString()}`} />
              <Stat label="Conversion rate" value={`${conversion.toFixed(1)}%`} />
              <Stat label="Commission earned" value={`KES ${wallet.total.toLocaleString()}`} />
              <Stat label="Commission pending" value={`KES ${wallet.pendingAll.toLocaleString()}`} />
              <Stat label="Commission paid" value={`KES ${wallet.paid.toLocaleString()}`} />
            </div>

            <h2 className="display mt-10 text-2xl">Monthly performance</h2>
            <Table
              head={["Month", "Referrals", "Earnings"]}
              rows={monthly.map(([month, m]) => [
                month,
                String(m.referrals),
                `KES ${m.earnings.toLocaleString()}`,
              ])}
              empty="No activity recorded yet — share your link to get started."
            />

            <h2 className="display mt-10 text-2xl">Recent referred subscribers</h2>
            <p className="mt-2 text-xs text-muted-foreground">
              Subscriber identities stay private — you see conversion activity only.
            </p>
            <Table
              head={["Joined", "Reference", "Converted to paid"]}
              rows={referrals.slice(0, 15).map((r) => [
                String(r.created_at).slice(0, 10),
                `#${String(r.id).slice(0, 8)}`,
                commissions.some((c) => c.subscriber_id === r.user_id) ? "Yes" : "Not yet",
              ])}
              empty="No referred readers yet."
            />
          </section>
        ) : null}


        {tab === "wallet" ? (
          <section className="mt-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Total earnings" value={`KES ${wallet.total.toLocaleString()}`} />
              <Stat label="Pending" value={`KES ${wallet.pending.toLocaleString()}`} />
              <Stat label="Approved" value={`KES ${wallet.approved.toLocaleString()}`} />
              <Stat label="Paid" value={`KES ${wallet.paid.toLocaleString()}`} />
            </div>
            <h2 className="display mt-10 text-2xl">Recent transactions</h2>
            <Table
              head={["Payment date", "Plan", "Paid", "Rate", "Commission", "Status", "Reference"]}
              rows={commissions.map((c) => [
                String(c.payment_date ?? c.created_at).slice(0, 10),
                c.category === "professional" ? "Professional" : "Student",
                `KES ${Number(c.plan_amount).toLocaleString()}`,
                `${Math.round(Number(c.commission_rate ?? 0.3) * 100)}%`,
                `KES ${Number(c.amount).toLocaleString()}`,
                c.status,
                c.paid_reference ?? c.payment_reference ?? "—",
              ])}
              empty="No commissions yet."
            />

          </section>
        ) : null}

        {tab === "marketing" ? (
          <section className="mt-8 grid gap-5 lg:grid-cols-2">
            {marketingResources(amb.referral_code, link).map((r) => (
              <article key={r.title} className="border-t-2 border-t-secondary bg-background p-6">
                <p className="kicker">{r.format}</p>
                <h3 className="display mt-2 text-xl">{r.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{r.description}</p>
                {r.copy ? (
                  <>
                    <pre className="mt-4 max-h-52 overflow-auto border border-rule bg-paper-deep p-4 text-xs whitespace-pre-wrap">
                      {r.copy}
                    </pre>
                    <button
                      onClick={() => copy(r.copy!, r.title)}
                      className="mt-3 inline-flex items-center gap-2 border border-ink px-4 py-2 font-mono text-xs tracking-widest uppercase hover:border-primary hover:text-primary-deep"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy
                    </button>
                  </>
                ) : null}
              </article>
            ))}
          </section>
        ) : null}
      </main>
    </div>
  );
}

function Gate({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper-deep px-4">
      <div className="max-w-md border-t-2 border-t-primary bg-background p-8">
        <p className="kicker flex items-center gap-2">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Private area
        </p>
        <h1 className="display mt-2 text-2xl">{title}</h1>
        {children}
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="kicker">{label}</dt>
      <dd className="mt-1 text-sm">{value}</dd>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border-t-2 border-t-primary/60 bg-background p-5">
      <p className="kicker">{label}</p>
      <p className="display mt-2 text-3xl">{value}</p>
    </div>
  );
}

function Table({
  head,
  rows,
  empty,
}: {
  head: string[];
  rows: string[][];
  empty: string;
}) {
  if (!rows.length) return <p className="mt-4 text-sm text-muted-foreground">{empty}</p>;
  return (
    <div className="mt-4 overflow-x-auto border border-rule bg-background">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-rule">
            {head.map((h) => (
              <th key={h} className="kicker px-4 py-3 text-left">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-rule/60 last:border-b-0">
              {r.map((cell, j) => (
                <td key={j} className="px-4 py-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
