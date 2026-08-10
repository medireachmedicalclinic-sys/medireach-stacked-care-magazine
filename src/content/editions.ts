import { edition as august2026 } from "./august-2026";
import type { Edition } from "./types";

export type EditionEntry = {
  slug: string;
  label: string;
  issue: string;
  status: "current" | "archive";
  access: "premium" | "free";
  summary: string;
  edition?: Edition;
};

export const EDITIONS: EditionEntry[] = [
  {
    slug: "august-2026",
    label: "August 2026",
    issue: august2026.issue,
    status: "current",
    access: "premium",
    summary:
      "AI agents in clinical workflows, Kenya's digital health build-out, cybersecurity, health IT infrastructure, research, grants and career intelligence.",
    edition: august2026,
  },
];

export function getEdition(slug: string): EditionEntry | undefined {
  return EDITIONS.find((e) => e.slug === slug);
}

export const currentEdition = EDITIONS[0]!;
