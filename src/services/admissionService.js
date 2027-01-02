import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "../firebase/firestore";

const enquiriesRef = collection(db, "admissionEnquiries");

export async function submitAdmission(data) {
  await addDoc(enquiriesRef, {
    ...data,
    status: "Pending",
    createdAt: serverTimestamp(),
  });
}

export async function getEnquiries() {
  const snapshot = await getDocs(
    query(enquiriesRef, orderBy("createdAt", "desc"))
  );
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

export async function updateEnquiryStatus(id, status) {
  await updateDoc(doc(db, "admissionEnquiries", id), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteEnquiry(id) {
  await deleteDoc(doc(db, "admissionEnquiries", id));
}

/* Live count of pending enquiries, for the topbar bell badge. */
export function subscribePendingEnquiryCount(callback) {
  const pendingQuery = query(
    enquiriesRef,
    where("status", "==", "Pending")
  );
  return onSnapshot(
    pendingQuery,
    (snapshot) => callback(snapshot.size),
    () => callback(0)
  );
}
