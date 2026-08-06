import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

export const reviewSchema = z.object({
  submissionId: z.string().uuid(),
  action: z.enum(["approve", "reject"]),
  note: z.string().max(500).optional(),
});

export const accessSchema = z.object({
  userId: z.string().uuid(),
  edition: z.string().min(1).max(64),
  status: z.enum(["active", "revoked"]),
});

/** Verifies the caller holds the admin role using their own (RLS-scoped) client. */
export async function assertAdmin(context: {
  supabase: SupabaseClient<any, any, any>;
  userId: string;
}) {
  const { data, error } = await context.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", context.userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error || !data) throw new Error("Forbidden: admin access required");
}
