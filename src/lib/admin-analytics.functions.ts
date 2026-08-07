import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin } from "@/lib/admin-guard";
import {
  ambassadorStatusSchema,
  commissionStatusSchema,
  createAmbassadorSchema,
  deleteResearchSchema,
  researchSchema,
} from "@/lib/ambassador-schemas";

/** Full magazine intelligence snapshot for /admin/magazine-analytics. */
export const getMagazineIntelligence = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [subs, profiles, submissions, ambassadors, referrals, clicks, commissions, views, research, notifications, progress] =
      await Promise.all([
        supabaseAdmin.from("subscriptions").select("*"),
        supabaseAdmin.from("profiles").select("id, category, institution, created_at"),
        supabaseAdmin.from("payment_submissions").select("id, status, amount, category, created_at"),
        supabaseAdmin.from("ambassadors").select("*").order("created_at", { ascending: false }),
        supabaseAdmin.from("referrals").select("id, ambassador_id, user_id, created_at"),
        supabaseAdmin.from("referral_clicks").select("ambassador_id, referral_code, created_at, source"),
        supabaseAdmin.from("commissions").select("*").order("created_at", { ascending: false }),
        supabaseAdmin
          .from("article_views")
          .select("slug, title, section, created_at, referral_code, is_subscriber"),

        supabaseAdmin.from("competitor_research").select("*").order("created_at", { ascending: false }),
        supabaseAdmin.from("admin_notifications").select("*").order("created_at", { ascending: false }).limit(40),
        supabaseAdmin.from("reading_progress").select("slug, progress"),
      ]);

    return {
      subscriptions: subs.data ?? [],
      profiles: profiles.data ?? [],
      submissions: submissions.data ?? [],
      ambassadors: ambassadors.data ?? [],
      referrals: referrals.data ?? [],
      clicks: clicks.data ?? [],
      commissions: commissions.data ?? [],
      views: views.data ?? [],
      research: research.data ?? [],
      notifications: notifications.data ?? [],
      progress: progress.data ?? [],
    };
  });

/** Creates an invitation-only ambassador and returns the private invite link token. */
export const createAmbassador = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => createAmbassadorSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { count } = await supabaseAdmin
      .from("ambassadors")
      .select("id", { count: "exact", head: true });
    const seq = String((count ?? 0) + 1).padStart(2, "0");

    const { data: created, error } = await supabaseAdmin
      .from("ambassadors")
      .insert({
        full_name: data.full_name,
        email: data.email,
        phone: data.phone ?? null,
        institution: data.institution ?? null,
        course: data.course ?? null,
        referral_code: data.referral_code.toUpperCase(),
        ambassador_code: `SCA-${seq}`,
        commission_rate: data.commission_rate ?? 0.3,
        notes: data.notes ?? null,
        approved_by: context.userId,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return created;
  });

/** Approve, re-invite or disable an ambassador. */
export const setAmbassadorStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => ambassadorStatusSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("ambassadors")
      .update({
        status: data.status,
        approved_at: data.status === "active" ? new Date().toISOString() : null,
        approved_by: context.userId,
      })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Move a commission through pending → approved → paid. */
export const setCommissionStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => commissionStatusSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("commissions")
      .update({
        status: data.status,
        paid_at: data.status === "paid" ? new Date().toISOString() : null,
        paid_reference: data.paid_reference ?? null,
      })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Create or update a private competitor / market research record. */
export const saveResearch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => researchSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const row = {
      name: data.name,
      kind: data.kind,
      region: data.region ?? null,
      website: data.website ?? null,
      pricing_model: data.pricing_model ?? null,
      audience_strategy: data.audience_strategy ?? null,
      content_categories: data.content_categories ?? null,
      opportunity: data.opportunity ?? null,
      created_by: context.userId,
    };
    const { error } = data.id
      ? await context.supabase.from("competitor_research").update(row).eq("id", data.id)
      : await context.supabase.from("competitor_research").insert(row);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteResearch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => deleteResearchSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase
      .from("competitor_research")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
