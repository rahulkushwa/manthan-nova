import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";

import { db } from "../firebase/firestore";

const attendanceRef = collection(db, "attendance");

/**
 * Attendance is stored as one document per student per day,
 * with the deterministic id `${date}_${studentId}` so saving
 * the same day again updates the existing records.
 */
export async function getAttendanceForDate(date) {
  const q = query(attendanceRef, where("date", "==", date));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((attendanceDoc) => ({
    id: attendanceDoc.id,
    ...attendanceDoc.data(),
  }));
}

export async function saveAttendance(date, records, markedBy = "") {
  const batch = writeBatch(db);

  records.forEach((record) => {
    const ref = doc(db, "attendance", `${date}_${record.studentId}`);

    batch.set(
      ref,
      {
        date,
        studentId: record.studentId,
        studentName: record.studentName,
        class: record.class,
        status: record.status,
        markedBy,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  });

  await batch.commit();
}

/**
 * Recent attendance records across all students, newest first.
 * Used for the admin history summary.
 */
export async function getRecentAttendance(maxRecords = 300) {
  const q = query(
    attendanceRef,
    orderBy("date", "desc"),
    limit(maxRecords)
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((attendanceDoc) => ({
    id: attendanceDoc.id,
    ...attendanceDoc.data(),
  }));
}

/**
 * A single student's attendance history, newest first.
 */
export async function getStudentAttendance(studentId, maxRecords = 120) {
  // No orderBy here: where+orderBy needs a composite Firestore index
  // that may not exist, which made student attendance fail to load.
  const q = query(
    attendanceRef,
    where("studentId", "==", studentId)
  );
  const snapshot = await getDocs(q);

  return snapshot.docs
    .map((attendanceDoc) => ({
      id: attendanceDoc.id,
      ...attendanceDoc.data(),
    }))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, maxRecords);
}
