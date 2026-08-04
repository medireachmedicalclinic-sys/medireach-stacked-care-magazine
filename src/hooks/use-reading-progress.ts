import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

/** Persists how far a signed-in subscriber has read, so they can resume later. */
export function useReadingProgressSync(userId: string | undefined, slug: string, enabled: boolean) {
  const latest = useRef(0);

  useEffect(() => {
    if (!userId || !enabled) return;

    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      latest.current = scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const save = () => {
      if (latest.current < 1) return;
      void supabase
        .from("reading_progress")
        .upsert(
          {
            user_id: userId,
            slug,
            progress: Number(latest.current.toFixed(2)),
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,slug" },
        )
        .then(() => undefined);
    };

    const interval = window.setInterval(save, 15000);
    window.addEventListener("beforeunload", save);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("beforeunload", save);
      window.clearInterval(interval);
      save();
    };
  }, [userId, slug, enabled]);
}
