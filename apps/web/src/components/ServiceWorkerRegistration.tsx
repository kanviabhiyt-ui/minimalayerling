"use client";

import { useEffect } from "react";
import { isMinimalayerlingDesktop } from "@/lib/desktopUpdate";
import { offlineAvailable } from "@/lib/offlineSupport";

/**
 * Registers the service worker that keeps layerling on the visitor's computer
 * for offline use. It exists only in the static export (scripts/
 * generate-service-worker.mjs writes it), and browsers only allow one on
 * https or localhost - a plain-http address such as the home server simply
 * runs without it, as before.
 */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (isMinimalayerlingDesktop()) {
      // Tauri already packages every asset for offline use. A browser service
      // worker can keep serving an older embedded UI after the executable has
      // been updated, so remove only its registrations and response caches.
      // IndexedDB and localStorage hold designs and preferences and are left
      // untouched.
      void navigator.serviceWorker?.getRegistrations()
        .then((registrations) => Promise.all(registrations.map((registration) => registration.unregister())))
        .then(() => caches?.keys())
        .then((keys) => Promise.all((keys ?? []).map((key) => caches.delete(key))))
        .catch(() => {
          // The desktop app still works when cache cleanup is unavailable.
        });
      return;
    }
    if (!offlineAvailable()) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Without it layerling works exactly as before, just not offline.
    });
  }, []);
  return null;
}
