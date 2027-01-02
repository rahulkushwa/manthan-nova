import { useEffect, useState } from "react";

import { siteConfig } from "../data/siteConfig";
import { subscribeInstituteSettings } from "../services/settingsService";

/**
 * Live institute settings (name, phone, WhatsApp, email,
 * location, Instagram) with the static siteConfig as fallback,
 * so the public site reflects edits from the admin Settings page.
 */
export default function useSiteSettings() {
  const [settings, setSettings] = useState(siteConfig);

  useEffect(() => {
    const unsubscribe = subscribeInstituteSettings(setSettings);
    return () => unsubscribe();
  }, []);

  return settings;
}
