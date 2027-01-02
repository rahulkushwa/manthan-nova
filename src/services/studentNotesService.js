import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc,
  updateDoc,
} from "firebase/firestore";

import { db } from "../firebase/firestore";

/* ================================
   ADMIN - ALL NOTES
================================ */

export async function getAllNotes() {
  const q = query(
    collection(db, "notes")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => (b.uploadedAt?.toMillis?.() || 0) - (a.uploadedAt?.toMillis?.() || 0));
}

/* ================================
   STUDENT NOTES
================================ */

export async function getNotes(studentClass) {
  const q = query(
    collection(db, "notes"),
    where(
      "class",
      "==",
      String(studentClass)
    )
  );

  const snapshot = await getDocs(q);

  return snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => (b.uploadedAt?.toMillis?.() || 0) - (a.uploadedAt?.toMillis?.() || 0));
}

/* ================================
   SINGLE NOTE
================================ */

export async function getNote(id) {
  const snapshot = await getDoc(
    doc(db, "notes", id)
  );

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
}

/* ================================
   UPDATE NOTE
================================ */

export async function updateNote(id, data) {
  await updateDoc(
    doc(db, "notes", id),
    data
  );
}