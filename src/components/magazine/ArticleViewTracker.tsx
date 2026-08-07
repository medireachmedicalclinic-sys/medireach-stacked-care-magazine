import { useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { trackArticleView } from "@/lib/ambassador.functions";
import { storedReferralCode } from "@/components/magazine/ReferralCapture";
import { CURRENT_EDITION } from "@/lib/subscription";

const SESSION_KEY = "stacked-care:session";

/** Stable per-browser-session identifier used to de-duplicate article reads. */
function sessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    return `s-${Date.now()}`;
  }
}

/**
 * Records one article read per article per browser session. Renders nothing.
 * Refreshing the same article does not create additional rows.
 */
export function ArticleViewTracker({
  slug,
  title,
  section,
  subscriber,
  userId,
}: {
  slug: string;
  title: string;
  section: string;
  subscriber: boolean;
  userId?: string | undefined;
}) {
  const track = useServerFn(trackArticleView);

  useEffect(() => {
    const session = sessionId();
    const seenKey = `stacked-care:view:${session}:${slug}`;
    try {
      if (window.sessionStorage.getItem(seenKey)) return;
      window.sessionStorage.setItem(seenKey, "1");
    } catch {
      /* storage unavailable — fall through and record once per mount */
    }

    void track({
      data: {
        slug,
        title,
        section,
        edition: CURRENT_EDITION,
        session,
        subscriber,
        ...(userId ? { userId } : {}),
        ...(storedReferralCode() ? { code: storedReferralCode()! } : {}),
      },
    }).catch(() => undefined);
  }, [track, slug, title, section, subscriber, userId]);

  return null;
}
