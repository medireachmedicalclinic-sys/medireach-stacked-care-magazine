import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { useSession, useIsAdmin } from "@/hooks/use-auth";
import {
  getMagazineIntelligence,
  createAmbassador,
  setAmbassadorStatus,
  setCommissionStatus,
  saveResearch,
  deleteResearch,
} from "@/lib/admin-analytics.functions";
import { COHORT_LIMIT, inviteLink } from "@/lib/ambassador";
import { PLANS } from "@/lib/subscription";
import { edition } from "@/content/august-2026";
const ARTICLES = edition.articles;

type Tab = "subscribers" | "ambassadors" | "audience" | "marketing" | "competitors";

export const Route = createFileRoute("/admin/magazine-analytics")({
  head: () => ({
    meta: [
      { title: "Magazine Intelligence — Stacked Care Administration" },
      {
        name: "description",
        content:
          "Administrator-only subscriber, ambassador, audience and market intelligence for Stacked Care.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Stacked Care Administration" },
      { property: "og:description", content: "Private administration dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MagazineAnalyticsPage,
});

function MagazineAnalyticsPage() {
  const { user, loading } = useSession();
  const { data: isAdmin, isLoading: roleLoading } = useIsAdmin(user?.id);
  const fetchData = useServerFn(getMagazineIntelligence);
  const intel = useQuery({
    queryKey: ["magazine-intelligence"],
    enabled: !!user && !!isAdmin,
    queryFn: () => fetchData({ data: undefined }),
  });

  if (loading || roleLoading) return <Gate title="Checking administrator access…" />;
  if (!user) {
    return (
      <Gate title="Administrator sign-in required">
        <Link
          to="/auth"
          search={{ mode: "signin", redirect: "/admin/magazine-analytics" }}
          className="mt-5 inline-flex bg-primary px-6 py-3 font-mono text-xs tracking-widest text-primary-foreground uppercase"
        >
          Sign in
        </Link>
      </Gate>
    );
  }
  if (!isAdmin) return <Gate title="This area is restricted to MediReach administrators." />;
  if (intel.isLoading || !intel.data) return <Gate title="Loading magazine intelligence…" />;

  return <Dashboard data={intel.data} />;
}

type Intel = Awaited<ReturnType<typeof getMagazineIntelligence>>;

function Dashboard({ data }: { data: Intel }) {
  const [tab, setTab] = useState<Tab>("subscribers");
  const qc = useQueryClient();
  const refresh = () => void qc.invalidateQueries({ queryKey: ["magazine-intelligence"] });

  const subs = data.subscriptions;
  const active = subs.filter((s) => s.status === "active");
  const expired = subs.filter(
    (s) => s.status !== "active" || (s.expires_at && new Date(s.expires_at) < new Date()),
  );
  const students = active.filter((s) => s.category === "student");
  const pros = active.filter((s) => s.category === "professional");
  const price = (id: string) => PLANS.find((p) => p.id === id)?.price ?? 0;
  const mrr = students.length * price("student") + pros.length * price("professional");
  const churn = subs.length ? (expired.length / subs.length) * 100 : 0;

  const thisMonth = new Date().toISOString().slice(0, 7);
  const growth = subs.filter((s) => String(s.created_at).slice(0, 7) === thisMonth).length;

  const commissions = data.commissions;
  const owed = commissions
    .filter((c) => c.status !== "paid")
    .reduce((t, c) => t + Number(c.amount), 0);
  const paid = commissions
    .filter((c) => c.status === "paid")
    .reduce((t, c) => t + Number(c.amount), 0);

  const topAmbassadors = useMemo(() => {
    return data.ambassadors
      .map((a) => {
        const refs = data.referrals.filter((r) => r.ambassador_id === a.id).length;
        const clicks = data.clicks.filter((c) => c.ambassador_id === a.id).length;
        const earned = commissions
          .filter((c) => c.ambassador_id === a.id)
          .reduce((t, c) => t + Number(c.amount), 0);
        const mine = commissions.filter((c) => c.ambassador_id === a.id);
        const revenue = mine.reduce((t, c) => t + Number(c.plan_amount), 0);
        const pendingOwed = mine
          .filter((c) => c.status !== "paid")
          .reduce((t, c) => t + Number(c.amount), 0);
        return {
          ...a,
          refs,
          clicks,
          earned,
          revenue,
          pendingOwed,
          paidSubs: mine.length,
          conv: clicks ? (refs / clicks) * 100 : 0,
        };
      })
      .sort((x, y) => y.refs - x.refs || y.clicks - x.clicks);
  }, [data.ambassadors, data.referrals, data.clicks, commissions]);

  const popular = useMemo(() => {
    const map = new Map<string, number>();
    for (const v of data.views) map.set(v.slug, (map.get(v.slug) ?? 0) + 1);
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([slug, count]) => ({
        title: ARTICLES.find((a) => a.slug === slug)?.title ?? slug,
        count,
      }));
  }, [data.views]);

  const institutions = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of data.profiles) {
      const key = (p.institution ?? "Not provided").trim() || "Not provided";
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  }, [data.profiles]);

  const sources = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of data.clicks) {
      const key = c.source?.trim() || "direct";
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [data.clicks]);

  const referredSubscribers = data.referrals.length;
  const totalClicks = data.clicks.length;

  /** Confirmed magazine revenue, from approved payment submissions only. */
  const approvedPayments = data.submissions.filter((s) => s.status === "approved");
  const revenueTotal = approvedPayments.reduce((t, s) => t + Number(s.amount), 0);
  const revenueStudent = approvedPayments
    .filter((s) => s.category === "student")
    .reduce((t, s) => t + Number(s.amount), 0);
  const revenuePro = approvedPayments
    .filter((s) => s.category === "professional")
    .reduce((t, s) => t + Number(s.amount), 0);
  const revenueReferred = commissions.reduce((t, c) => t + Number(c.plan_amount), 0);
  const revenueDirect = Math.max(revenueTotal - revenueReferred, 0);
  const referredSubscriptions = commissions.length;

  const bySection = useMemo(() => {
    const map = new Map<string, number>();
    for (const v of data.views) {
      const key =
        (v.section ?? ARTICLES.find((a) => a.slug === v.slug)?.section ?? "Unknown").trim() ||
        "Unknown";
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [data.views]);

  const byDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const v of data.views) {
      const key = String(v.created_at).slice(0, 10);
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 21);
  }, [data.views]);

  const subscriberReads = data.views.filter((v) => v.is_subscriber).length;
  const nonSubscriberReads = data.views.length - subscriberReads;
  const referralReads = data.views.filter((v) => !!v.referral_code).length;

  const topContent = useMemo(() => {
    const map = new Map<string, { title: string; total: number; subs: number; ref: number }>();
    for (const v of data.views) {
      const article = ARTICLES.find((a) => a.slug === v.slug);
      const entry =
        map.get(v.slug) ?? { title: v.title ?? article?.title ?? v.slug, total: 0, subs: 0, ref: 0 };
      entry.total += 1;
      if (v.is_subscriber) entry.subs += 1;
      if (v.referral_code) entry.ref += 1;
      map.set(v.slug, entry);
    }
    return [...map.values()].sort((a, b) => b.total - a.total).slice(0, 12);
  }, [data.views]);

  return (
    <div className="min-h-screen bg-paper-deep">
      <header className="border-b border-rule bg-background">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
            <p className="kicker">MediReach Digital Health · Confidential</p>
          </div>
          <Link
            to="/stacked-care/admin"
            className="font-mono text-xs tracking-widest uppercase hover:text-primary-deep"
          >
            Verification desk →
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <p className="kicker">Stacked Care</p>
        <h1 className="display mt-2 text-4xl">Magazine intelligence</h1>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Subscriber, ambassador, audience and market data for East Africa's premium digital
          healthcare magazine. This page is never linked publicly.
        </p>

        <nav className="mt-8 flex flex-wrap gap-2 border-b border-rule">
          {(
            [
              ["subscribers", "Subscribers"],
              ["ambassadors", "Ambassadors"],
              ["audience", "Audience"],
              ["marketing", "Marketing"],
              ["competitors", "Market research"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`-mb-px border-b-2 px-4 py-3 font-mono text-xs tracking-widest uppercase ${
                tab === id ? "border-b-primary text-primary-deep" : "border-b-transparent"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {tab === "subscribers" ? (
          <section className="mt-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Total subscribers" value={subs.length} />
              <Stat label="Active subscriptions" value={active.length} />
              <Stat label="Student subscribers" value={students.length} />
              <Stat label="Professional subscribers" value={pros.length} />
              <Stat label="Monthly recurring revenue" value={`KES ${mrr.toLocaleString()}`} />
              <Stat label="Growth this month" value={growth} />
              <Stat label="Churn rate" value={`${churn.toFixed(1)}%`} />
              <Stat label="Expired / revoked" value={expired.length} />
            </div>
            <h2 className="display mt-10 text-2xl">Revenue</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Stat label="Total magazine revenue" value={`KES ${revenueTotal.toLocaleString()}`} />
              <Stat label="Student revenue" value={`KES ${revenueStudent.toLocaleString()}`} />
              <Stat label="Professional revenue" value={`KES ${revenuePro.toLocaleString()}`} />
              <Stat label="Referred revenue" value={`KES ${revenueReferred.toLocaleString()}`} />
              <Stat label="Non-referred revenue" value={`KES ${revenueDirect.toLocaleString()}`} />
            </div>

            <h2 className="display mt-10 text-2xl">Payment submissions</h2>
            <Table
              head={["Date", "Category", "Amount", "Status"]}
              rows={data.submissions
                .slice(0, 20)
                .map((s) => [
                  String(s.created_at).slice(0, 10),
                  s.category,
                  `KES ${Number(s.amount).toLocaleString()}`,
                  s.status,
                ])}
              empty="No submissions yet."
            />
          </section>
        ) : null}

        {tab === "ambassadors" ? (
          <AmbassadorsTab
            data={data}
            topAmbassadors={topAmbassadors}
            owed={owed}
            paid={paid}
            refresh={refresh}
          />
        ) : null}

        {tab === "audience" ? (
          <section className="mt-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Registered readers" value={data.profiles.length} />
              <Stat label="Article reads tracked" value={data.views.length} />
              <Stat
                label="Student readers"
                value={data.profiles.filter((p) => p.category === "student").length}
              />
              <Stat
                label="Professional readers"
                value={data.profiles.filter((p) => p.category === "professional").length}
              />
            </div>
            <div className="mt-10 grid gap-10 lg:grid-cols-2">
              <div>
                <h2 className="display text-2xl">Most read articles</h2>
                <Table
                  head={["Article", "Reads"]}
                  rows={popular.map((p) => [p.title, String(p.count)])}
                  empty="No reads tracked yet."
                />
              </div>
              <div>
                <h2 className="display text-2xl">Institutions</h2>
                <Table
                  head={["Institution", "Readers"]}
                  rows={institutions.map(([name, n]) => [name, String(n)])}
                  empty="No institution data yet."
                />
              </div>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Stat label="Subscriber reads" value={subscriberReads} />
              <Stat label="Non-subscriber reads" value={nonSubscriberReads} />
              <Stat label="Referral-driven reads" value={referralReads} />
            </div>

            <h2 className="display mt-10 text-2xl">Top-performing content</h2>
            <Table
              head={["Article", "Reads", "Subscriber reads", "Referral reads"]}
              rows={topContent.map((c) => [
                c.title,
                String(c.total),
                String(c.subs),
                String(c.ref),
              ])}
              empty="No reads tracked yet."
            />

            <div className="mt-10 grid gap-10 lg:grid-cols-2">
              <div>
                <h2 className="display text-2xl">Reads by section</h2>
                <Table
                  head={["Section", "Reads"]}
                  rows={bySection.map(([s2, n]) => [s2, String(n)])}
                  empty="No reads tracked yet."
                />
              </div>
              <div>
                <h2 className="display text-2xl">Reads by date</h2>
                <Table
                  head={["Date", "Reads"]}
                  rows={byDate.map(([d, n]) => [d, String(n)])}
                  empty="No reads tracked yet."
                />
              </div>
            </div>

            <h2 className="display mt-10 text-2xl">Deepest reading progress</h2>
            <Table
              head={["Article", "Average completion"]}
              rows={averageProgress(data.progress).map((r) => [r.title, `${r.pct}%`])}
              empty="No reading progress recorded yet."
            />
          </section>
        ) : null}

        {tab === "marketing" ? (
          <section className="mt-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Referral link clicks" value={totalClicks} />
              <Stat label="Referred subscribers" value={referredSubscribers} />
              <Stat
                label="Referral conversion"
                value={`${totalClicks ? ((referredSubscribers / totalClicks) * 100).toFixed(1) : "0.0"}%`}
              />
              <Stat label="Referred subscriptions paid" value={referredSubscriptions} />
              <Stat
                label="Revenue via referrals"
                value={`KES ${revenueReferred.toLocaleString()}`}
              />
              <Stat
                label="Referral share of subscribers"
                value={`${subs.length ? ((referredSubscribers / subs.length) * 100).toFixed(0) : 0}%`}
              />
            </div>
            <div className="mt-10 grid gap-10 lg:grid-cols-2">
              <div>
                <h2 className="display text-2xl">Acquisition channels</h2>
                <Table
                  head={["Source", "Clicks"]}
                  rows={sources.map(([s, n]) => [s, String(n)])}
                  empty="No referral traffic yet."
                />
              </div>
              <div>
                <h2 className="display text-2xl">Campaign performance by code</h2>
                <Table
                  head={["Referral code", "Clicks", "Subscribers"]}
                  rows={topAmbassadors.map((a) => [
                    a.referral_code,
                    String(a.clicks),
                    String(a.refs),
                  ])}
                  empty="No campaigns yet."
                />
              </div>
            </div>
            <h2 className="display mt-10 text-2xl">Notification log</h2>
            <Table
              head={["Date", "Event", "Detail"]}
              rows={data.notifications.map((n) => [
                String(n.created_at).slice(0, 16).replace("T", " "),
                n.kind,
                n.title,
              ])}
              empty="No events recorded yet."
            />
          </section>
        ) : null}

        {tab === "competitors" ? <ResearchTab data={data} refresh={refresh} /> : null}
      </main>
    </div>
  );
}

function AmbassadorsTab({
  data,
  topAmbassadors,
  owed,
  paid,
  refresh,
}: {
  data: Intel;
  topAmbassadors: (Intel["ambassadors"][number] & {
    refs: number;
    clicks: number;
    earned: number;
    revenue: number;
    pendingOwed: number;
    paidSubs: number;
    conv: number;

  })[];
  owed: number;
  paid: number;
  refresh: () => void;
}) {
  const create = useServerFn(createAmbassador);
  const setStatus = useServerFn(setAmbassadorStatus);
  const payCommission = useServerFn(setCommissionStatus);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    institution: "",
    course: "",
    referral_code: "",
  });

  const createMutation = useMutation({
    mutationFn: () => create({ data: { ...form, referral_code: form.referral_code.toUpperCase() } }),
    onSuccess: (row) => {
      const link = inviteLink(row.invite_token, window.location.origin);
      void navigator.clipboard.writeText(link).catch(() => undefined);
      toast.success(`${row.full_name} created — private invite link copied`);
      setForm({ full_name: "", email: "", phone: "", institution: "", course: "", referral_code: "" });
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const statusMutation = useMutation({
    mutationFn: (vars: { id: string; status: "invited" | "active" | "suspended" }) =>
      setStatus({ data: vars }),
    onSuccess: () => {
      toast.success("Ambassador updated");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const commissionMutation = useMutation({
    mutationFn: (vars: { id: string; status: "pending" | "approved" | "paid" }) =>
      payCommission({ data: vars }),
    onSuccess: () => {
      toast.success("Commission updated");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const activeCount = data.ambassadors.filter((a) => a.status === "active").length;

  return (
    <section className="mt-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total ambassadors" value={data.ambassadors.length} />
        <Stat label="Active ambassadors" value={activeCount} />
        <Stat label="Commission owed" value={`KES ${owed.toLocaleString()}`} />
        <Stat label="Commission paid" value={`KES ${paid.toLocaleString()}`} />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Launch cohort target: {COHORT_LIMIT} selected ambassadors ({data.ambassadors.length} created).
      </p>

      <h2 className="display mt-10 text-2xl">Create an ambassador</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Creating an ambassador issues an ambassador ID, a referral code and a single private
        invitation link (copied to your clipboard) to send directly to the selected partner.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          createMutation.mutate();
        }}
        className="mt-5 grid gap-4 bg-background p-6 sm:grid-cols-2"
      >
        <Field label="Full name">
          <input
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="field"
          />
        </Field>
        <Field label="Email">
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="field"
          />
        </Field>
        <Field label="Phone">
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="field"
          />
        </Field>
        <Field label="Institution">
          <input
            value={form.institution}
            onChange={(e) => setForm({ ...form, institution: e.target.value })}
            className="field"
          />
        </Field>
        <Field label="Course / profession">
          <input
            value={form.course}
            onChange={(e) => setForm({ ...form, course: e.target.value })}
            className="field"
          />
        </Field>
        <Field label="Referral code">
          <input
            required
            placeholder="STACKEDNURSE01"
            value={form.referral_code}
            onChange={(e) => setForm({ ...form, referral_code: e.target.value.toUpperCase() })}
            className="field"
          />
        </Field>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="bg-primary px-6 py-3 font-mono text-xs tracking-widest text-primary-foreground uppercase hover:bg-primary-deep disabled:opacity-60"
          >
            {createMutation.isPending ? "Creating…" : "Create ambassador & copy invite link"}
          </button>
        </div>
      </form>

      <h2 className="display mt-10 text-2xl">Ambassador roster</h2>
      <div className="mt-4 overflow-x-auto border border-rule bg-background">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-rule">
              {[
                "Ambassador",
                "Code",
                "Clicks",
                "Subscribers",
                "Conv.",
                "Paid subs",
                "Revenue",
                "Earned",
                "Pending",
                "Status",
                "",
              ].map(
                (h) => (
                  <th key={h} className="kicker px-4 py-3 text-left">
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {topAmbassadors.map((a) => (
              <tr key={a.id} className="border-b border-rule/60 last:border-b-0">
                <td className="px-4 py-3">
                  {a.full_name}
                  <span className="block text-xs text-muted-foreground">
                    {a.institution ?? "—"} · {a.ambassador_code}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs">{a.referral_code}</td>
                <td className="px-4 py-3">{a.clicks}</td>
                <td className="px-4 py-3">{a.refs}</td>
                <td className="px-4 py-3">{a.conv.toFixed(1)}%</td>
                <td className="px-4 py-3">{a.paidSubs}</td>
                <td className="px-4 py-3">KES {a.revenue.toLocaleString()}</td>
                <td className="px-4 py-3">KES {a.earned.toLocaleString()}</td>
                <td className="px-4 py-3">KES {a.pendingOwed.toLocaleString()}</td>
                <td className="px-4 py-3">{a.status}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() =>
                        void navigator.clipboard
                          .writeText(inviteLink(a.invite_token, window.location.origin))
                          .then(() => toast.success("Invite link copied"))
                      }
                      className="border border-ink px-3 py-1.5 font-mono text-[10px] tracking-widest uppercase hover:border-primary"
                    >
                      Invite link
                    </button>
                    {a.status === "suspended" ? (
                      <button
                        onClick={() => statusMutation.mutate({ id: a.id, status: "active" })}
                        className="bg-primary px-3 py-1.5 font-mono text-[10px] tracking-widest text-primary-foreground uppercase"
                      >
                        Enable
                      </button>
                    ) : (
                      <button
                        onClick={() => statusMutation.mutate({ id: a.id, status: "suspended" })}
                        className="border border-destructive px-3 py-1.5 font-mono text-[10px] tracking-widest text-destructive uppercase"
                      >
                        Disable
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!topAmbassadors.length ? (
              <tr>
                <td className="px-4 py-6 text-muted-foreground" colSpan={8}>
                  No ambassadors yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <h2 className="display mt-10 text-2xl">Commission ledger</h2>
      <div className="mt-4 overflow-x-auto border border-rule bg-background">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-rule">
              {["Month", "Ambassador", "Plan", "Amount", "Status", ""].map((h) => (
                <th key={h} className="kicker px-4 py-3 text-left">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.commissions.map((c) => (
              <tr key={c.id} className="border-b border-rule/60 last:border-b-0">
                <td className="px-4 py-3">{String(c.period_month).slice(0, 7)}</td>
                <td className="px-4 py-3">
                  {data.ambassadors.find((a) => a.id === c.ambassador_id)?.full_name ?? "—"}
                </td>
                <td className="px-4 py-3">
                  {c.category === "professional" ? "Professional" : "Student"}
                </td>
                <td className="px-4 py-3">KES {Number(c.amount).toLocaleString()}</td>
                <td className="px-4 py-3">{c.status}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {c.status === "pending" ? (
                      <button
                        onClick={() => commissionMutation.mutate({ id: c.id, status: "approved" })}
                        className="border border-ink px-3 py-1.5 font-mono text-[10px] tracking-widest uppercase hover:border-primary"
                      >
                        Approve
                      </button>
                    ) : null}
                    {c.status !== "paid" ? (
                      <button
                        onClick={() => commissionMutation.mutate({ id: c.id, status: "paid" })}
                        className="bg-primary px-3 py-1.5 font-mono text-[10px] tracking-widest text-primary-foreground uppercase"
                      >
                        Mark paid
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
            {!data.commissions.length ? (
              <tr>
                <td className="px-4 py-6 text-muted-foreground" colSpan={6}>
                  No commissions recorded yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ResearchTab({ data, refresh }: { data: Intel; refresh: () => void }) {
  const save = useServerFn(saveResearch);
  const remove = useServerFn(deleteResearch);
  const [form, setForm] = useState({
    name: "",
    kind: "healthcare_magazine",
    region: "",
    website: "",
    pricing_model: "",
    audience_strategy: "",
    content_categories: "",
    opportunity: "",
  });

  const saveMutation = useMutation({
    mutationFn: () => save({ data: form }),
    onSuccess: () => {
      toast.success("Research record saved");
      setForm({
        name: "",
        kind: "healthcare_magazine",
        region: "",
        website: "",
        pricing_model: "",
        audience_strategy: "",
        content_categories: "",
        opportunity: "",
      });
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: () => {
      toast.success("Record removed");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <section className="mt-8">
      <h2 className="display text-2xl">Private market research</h2>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Record healthcare magazines, medical publications and digital health platforms, their pricing
        and audience strategies, and the market openings they leave for Stacked Care. Visible to
        administrators only.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMutation.mutate();
        }}
        className="mt-6 grid gap-4 bg-background p-6 sm:grid-cols-2"
      >
        <Field label="Publication or platform">
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="field"
          />
        </Field>
        <Field label="Type">
          <select
            value={form.kind}
            onChange={(e) => setForm({ ...form, kind: e.target.value })}
            className="field"
          >
            <option value="healthcare_magazine">Healthcare magazine</option>
            <option value="medical_publication">Medical publication</option>
            <option value="digital_health_platform">Digital health platform</option>
            <option value="newsletter">Newsletter</option>
          </select>
        </Field>
        <Field label="Region">
          <input
            value={form.region}
            onChange={(e) => setForm({ ...form, region: e.target.value })}
            className="field"
          />
        </Field>
        <Field label="Website">
          <input
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            className="field"
          />
        </Field>
        <Field label="Pricing model">
          <input
            value={form.pricing_model}
            onChange={(e) => setForm({ ...form, pricing_model: e.target.value })}
            className="field"
          />
        </Field>
        <Field label="Content categories">
          <input
            value={form.content_categories}
            onChange={(e) => setForm({ ...form, content_categories: e.target.value })}
            className="field"
          />
        </Field>
        <Field label="Audience strategy">
          <textarea
            rows={3}
            value={form.audience_strategy}
            onChange={(e) => setForm({ ...form, audience_strategy: e.target.value })}
            className="field"
          />
        </Field>
        <Field label="Market opportunity for Stacked Care">
          <textarea
            rows={3}
            value={form.opportunity}
            onChange={(e) => setForm({ ...form, opportunity: e.target.value })}
            className="field"
          />
        </Field>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="bg-primary px-6 py-3 font-mono text-xs tracking-widest text-primary-foreground uppercase hover:bg-primary-deep disabled:opacity-60"
          >
            {saveMutation.isPending ? "Saving…" : "Save research record"}
          </button>
        </div>
      </form>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        {data.research.map((r) => (
          <article key={r.id} className="border-t-2 border-t-secondary bg-background p-6">
            <p className="kicker">{r.kind.replace(/_/g, " ")}</p>
            <h3 className="display mt-2 text-xl">{r.name}</h3>
            <dl className="mt-3 space-y-2 text-sm text-muted-foreground">
              {r.region ? <dd>Region: {r.region}</dd> : null}
              {r.pricing_model ? <dd>Pricing: {r.pricing_model}</dd> : null}
              {r.content_categories ? <dd>Content: {r.content_categories}</dd> : null}
              {r.audience_strategy ? <dd>Audience: {r.audience_strategy}</dd> : null}
              {r.opportunity ? (
                <dd className="border-l-2 border-l-primary pl-3 text-foreground">
                  Opportunity: {r.opportunity}
                </dd>
              ) : null}
            </dl>
            <button
              onClick={() => removeMutation.mutate(r.id)}
              className="mt-4 border border-destructive px-3 py-1.5 font-mono text-[10px] tracking-widest text-destructive uppercase"
            >
              Remove
            </button>
          </article>
        ))}
        {!data.research.length ? (
          <p className="text-sm text-muted-foreground">No research records yet.</p>
        ) : null}
      </div>
    </section>
  );
}

function averageProgress(rows: Intel["progress"]) {
  const map = new Map<string, { total: number; n: number }>();
  for (const r of rows) {
    const e = map.get(r.slug) ?? { total: 0, n: 0 };
    e.total += Number(r.progress);
    e.n += 1;
    map.set(r.slug, e);
  }
  return [...map.entries()]
    .map(([slug, e]) => ({
      title: ARTICLES.find((a) => a.slug === slug)?.title ?? slug,
      pct: Math.round((e.total / e.n) * 100),
    }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 10);
}

function Gate({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper-deep px-4">
      <div className="max-w-md border-t-2 border-t-primary bg-background p-8">
        <p className="kicker flex items-center gap-2">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Restricted
        </p>
        <h1 className="display mt-2 text-2xl">{title}</h1>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="kicker">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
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

function Table({ head, rows, empty }: { head: string[]; rows: string[][]; empty: string }) {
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
