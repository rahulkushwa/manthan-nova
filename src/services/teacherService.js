import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import { db } from "../firebase/firestore";

const teachersRef = collection(db, "teachers");

function cleanTeacher(data) {
  return {
    name: data.name.trim(),
    subject: data.subject,
    phone: data.phone?.trim() || "",
    email: data.email?.trim() || "",
    classes: data.classes?.trim() || "",
    qualification: data.qualification?.trim() || "",
    status: data.status || "active",
  };
}

export async function createTeacher(data) {
  await addDoc(teachersRef, {
    ...cleanTeacher(data),
    createdAt: serverTimestamp(),
  });
}

export async function updateTeacher(id, data) {
  await updateDoc(doc(db, "teachers", id), {
    ...cleanTeacher(data),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteTeacher(id) {
  await deleteDoc(doc(db, "teachers", id));
}

export function subscribeTeachers(callback, onError) {
  const q = query(teachersRef, orderBy("createdAt", "desc"));

  return onSnapshot(
    q,
    (snapshot) => {
      callback(
        snapshot.docs.map((teacherDoc) => ({
          id: teacherDoc.id,
          ...teacherDoc.data(),
        }))
      );
    },
    onError
  );
}
