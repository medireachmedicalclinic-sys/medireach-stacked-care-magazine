import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin, reviewSchema, accessSchema } from "@/lib/admin-guard";

/** Every submission, for the MediReach verification desk. */
export const listSubmissions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [subs, accesses] = await Promise.all([
      supabaseAdmin.from("payment_submissions").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("subscriptions").select("*"),
    ]);
    if (subs.error) throw new Error(subs.error.message);
    if (accesses.error) throw new Error(accesses.error.message);
    return { submissions: subs.data ?? [], subscriptions: accesses.data ?? [] };
  });

/** Approve (and activate premium access) or reject a payment submission. */
export const reviewSubmission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => reviewSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: submission, error } = await supabaseAdmin
      .from("payment_submissions")
      .select("*")
      .eq("id", data.submissionId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!submission) throw new Error("Submission not found");

    const status = data.action === "approve" ? "approved" : "rejected";
    const upd = await supabaseAdmin
      .from("payment_submissions")
      .update({
        status,
        admin_note: data.note ?? null,
        reviewed_by: context.userId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", data.submissionId);
    if (upd.error) throw new Error(upd.error.message);

    if (data.action === "approve" && submission.user_id) {
      const grant = await supabaseAdmin.from("subscriptions").upsert(
        {
          user_id: submission.user_id,
          edition: submission.edition,
          category: submission.category,
          status: "active",
          submission_id: submission.id,
          activated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,edition" },
      );
      if (grant.error) throw new Error(grant.error.message);
    }

    return { ok: true, status };
  });

/** Manually activate or disable premium access for a subscriber. */
export const setAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => accessSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("subscriptions")
      .update({ status: data.status })
      .eq("user_id", data.userId)
      .eq("edition", data.edition);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
