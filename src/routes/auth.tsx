import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useSession } from "@/hooks/use-auth";
import { Masthead } from "@/components/magazine/Masthead";
import { MagazineFooter } from "@/components/magazine/MagazineFooter";
import { ReaderPrefsProvider } from "@/components/magazine/reader-prefs";
import { toast } from "sonner";
import { PLANS } from "@/lib/subscription";
import { z } from "zod";

const searchSchema = z.object({
  redirect: z.string().optional(),
  mode: z.enum(["signin", "signup"]).optional(),
});

export const Route = createFileRoute("/auth")({
  validateSearch: (search) => searchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Subscriber Sign In — Stacked Care | MediReach Digital Health" },
      {
        name: "description",
        content:
          "Sign in or create a Stacked Care subscriber account to read the August 2026 Premium Edition from MediReach Digital Health.",
      },
      { property: "og:title", content: "Subscriber Sign In — Stacked Care" },
      {
        property: "og:description",
        content: "Access your Stacked Care premium magazine account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "/auth" }],
  }),
  component: AuthPage,
});

function safePath(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/stacked-care/account";
  return value;
}

function AuthPage() {
  const search = useSearch({ from: "/auth" });
  const navigate = useNavigate();
  const { user, loading } = useSession();
  const [mode, setMode] = useState<"signin" | "signup">(search.mode ?? "signin");
  const [busy, setBusy] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [institution, setInstitution] = useState("");
  const [category, setCategory] = useState<"professional" | "student">("professional");
  const [awaitConfirm, setAwaitConfirm] = useState(false);

  const target = safePath(search.redirect);

  useEffect(() => {
    if (!loading && user) void navigate({ to: target, replace: true });
  }, [loading, user, target, navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}${target}`,
            data: { full_name: fullName, phone, institution, category },
          },
        });
        if (error) throw error;
        if (!data.session) {
          setAwaitConfirm(true);
          toast.success("Account created — check your email to confirm it.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Signed in");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        toast.error("Google sign-in failed");
        return;
      }
      if (result.redirected) return;
    } catch {
      toast.error("Google sign-in failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ReaderPrefsProvider>
      <Masthead compact />
      <main className="mx-auto grid max-w-5xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_0.85fr]">
        <div>
          <p className="kicker">Subscriber access</p>
          <h1 className="display mt-3 text-4xl">
            {mode === "signup" ? "Create your subscriber account" : "Sign in to Stacked Care"}
          </h1>
          <p className="mt-4 text-muted-foreground">
            Your account holds your purchased editions, bookmarks and reading position. Premium
            access is activated once the MediReach Digital Health team verifies your M-Pesa payment.
          </p>

          {awaitConfirm ? (
            <div className="mt-8 border-l-2 border-l-primary bg-paper-deep p-5 text-sm">
              Check your inbox at <strong>{email}</strong> and click the confirmation link to finish
              creating your account.
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {mode === "signup" ? (
              <>
                <Field label="Full name">
                  <input
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="field"
                  />
                </Field>
                <Field label="Phone number">
                  <input
                    required
                    maxLength={20}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="07XX XXX XXX"
                    className="field"
                  />
                </Field>
                <Field label="Subscriber category">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as "professional" | "student")}
                    className="field"
                  >
                    {PLANS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — KES {p.price}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Institution or workplace">
                  <input
                    maxLength={160}
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    className="field"
                  />
                </Field>
              </>
            ) : null}

            <Field label="Email address">
              <input
                required
                type="email"
                maxLength={255}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field"
              />
            </Field>
            <Field label="Password">
              <input
                required
                type="password"
                minLength={8}
                maxLength={72}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field"
              />
            </Field>

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-secondary px-6 py-3 font-mono text-xs tracking-widest text-secondary-foreground uppercase transition-colors hover:bg-secondary-deep disabled:opacity-60"
            >
              {mode === "signup" ? "Create account" : "Sign in"}
            </button>
          </form>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={busy}
            className="mt-3 w-full border border-ink px-6 py-3 font-mono text-xs tracking-widest uppercase transition-colors hover:border-primary hover:text-primary-deep disabled:opacity-60"
          >
            Continue with Google
          </button>

          <p className="mt-6 text-sm text-muted-foreground">
            {mode === "signup" ? "Already have an account?" : "New to Stacked Care?"}{" "}
            <button
              type="button"
              onClick={() => setMode(mode === "signup" ? "signin" : "signup")}
              className="text-primary-deep underline"
            >
              {mode === "signup" ? "Sign in" : "Create an account"}
            </button>
          </p>
        </div>

        <aside className="border-t-2 border-t-primary bg-paper-deep p-7">
          <p className="kicker">August 2026 Premium Edition</p>
          <h2 className="display mt-2 text-2xl">Two ways to subscribe</h2>
          <ul className="mt-5 space-y-4 text-sm">
            {PLANS.map((p) => (
              <li key={p.id}>
                <p className="font-medium">{p.name}</p>
                <p className="font-mono text-xs tracking-widest text-secondary uppercase">
                  KES {p.price}
                </p>
                <p className="mt-1 text-muted-foreground">{p.audience}</p>
              </li>
            ))}
          </ul>
          <Link
            to="/stacked-care/subscribe"
            className="mt-6 inline-block border border-ink px-5 py-2.5 font-mono text-[0.6875rem] tracking-widest uppercase transition-colors hover:border-primary hover:text-primary-deep"
          >
            View plans
          </Link>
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
