import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { db } from "../firebase/firestore";
import { siteConfig } from "../data/siteConfig";

const settingsRef = doc(db, "settings", "institute");

/**
 * Institute settings saved from the admin Settings page.
 * Anything not saved yet falls back to the defaults in
 * src/data/siteConfig.js.
 */
export async function getInstituteSettings() {
  const snapshot = await getDoc(settingsRef);

  if (!snapshot.exists()) {
    return { ...siteConfig };
  }

  return { ...siteConfig, ...snapshot.data() };
}

export async function saveInstituteSettings(data) {
  await setDoc(
    settingsRef,
    {
      name: data.name.trim(),
      tagline: data.tagline.trim(),
      phone: data.phone.trim(),
      whatsapp: data.whatsapp.trim(),
      email: data.email.trim(),
      location: data.location.trim(),
      instagram: data.instagram.trim(),
      admissionOpen: Boolean(data.admissionOpen),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export function subscribeInstituteSettings(callback) {
  return onSnapshot(
    settingsRef,
    (snapshot) => {
      callback(
        snapshot.exists()
          ? { ...siteConfig, ...snapshot.data() }
          : { ...siteConfig }
      );
    },
    () => {
      // Public visitors may not be allowed to read settings;
      // fall back to the built-in defaults silently.
      callback({ ...siteConfig });
    }
  );
}
