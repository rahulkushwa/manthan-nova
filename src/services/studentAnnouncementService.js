import {
  collection,
  onSnapshot,
  query,
} from "firebase/firestore";

import { db } from "../firebase/firestore";

/*
=========================================
Get Student Announcements (Realtime)
=========================================
Shows:
- Student's class
- "All" announcements
- Pinned announcements first
=========================================
*/

export function subscribeStudentAnnouncements(
  studentClass,
  callback
) {
  const q = query(collection(db, "announcements"));

  return onSnapshot(q, (snapshot) => {
    const announcements = snapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      .filter((announcement) => {
        const target =
          String(
            announcement.targetClass || ""
          ).trim();

        return (
          target === "All" ||
          target === "ALL" ||
          target === "all" ||
          target ===
            String(studentClass).trim()
        );
      });

    announcements.sort(
      (a, b) =>
        (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) ||
        (b.createdAt?.toMillis?.() || 0) -
          (a.createdAt?.toMillis?.() || 0)
    );

    callback(announcements);
  });
}