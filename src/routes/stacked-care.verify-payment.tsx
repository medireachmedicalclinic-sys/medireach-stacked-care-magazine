import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { attachReferral } from "@/lib/ambassador.functions";
import { storedReferralCode } from "@/components/magazine/ReferralCapture";
import { useSession, useProfile } from "@/hooks/use-auth";
import { Masthead } from "@/components/magazine/Masthead";
import { MagazineFooter } from "@/components/magazine/MagazineFooter";
import { ReaderPrefsProvider } from "@/components/magazine/reader-prefs";
import {
  CURRENT_EDITION,
  CURRENT_EDITION_LABEL,
  MPESA,
  PAYMENT_STEPS,
  PLANS,
  planById,
  whatsappVerificationLink,
} from "@/lib/subscription";
import { MessageCircle, ShieldCheck } from "lucide-react";

const searchSchema = z.object({ plan: z.enum(["professional", "student"]).optional() });

const formSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(9).max(20),
  category: z.enum(["professional", "student"]),
  institution: z.string().trim().max(160).optional(),
  mpesa_code: z.string().trim().min(6).max(20),
  amount: z.coerce.number().positive().max(100000),
  edition: z.string().min(1).max(64),
  payment_date: z.string().min(4).max(20),
});

export const Route = createFileRoute("/stacked-care/verify-payment")({
  validateSearch: (search) => searchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Verify Your M-Pesa Payment — Stacked Care | MediReach Digital Health" },
      {
        name: "description",
        content:
          "Submit your M-Pesa confirmation code to have your Stacked Care August 2026 Premium Edition access verified and activated by MediReach Digital Health.",
      },
      { property: "og:title", content: "Verify Your Payment — Stacked Care" },
      {
        property: "og:description",
        content: "Manual payment verification for the Stacked Care August 2026 Premium Edition.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/stacked-care/verify-payment" }],
  }),
  component: VerifyPaymentPage,
});

