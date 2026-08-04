import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession, useIsAdmin } from "@/hooks/use-auth";
import { Masthead } from "@/components/magazine/Masthead";
import { MagazineFooter } from "@/components/magazine/MagazineFooter";
import { ReaderPrefsProvider } from "@/components/magazine/reader-prefs";

export const Route = createFileRoute("/stacked-care/admin")({
  head: () => ({
    meta: [
      { title: "Verification Desk — Stacked Care Admin | MediReach" },
      {
        name: "description",
        content: "Internal MediReach desk for verifying M-Pesa payments and granting edition access.",
      },
      { property: "og:title", content: "Verification Desk — Stacked Care Admin" },
      { property: "og:description", content: "Internal payment verification for MediReach staff." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user, loading } = useSession();
  const { data: isAdmin } = useIsAdmin(user?.id);
  const qc = useQueryClient();

  const rows = useQuery({
    queryKey: ["admin-submissions"],
    enabled: !!isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payment_submissions")
        .select(
          "id, user_id, full_name, email, phone, category, institution, mpesa_code, amount, edition, payment_date, status, created_at",
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  async function review(id: string, status: "approved" | "rejected") {
    const { error } = await supabase
      .from("payment_submissions")
      .update({ status, reviewed_at: new Date().toISOString(), reviewed_by: user?.id ?? null })
      .eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(status === "approved" ? "Payment approved — access granted" : "Payment rejected");
    void qc.invalidateQueries({ queryKey: ["admin-submissions"] });
  }

  return (
    <ReaderPrefsProvider>
      <Masthead compact />
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="kicker">MediReach internal</p>
        <h1 className="display mt-3 text-4xl">Payment verification desk</h1>

        {loading ? null : !user ? (
          <p className="mt-6 text-muted-foreground">
            <Link to="/auth" className="text-primary-deep underline">
              Sign in
            </Link>{" "}
            with an admin account.
          </p>
        ) : !isAdmin ? (
          <p className="mt-6 text-muted-foreground">
            This desk is restricted to MediReach administrators.
          </p>
        ) : (
          <div className="mt-8 overflow-x-auto border border-border">
            <table className="w-full text-sm">
              <thead className="bg-paper-deep text-left font-mono text-[0.625rem] tracking-widest uppercase">
                <tr>
                  <th className="p-3">Subscriber</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">M-Pesa code</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(rows.data ?? []).map((r) => (
                  <tr key={r.id}>
                    <td className="p-3">
                      <span className="block font-medium">{r.full_name}</span>
                      <span className="block text-xs text-muted-foreground">{r.email}</span>
                      <span className="block text-xs text-muted-foreground">{r.phone}</span>
                    </td>
                    <td className="p-3 capitalize">{r.category}</td>
                    <td className="p-3 font-mono">{r.mpesa_code}</td>
                    <td className="p-3">KES {r.amount}</td>
                    <td className="p-3 font-mono text-[0.6875rem] tracking-widest uppercase">
                      {r.status}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => void review(r.id, "approved")}
                          className="bg-primary px-3 py-1.5 font-mono text-[0.625rem] tracking-widest text-primary-foreground uppercase"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => void review(r.id, "rejected")}
                          className="border border-ink px-3 py-1.5 font-mono text-[0.625rem] tracking-widest uppercase"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
      <MagazineFooter />
    </ReaderPrefsProvider>
  );
}
