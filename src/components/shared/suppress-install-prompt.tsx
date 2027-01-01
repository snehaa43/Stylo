"use client";

import { useEffect } from "react";

/**
 * Prevents mobile browsers (Chrome, Edge, Samsung Internet, etc.) from showing
 * an automatic "Install / Download Stylo" PWA banner when visiting the website.
 */
export function SuppressInstallPrompt() {
  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
    };
  }, []);

  return null;
}