function VerifyPaymentPage() {
  const search = useSearch({ from: "/stacked-care/verify-payment" });
  const { user } = useSession();
  const { data: profile } = useProfile(user?.id);
  const linkReferral = useServerFn(attachReferral);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    category: search.plan ?? "professional",
    institution: "",
    mpesa_code: "",
    amount: String(planById(search.plan ?? "professional").price),
    edition: CURRENT_EDITION,
    payment_date: new Date().toISOString().slice(0, 10),
  });
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setForm((f) => ({
      ...f,
      full_name: f.full_name || profile.full_name || "",
      email: f.email || profile.email || "",
      phone: f.phone || profile.phone || "",
      institution: f.institution || profile.institution || "",
      category: (profile.category as "professional" | "student" | null) ?? f.category,
    }));
  }, [profile]);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in or create an account first so we can attach access to it.");
      return;
    }
    const parsed = formSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check the form");
      return;
    }
    setBusy(true);
    try {
      // Attach the ambassador referral captured from ?ref= before the payment is recorded,
      // so the commission trigger can find it once access is approved.
      const referral = storedReferralCode();
      if (referral) {
        await linkReferral({ data: { code: referral } }).catch(() => undefined);
      }
      const { error } = await supabase.from("payment_submissions").insert({
        user_id: user.id,
        full_name: parsed.data.full_name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        category: parsed.data.category,
        institution: parsed.data.institution || null,
        mpesa_code: parsed.data.mpesa_code,
        amount: parsed.data.amount,
        edition: parsed.data.edition,
        payment_date: parsed.data.payment_date,
        provider: "mpesa_manual",
      });
      if (error) throw error;
      setSubmitted(true);
      toast.success("Submitted for verification");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit");
    } finally {
      setBusy(false);
    }
  }

  const waLink = whatsappVerificationLink({
    name: form.full_name,
    phone: form.phone,
    email: form.email,
    category: form.category,
    amount: form.amount,
    code: form.mpesa_code,
  });

  return (
    <ReaderPrefsProvider>
      <Masthead compact />

      <main className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
        <div>
          <p className="kicker">Payment verification</p>
          <h1 className="display mt-3 text-4xl">Verify your M-Pesa payment</h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Access will be activated after payment verification by the MediReach Digital Health team.
          </p>

          {!user ? (
            <div className="mt-6 border-l-2 border-l-secondary bg-paper-deep p-5 text-sm">
              <Link
                to="/auth"
                search={{ mode: "signup", redirect: "/stacked-care/verify-payment" }}
                className="text-primary-deep underline"
              >
                Create an account or sign in
              </Link>{" "}
              before submitting, so premium access can be attached to it.
            </div>
          ) : null}

          {submitted ? (
            <div className="mt-8 border-t-2 border-t-primary bg-paper-deep p-7">
              <p className="kicker flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Submitted
              </p>
              <h2 className="display mt-2 text-2xl">We've received your details</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Access will be activated after payment verification by the MediReach Digital Health
                team. You can speed this up by sending the same details on WhatsApp.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-primary px-6 py-3 font-mono text-xs tracking-widest text-primary-foreground uppercase transition-colors hover:bg-primary-deep"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Verify on WhatsApp
                </a>
                <Link
                  to="/stacked-care/account"
                  className="border border-ink px-6 py-3 font-mono text-xs tracking-widest uppercase transition-colors hover:border-primary hover:text-primary-deep"
                >
                  View my account
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 grid gap-4 sm:grid-cols-2">
              <Field label="Full name">
                <input
                  required
                  maxLength={120}
                  value={form.full_name}
                  onChange={(e) => set("full_name", e.target.value)}
                  className="field"
                />
              </Field>
              <Field label="Email address">
                <input
                  required
                  type="email"
                  maxLength={255}
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  className="field"
                />
              </Field>
              <Field label="Phone number">
                <input
                  required
                  maxLength={20}
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  className="field"
                />
              </Field>
              <Field label="Subscriber category">
                <select
                  value={form.category}
                  onChange={(e) => {
                    const v = e.target.value as "professional" | "student";
                    setForm((f) => ({ ...f, category: v, amount: String(planById(v).price) }));
                  }}
                  className="field"
                >
                  {PLANS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Institution or workplace">
                <input
                  maxLength={160}
                  value={form.institution}
                  onChange={(e) => set("institution", e.target.value)}
                  className="field"
                />
              </Field>
              <Field label="M-Pesa confirmation code">
                <input
                  required
                  maxLength={20}
                  value={form.mpesa_code}
                  onChange={(e) => set("mpesa_code", e.target.value.toUpperCase())}
                  placeholder="e.g. SGH7XK2P1Q"
                  className="field"
                />
              </Field>
              <Field label="Amount paid (KES)">
                <input
                  required
                  type="number"
                  min={1}
                  value={form.amount}
                  onChange={(e) => set("amount", e.target.value)}
                  className="field"
                />
              </Field>
              <Field label="Magazine edition purchased">
                <select
                  value={form.edition}
                  onChange={(e) => set("edition", e.target.value)}
                  className="field"
                >
                  <option value={CURRENT_EDITION}>{CURRENT_EDITION_LABEL}</option>
                </select>
              </Field>
              <Field label="Date of payment">
                <input
                  required
                  type="date"
                  value={form.payment_date}
                  onChange={(e) => set("payment_date", e.target.value)}
                  className="field"
                />
              </Field>

              <div className="sm:col-span-2 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="bg-secondary px-6 py-3 font-mono text-xs tracking-widest text-secondary-foreground uppercase transition-colors hover:bg-secondary-deep disabled:opacity-60"
                >
                  Submit for verification
                </button>
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-ink px-6 py-3 font-mono text-xs tracking-widest uppercase transition-colors hover:border-primary hover:text-primary-deep"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Verify on WhatsApp
                </a>
              </div>
            </form>
          )}
        </div>

        <aside className="border-t-2 border-t-primary bg-paper-deep p-7">
          <p className="kicker">{MPESA.method}</p>
          <h2 className="display mt-2 text-2xl">Till {MPESA.tillNumber}</h2>
          <ol className="mt-5 space-y-2 text-sm text-muted-foreground">
            {PAYMENT_STEPS.map((s, i) => (
              <li key={s} className="flex gap-3">
                <span className="font-mono text-xs text-primary">{i + 1}.</span>
                {s}
              </li>
            ))}
          </ol>
          <p className="mt-6 text-xs text-muted-foreground">
            Questions? {MPESA.email} · WhatsApp {MPESA.whatsappDisplay}
          </p>
        </aside>
      </main>

      <MagazineFooter />
    </ReaderPrefsProvider>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="kicker">{label}</span>
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}
