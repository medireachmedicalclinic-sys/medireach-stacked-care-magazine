// Ambassador programme constants. Client-safe (no secrets, no server imports).
// The programme is invitation-only: nothing here is linked from public navigation.

import { MPESA, PLANS, type PlanId } from "@/lib/subscription";

/** Default ambassador commission share of each active subscription. */
export const COMMISSION_RATE = 0.3;

/** Initial cohort size for the invitation-only launch. */
export const COHORT_LIMIT = 10;

export const AMBASSADOR_AUDIENCES = [
  "University students",
  "College students",
  "Nursing students",
  "Medical students",
  "Public health students",
  "Digital health advocates",
] as const;

export function commissionFor(category: PlanId, rate = COMMISSION_RATE): number {
  const plan = PLANS.find((p) => p.id === category);
  return Math.round((plan?.price ?? 0) * rate);
}

/** Public-facing referral link an ambassador shares. */
export function referralLink(code: string, origin?: string): string {
  const base = origin ?? MPESA.website;
  return `${base.replace(/\/$/, "")}/stacked-care?ref=${encodeURIComponent(code)}`;
}

/** Private invitation link an administrator sends to a selected ambassador. */
export function inviteLink(token: string, origin?: string): string {
  const base = origin ?? MPESA.website;
  return `${base.replace(/\/$/, "")}/partner/ambassador?token=${encodeURIComponent(token)}`;
}

export const REFERRAL_STORAGE_KEY = "stacked-care:ref";

/** Marketing centre resources available inside the private dashboard. */
export type MarketingResource = {
  title: string;
  format: string;
  description: string;
  /** WhatsApp / LinkedIn copy templates are provided inline for one-tap sharing. */
  copy?: string;
};

export function marketingResources(code: string, link: string): MarketingResource[] {
  return [
    {
      title: "WhatsApp promotional message",
      format: "Copy",
      description: "Send to campus groups, class groups and clinical rotation groups.",
      copy: `📚 *Stacked Care — August 2026 Premium Edition*\nMediReach Digital Health's premium healthcare magazine for East Africa.\n\nInside: digital health innovation, AI agents in care delivery, Kenya health system focus, careers, scholarships and grants.\n\nStudents: KES 150 · Healthcare professionals: KES 300\n\nSubscribe here 👉 ${link}\nReferral code: ${code}`,
    },
    {
      title: "LinkedIn content template",
      format: "Copy",
      description: "Professional post for healthcare and digital health networks.",
      copy: `I'm reading the August 2026 Premium Edition of Stacked Care, MediReach Digital Health's magazine on digital health in East Africa.\n\nThis edition covers AI agents in clinical workflows, health system financing in Kenya, cybersecurity for clinics, and funded opportunities for early-career professionals.\n\nIf you work in health or are training for it, it's worth the read: ${link}`,
    },
    {
      title: "Campus marketing brief",
      format: "Copy",
      description: "Talking points for lecture-hall announcements and campus stands.",
      copy: `Stacked Care — August 2026 Premium Edition\n\n• Student subscription: KES 150 (M-Pesa Buy Goods, Till ${MPESA.tillNumber})\n• Professional subscription: KES 300\n• Instant access after payment verification\n• Careers, scholarships, grants and research in every edition\n\nUse referral code ${code} or subscribe via ${link}`,
    },
    {
      title: "Edition highlights sheet",
      format: "Copy",
      description: "Section-by-section summary you can paste into any channel.",
      copy: `Inside Stacked Care, August 2026:\n1. Editor's Note — building health systems that reach everyone\n2. Cover Story — MediReach × SI Surgical Technology\n3. AI agents in healthcare delivery\n4. Kenya focus — workforce and access\n5. Startup spotlight and careers\n6. Scholarships, grants and funded opportunities\n7. Cybersecurity and health IT\n\nRead it: ${link}`,
    },
    {
      title: "Magazine poster",
      format: "Print / status",
      description:
        "Request the print-ready cover poster and status graphics from the MediReach team on WhatsApp.",
    },
    {
      title: "Social media template pack",
      format: "Graphics",
      description:
        "Editable square and story templates issued to approved ambassadors each edition.",
    },
  ];
}
