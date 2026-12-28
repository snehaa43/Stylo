"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Checks whether the current browser has an active Supabase session without
 * forcing SSR dynamic rendering on public CDN-cached pages (/, /about, etc.).
 * Starts from `initialValue` (default `false`) to avoid hydration mismatch.
 */
export function useClientAuthStatus(initialValue = false): boolean {
  const [isAuthenticated, setIsAuthenticated] = useState(initialValue);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let active = true;
    const supabase = createClient();

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) {
          setIsAuthenticated(Boolean(data.session));
        }
      })
      .catch(() => {
        // Ignore transient browser auth read errors on public pages
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setIsAuthenticated(Boolean(session));
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return isAuthenticated;
}
