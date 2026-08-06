import { useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { trackReferralClick } from "@/lib/ambassador.functions";
import { REFERRAL_STORAGE_KEY } from "@/lib/ambassador";

/**
 * Captures ?ref=CODE from any magazine URL, stores it for later attribution and
 * records the click once per browser session. Renders nothing.
 */
export function ReferralCapture() {
  const track = useServerFn(trackReferralClick);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("ref")?.trim();
    if (!code || !/^[A-Za-z0-9_-]{3,32}$/.test(code)) return;

    const upper = code.toUpperCase();
    try {
      window.localStorage.setItem(REFERRAL_STORAGE_KEY, upper);
    } catch {
      /* storage unavailable — attribution falls back to this session only */
    }

    const seenKey = `stacked-care:ref-click:${upper}`;
    if (window.sessionStorage.getItem(seenKey)) return;
    window.sessionStorage.setItem(seenKey, "1");

    void track({
      data: {
        code: upper,
        path: window.location.pathname,
        source: document.referrer ? new URL(document.referrer).hostname : undefined,
      },
    }).catch(() => undefined);
  }, [track]);

  return null;
}

/** Reads the stored referral code, if this visitor arrived through an ambassador. */
export function storedReferralCode(): string | null {
  try {
    return window.localStorage.getItem(REFERRAL_STORAGE_KEY);
  } catch {
    return null;
  }
}
