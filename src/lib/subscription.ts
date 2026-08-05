// Subscription plans + edition constants for the Stacked Care paid edition.
// Payment provider fields are kept generic so a future M-Pesa Daraja / Pesapal
// integration can write to the same tables without redesigning this layer.

export const CURRENT_EDITION = "august-2026";
export const CURRENT_EDITION_LABEL = "Stacked Care — August 2026 Premium Edition";

export const MPESA = {
  method: "M-Pesa Buy Goods & Services",
  tillNumber: "6473886",
  whatsapp: "254702294517",
  whatsappDisplay: "+254 702 294 517",
  email: "medireachmedicalclinic@gmail.com",
  website: "https://medireachdigitalhealth.co.ke",
} as const;

export type PlanId = "professional" | "student";

export type Plan = {
  id: PlanId;
  name: string;
  price: number;
  currency: string;
  cta: string;
  audience: string;
  who: string[];
  benefits: string[];
};

export const PLANS: Plan[] = [
  {
    id: "professional",
    name: "Healthcare Professional",
    price: 300,
    currency: "KES",
    cta: "Purchase Professional Edition",
    audience: "For practising and administrative healthcare professionals",
    who: [
      "Nurses",
      "Doctors",
      "Clinical officers",
      "Pharmacists",
      "Laboratory professionals",
      "Public health professionals",
      "Healthcare administrators",
      "Digital health professionals",
      "Allied healthcare professionals",
    ],
    benefits: [
      "Full access to Stacked Care August 2026 Premium Edition",
      "Healthcare innovation articles",
      "Digital health insights",
      "Research updates",
      "Career opportunities",
      "Healthcare technology trends",
    ],
  },
  {
    id: "student",
    name: "Healthcare Student",
    price: 150,
    currency: "KES",
    cta: "Purchase Student Edition",
    audience: "For university and college healthcare students",
    who: [
      "University healthcare students",
      "College healthcare students",
      "Nursing students",
      "Medical students",
      "Clinical medicine students",
      "Pharmacy students",
      "Public health students",
      "Allied health students",
    ],
    benefits: [
      "Full access to Stacked Care August 2026 Premium Edition",
      "Healthcare learning resources",
      "Digital health exposure",
      "Career development content",
      "Research and innovation updates",
    ],
  },
];

export function planById(id: PlanId): Plan {
  return PLANS.find((p) => p.id === id) ?? PLANS[0]!;
}

export const PAYMENT_STEPS = [
  "Open M-Pesa",
  "Select Lipa na M-Pesa",
  "Select Buy Goods & Services",
  `Enter Till Number: ${MPESA.tillNumber}`,
  "Enter amount: KES 300 (Professional) or KES 150 (Student)",
  "Complete payment",
  "Save the M-Pesa confirmation message",
];

export function whatsappVerificationLink(input: {
  name?: string;
  phone?: string;
  email?: string;
  category?: PlanId | "";
  amount?: string | number;
  code?: string;
}): string {
  const category =
    input.category === "professional"
      ? "Healthcare Professional"
      : input.category === "student"
        ? "Healthcare Student"
        : "Healthcare Professional / Student";

  const message = [
    "Hello MediReach Digital Health Team,",
    "",
    "I have purchased the Stacked Care August 2026 Premium Edition and would like my access verified.",
    "",
    `Name: ${input.name ?? ""}`,
    `Phone Number: ${input.phone ?? ""}`,
    `Email: ${input.email ?? ""}`,
    `Category: ${category}`,
    `Amount Paid: ${input.amount ? `KES ${input.amount}` : ""}`,
    `M-Pesa Confirmation Code: ${input.code ?? ""}`,
    "",
    "Please verify my access.",
    "",
    "Thank you.",
  ].join("\n");

  return `https://wa.me/${MPESA.whatsapp}?text=${encodeURIComponent(message)}`;
}

/** Articles readable in full without a subscription. */
export const FREE_SLUGS: readonly string[] = [
  "editors-note-beyond-care",
  "beyond-this-edition",
];

/** Number of content blocks shown as a free preview on premium articles. */
export const FREE_PREVIEW_BLOCKS = 4;

export function isFreeArticle(slug: string): boolean {
  return FREE_SLUGS.includes(slug);
}
