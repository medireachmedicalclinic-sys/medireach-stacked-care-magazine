// Validation schemas for the ambassador programme + admin intelligence desk.
// Kept out of *.functions.ts files so those stay thin wrappers.
import { z } from "zod";

export const referralCodeSchema = z
  .string()
  .trim()
  .min(3)
  .max(32)
  .regex(/^[A-Za-z0-9_-]+$/, "Referral codes use letters, numbers, - and _ only");

export const trackReferralSchema = z.object({
  code: referralCodeSchema,
  path: z.string().max(200).optional(),
  source: z.string().max(80).optional(),
});

export const trackViewSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  edition: z.string().trim().min(1).max(64).optional(),
  code: referralCodeSchema.optional(),
  title: z.string().trim().max(200).optional(),
  section: z.string().trim().max(80).optional(),
  session: z.string().trim().min(8).max(64).optional(),
  subscriber: z.boolean().optional(),
  userId: z.string().uuid().optional(),
});


export const inviteTokenSchema = z.object({
  token: z.string().trim().min(16).max(128),
});

export const attachReferralSchema = z.object({ code: referralCodeSchema });

export const notifySchema = z.object({
  kind: z.enum([
    "new_subscriber",
    "payment_submitted",
    "payment_approved",
    "commission_created",
    "ambassador_approved",
    "milestone",
  ]),
  title: z.string().trim().min(3).max(160),
  body: z.string().trim().max(1000).optional(),
  payload: z.record(z.string(), z.unknown()).optional(),
});

export const createAmbassadorSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(20).optional(),
  institution: z.string().trim().max(160).optional(),
  course: z.string().trim().max(160).optional(),
  referral_code: referralCodeSchema,
  commission_rate: z.coerce.number().min(0).max(1).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const ambassadorStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["invited", "active", "suspended"]),
});

export const commissionStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["pending", "approved", "paid"]),
  paid_reference: z.string().trim().max(120).optional(),
});

export const researchSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(160),
  kind: z.string().trim().min(2).max(80),
  region: z.string().trim().max(120).optional(),
  website: z.string().trim().max(255).optional(),
  pricing_model: z.string().trim().max(500).optional(),
  audience_strategy: z.string().trim().max(1000).optional(),
  content_categories: z.string().trim().max(1000).optional(),
  opportunity: z.string().trim().max(1000).optional(),
});

export const deleteResearchSchema = z.object({ id: z.string().uuid() });
