export type Opportunity = {
  name: string;
  org?: string;
  deadline?: string;
  status?: string;
  funding?: string;
  focus?: string[];
  bestFor?: string;
  link?: string;
};

export type CalloutKind = "pearl" | "research" | "ai" | "outlook" | "case" | "insight";

export type Block =
  | { type: "p"; text: string; lead?: boolean }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "list"; items: string[]; style?: "bullet" | "check" | "number" }
  | { type: "quote"; text: string; cite?: string }
  | { type: "callout"; kind: CalloutKind; title: string; text?: string; items?: string[] }
  | { type: "stats"; items: { value: string; label: string }[] }
  | { type: "timeline"; items: { when: string; title: string; text: string }[] }
  | { type: "process"; steps: { label: string; title: string; items: string[] }[] }
  | { type: "opportunities"; items: Opportunity[] }
  | { type: "ratings"; title: string; rows: { label: string; stars: number }[] }
  | { type: "cards"; items: { title: string; items: string[] }[] };

export type Article = {
  slug: string;
  section: string;
  title: string;
  subtitle?: string;
  standfirst: string;
  author: string;
  authorRole?: string;
  date: string;
  displayDate: string;
  readingTime: number;
  image: string;
  imageAlt: string;
  tags: string[];
  featured?: boolean;
  blocks: Block[];
};

export type Edition = {
  title: string;
  publisher: string;
  editionLabel: string;
  issue: string;
  tagline: string;
  themes: string[];
  cover: string;
  articles: Article[];
};

export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
}
