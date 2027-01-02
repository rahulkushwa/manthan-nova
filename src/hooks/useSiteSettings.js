import { useEffect, useState } from "react";

import { siteConfig } from "../data/siteConfig";

/**
 * Live institute settings (name, phone, WhatsApp, email,
 * location, Instagram) with the static siteConfig as fallback,
 * so the public site reflects edits from the admin Settings page.
 * Firestore is loaded lazily so it never delays first paint.
 */
export default function useSiteSettings() {
  const [settings, setSettings] = useState(siteConfig);

  useEffect(() => {
    let unsubscribe;
    let cancelled = false;

    import("../services/settingsService")
      .then(({ subscribeInstituteSettings }) => {
        if (!cancelled) {
          unsubscribe = subscribeInstituteSettings(setSettings);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  return settings;
}
