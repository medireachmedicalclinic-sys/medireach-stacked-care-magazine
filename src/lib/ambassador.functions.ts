import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  attachReferralSchema,
  inviteTokenSchema,
  notifySchema,
  trackReferralSchema,
  trackViewSchema,
} from "@/lib/ambassador-schemas";

/** Records a referral-link visit. Public: called from the magazine landing page. */
export const trackReferralClick = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => trackReferralSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: amb } = await supabaseAdmin
      .from("ambassadors")
      .select("id, status")
      .eq("referral_code", data.code)
      .maybeSingle();
    if (!amb || amb.status === "suspended") return { ok: false };
    await supabaseAdmin.from("referral_clicks").insert({
      ambassador_id: amb.id,
      referral_code: data.code,
      landing_path: data.path ?? null,
      source: data.source ?? null,
    });
    return { ok: true };
  });

/** Records an article read for audience intelligence. Public; stores no personal details. */
export const trackArticleView = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => trackViewSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("article_views").insert({
      slug: data.slug,
      edition: data.edition ?? "august-2026",
      referral_code: data.code ?? null,
      title: data.title ?? null,
      section: data.section ?? null,
      session_id: data.session ?? null,
      is_subscriber: data.subscriber ?? false,
      user_id: data.userId ?? null,
    });
    return { ok: true };
  });


/** Reads a private invitation by token. Returns only what the invite page shows. */
export const getAmbassadorInvite = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => inviteTokenSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: amb } = await supabaseAdmin
      .from("ambassadors")
      .select("full_name, ambassador_code, referral_code, institution, course, status, user_id")
      .eq("invite_token", data.token)
      .maybeSingle();
    if (!amb) return { valid: false as const };
    return {
      valid: true as const,
      claimed: !!amb.user_id,
      suspended: amb.status === "suspended",
      full_name: amb.full_name,
      ambassador_code: amb.ambassador_code,
      referral_code: amb.referral_code,
      institution: amb.institution,
      course: amb.course,
    };
  });

/** Claims a private invitation for the signed-in user and activates access. */
export const claimAmbassadorInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => inviteTokenSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: amb, error } = await supabaseAdmin
      .from("ambassadors")
      .select("*")
      .eq("invite_token", data.token)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!amb) throw new Error("This invitation link is not valid.");
    if (amb.status === "suspended") throw new Error("This ambassador account is disabled.");
    if (amb.user_id && amb.user_id !== context.userId) {
      throw new Error("This invitation has already been claimed by another account.");
    }

    const upd = await supabaseAdmin
      .from("ambassadors")
      .update({
        user_id: context.userId,
        status: "active",
        approved_at: amb.approved_at ?? new Date().toISOString(),
      })
      .eq("id", amb.id);
    if (upd.error) throw new Error(upd.error.message);

    await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: context.userId, role: "ambassador" }, { onConflict: "user_id,role" });

    await supabaseAdmin.from("admin_notifications").insert({
      kind: "ambassador_approved",
      title: `Ambassador activated: ${amb.full_name}`,
      body: `${amb.full_name} (${amb.ambassador_code}) claimed their invitation.`,
      payload: { ambassador_id: amb.id, referral_code: amb.referral_code },
    });

    return { ok: true, referral_code: amb.referral_code };
  });

/** Everything the private ambassador dashboard renders. */
export const getAmbassadorPortal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: ambassador, error } = await context.supabase
      .from("ambassadors")
      .select("*")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!ambassador) return { ambassador: null as null };
    // Only recruited (claimed) ambassadors in good standing may open the portal.
    if (ambassador.status === "suspended") {
      throw new Error("This ambassador account is disabled. Contact MediReach Digital Health.");
    }

    const [clicks, referrals, commissions] = await Promise.all([
      context.supabase
        .from("referral_clicks")
        .select("created_at")
        .eq("ambassador_id", ambassador.id),
      context.supabase
        .from("referrals")
        .select("id, user_id, created_at")
        .eq("ambassador_id", ambassador.id),
      context.supabase
        .from("commissions")
        .select("*")
        .eq("ambassador_id", ambassador.id)
        .order("created_at", { ascending: false }),
    ]);

    // Subscription rows of referred readers are not visible under the ambassador's own
    // RLS scope, so count conversions server-side — status only, never subscriber details.
    const referralIds = (referrals.data ?? []).map((r) => r.user_id);
    let activeSubscribers = 0;
    if (referralIds.length) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { count } = await supabaseAdmin
        .from("subscriptions")
        .select("user_id", { count: "exact", head: true })
        .eq("status", "active")
        .in("user_id", referralIds);
      activeSubscribers = count ?? 0;
    }

    return {
      ambassador,
      clicks: clicks.data ?? [],
      referrals: referrals.data ?? [],
      commissions: commissions.data ?? [],
      activeSubscribers,
    };
  });


/** Attaches the signed-in subscriber to the ambassador whose link they used. */
export const attachReferral = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => attachReferralSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: amb } = await supabaseAdmin
      .from("ambassadors")
      .select("id, status, user_id")
      .eq("referral_code", data.code)
      .maybeSingle();
    if (!amb || amb.status === "suspended") return { ok: false };
    if (amb.user_id === context.userId) return { ok: false };
    const { error } = await supabaseAdmin
      .from("referrals")
      .upsert(
        { ambassador_id: amb.id, user_id: context.userId, referral_code: data.code },
        { onConflict: "user_id", ignoreDuplicates: true },
      );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Writes an internal notification row (the automation + email hand-off point). */
export const logAdminNotification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => notifySchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("admin_notifications").insert({
      kind: data.kind,
      title: data.title,
      body: data.body ?? null,
      payload: (data.payload ?? {}) as never,
    });
    return { ok: true };
  });
