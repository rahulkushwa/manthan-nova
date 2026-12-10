const { setGlobalOptions } = require("firebase-functions");
const {
  onCall,
  HttpsError,
} = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { defineSecret, defineString } = require("firebase-functions/params");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { initializeApp } = require("firebase-admin/app");

setGlobalOptions({ maxInstances: 10 });
initializeApp();

const db = getFirestore();
const RESEND_API_KEY = defineSecret("RESEND_API_KEY");
const EMAIL_FROM = defineString("EMAIL_FROM");
const TIME_ZONE = "Asia/Kolkata";
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function localDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date);
  return Object.fromEntries(parts.map((part) => [part.type, part.value]));
}

async function sendEmail({ to, subject, text, html, idempotencyKey }) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY.value()}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({
      from: EMAIL_FROM.value(),
      to: [to],
      subject,
      text,
      html,
    }),
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.message || `Email provider returned ${response.status}`);
  }
  return result;
}

async function claimNotification(collectionName, notificationId) {
  const ref = db.collection(collectionName).doc(notificationId);
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (snapshot.exists) {
      const existing = snapshot.data();
      if (existing.status === "sent") return false;
      if (
        existing.status === "processing" &&
        existing.updatedAt?.toMillis &&
        Date.now() - existing.updatedAt.toMillis() < 15 * 60 * 1000
      ) return false;
    }
    transaction.set(ref, {
      status: "processing",
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
    return true;
  });
}

async function sendFeeReminder(fee, student, type) {
  const recipient = String(student.parentEmail || "").trim();
  if (!recipient) {
    console.warn("Skipping fee email: parentEmail is missing for student", fee.studentId);
    return;
  }

  const notificationId = `${fee.id}_${type}`;
  const claimed = await claimNotification("feeEmailNotifications", notificationId);
  if (!claimed) return;

  const due = Number(fee.dueAmount || 0);
  const dueDate = `5 ${fee.month} ${fee.year}`;
  const subject = type === "upcoming"
    ? `Fee reminder: ${fee.month} ${fee.year} - Manthan Nova`
    : `Overdue fee alert: ${fee.month} ${fee.year} - Manthan Nova`;
  const heading = type === "upcoming" ? "Upcoming fee reminder" : "Overdue fee notice";
  const intro = type === "upcoming"
    ? `This is a reminder that the fee for ${fee.month} ${fee.year} is due on ${dueDate}.`
    : `The fee for ${fee.month} ${fee.year} was due on ${dueDate} and still has an outstanding balance.`;
  const text = [
    `Dear ${student.parentName || "Parent/Guardian"},`,
    "",
    intro,
    `Student: ${fee.studentName || student.name || "Student"}`,
    `Class: ${fee.class || student.class || "-"}`,
    `Total fee: ${money(fee.totalAmount)}`,
    `Paid: ${money(fee.paidAmount)}`,
    `Outstanding balance: ${money(due)}`,
    "",
    "Please contact Manthan Nova if you have already made this payment.",
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#1e293b"><h2>${heading}</h2><p>Dear ${escapeHtml(student.parentName || "Parent/Guardian")},</p><p>${escapeHtml(intro)}</p><p><b>Student:</b> ${escapeHtml(fee.studentName || student.name || "Student")}<br><b>Class:</b> ${escapeHtml(fee.class || student.class || "-")}<br><b>Total fee:</b> ${money(fee.totalAmount)}<br><b>Paid:</b> ${money(fee.paidAmount)}<br><b>Outstanding balance:</b> <b>${money(due)}</b></p><p>Please contact Manthan Nova if you have already made this payment.</p></div>`;

  try {
    await sendEmail({ to: recipient, subject, text, html, idempotencyKey: notificationId });
    await db.collection("feeEmailNotifications").doc(notificationId).set({
      status: "sent",
      type,
      feeId: fee.id,
      studentId: fee.studentId,
      recipient,
      sentAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
  } catch (error) {
    await db.collection("feeEmailNotifications").doc(notificationId).set({
      status: "failed",
      error: String(error.message || error).slice(0, 500),
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
    console.error("Fee reminder email failed:", fee.id, error);
  }
}

/**
 * Sends upcoming reminders on the 1st and overdue alerts after the 5th,
 * using Asia/Kolkata calendar dates. Each fee record receives at most one
 * successful email of each type. Failed sends can be retried on later runs.
 */
async function ensureCurrentMonthFeeRecords(year, month) {
  const structures = await db.collection("feeStructures").where("active", "==", true).get();
  const monthIndex = MONTHS.indexOf(month);

  for (const structureDoc of structures.docs) {
    const structure = structureDoc.data();
    const startMonthIndex = MONTHS.indexOf(structure.startMonth);
    const startYear = Number(structure.startYear);
    if (
      !structure.studentId ||
      startMonthIndex < 0 ||
      !startYear ||
      year < startYear ||
      (year === startYear && monthIndex < startMonthIndex)
    ) continue;

    const existingFees = await db.collection("fees")
      .where("studentId", "==", structure.studentId)
      .get();
    const alreadyExists = existingFees.docs.some((feeDoc) => {
      const fee = feeDoc.data();
      return fee.month === month && Number(fee.year) === year;
    });
    if (alreadyExists) continue;

    const totalAmount = Number(structure.monthlyFee);
    if (!Number.isFinite(totalAmount) || totalAmount <= 0) continue;

    await db.collection("fees").add({
      studentId: structure.studentId,
      studentName: structure.studentName || "",
      class: structure.class || "",
      board: structure.board || "",
      month,
      year,
      totalAmount,
      paidAmount: 0,
      dueAmount: totalAmount,
      status: "Pending",
      paymentMode: "",
      paymentDate: null,
      receiptNo: "",
      remarks: "",
      structureId: structureDoc.id,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
}

exports.sendFeeNotifications = onSchedule({
  schedule: "every day 09:00",
  timeZone: TIME_ZONE,
  secrets: [RESEND_API_KEY],
}, async () => {
  const today = localDateParts();
  const currentYear = Number(today.year);
  const currentMonth = Number(today.month) - 1;
  const day = Number(today.day);
  await ensureCurrentMonthFeeRecords(currentYear, MONTHS[currentMonth]);
  const feesSnapshot = await db.collection("fees").get();

  for (const feeDoc of feesSnapshot.docs) {
    const fee = { id: feeDoc.id, ...feeDoc.data() };
    const due = Number(fee.dueAmount || 0);
    if (due <= 0) continue;

    const monthIndex = MONTHS.indexOf(fee.month);
    const feeYear = Number(fee.year);
    if (monthIndex < 0 || !feeYear) continue;

    const isCurrentMonth = feeYear === currentYear && monthIndex === currentMonth;
    const isPastDueMonth =
      feeYear < currentYear || (feeYear === currentYear && monthIndex < currentMonth);

    let type = null;
    if (isCurrentMonth && day === 1) type = "upcoming";
    if ((isPastDueMonth || (isCurrentMonth && day > 5))) type = "overdue";
    if (!type) continue;

    try {
      const studentSnapshot = await db.collection("students").doc(fee.studentId).get();
      if (!studentSnapshot.exists) {
        console.warn("Skipping fee email: student record missing", fee.studentId);
        continue;
      }
      await sendFeeReminder(fee, studentSnapshot.data(), type);
    } catch (error) {
      console.error("Unable to process fee reminder:", fee.id, error);
    }
  }
});

/**
 * Sends one payment confirmation to the parent after an admin records a
 * payment. The transaction ID makes retries idempotent.
 */
exports.sendPaymentConfirmation = onCall({
  secrets: [RESEND_API_KEY],
}, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "You must be logged in.");
  }

  const adminSnapshot = await db.collection("users").doc(request.auth.uid).get();
  if (!adminSnapshot.exists || adminSnapshot.data().role !== "admin") {
    throw new HttpsError("permission-denied", "Only administrators can send payment confirmations.");
  }

  const {
    transactionId, studentId, paymentAmount, paymentMode, allocations,
  } = request.data || {};
  if (
    typeof transactionId !== "string" ||
    !/^[a-zA-Z0-9_-]{8,100}$/.test(transactionId) ||
    typeof studentId !== "string" ||
    !Number.isFinite(Number(paymentAmount)) ||
    Number(paymentAmount) <= 0 ||
    !Array.isArray(allocations)
  ) {
    throw new HttpsError("invalid-argument", "Invalid payment confirmation details.");
  }

  const notificationRef = db.collection("paymentEmailNotifications").doc(transactionId);
  const studentSnapshot = await db.collection("students").doc(studentId).get();
  if (!studentSnapshot.exists) {
    throw new HttpsError("not-found", "Student record not found.");
  }
  const student = studentSnapshot.data();
  const recipient = String(student.parentEmail || "").trim();
  if (!recipient) return { sent: false, reason: "missing-parent-email" };

  const claimed = await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(notificationRef);
    if (snapshot.exists && ["sent", "processing"].includes(snapshot.data().status)) {
      return false;
    }
    transaction.set(notificationRef, {
      status: "processing",
      studentId,
      recipient,
      paymentAmount: Number(paymentAmount),
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
    return true;
  });
  if (!claimed) return { sent: true, duplicate: true };

  const allocationLines = allocations.map((item) =>
    `- ${item.month} ${item.year}: ${money(item.amount)}`
  );
  const text = [
    `Dear ${student.parentName || "Parent/Guardian"},`,
    "",
    "We have successfully recorded a fee payment for your child.",
    `Student: ${student.name || "Student"}`,
    `Amount received: ${money(paymentAmount)}`,
    `Payment mode: ${paymentMode || "Not specified"}`,
    "Allocation:",
    ...allocationLines,
    "",
    "Thank you, Manthan Nova.",
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#1e293b"><h2>Payment confirmation</h2><p>Dear ${escapeHtml(student.parentName || "Parent/Guardian")},</p><p>We have successfully recorded a fee payment for your child.</p><p><b>Student:</b> ${escapeHtml(student.name || "Student")}<br><b>Amount received:</b> ${money(paymentAmount)}<br><b>Payment mode:</b> ${escapeHtml(paymentMode || "Not specified")}</p><p><b>Allocation</b><br>${allocations.map((item) => `${escapeHtml(item.month)} ${escapeHtml(item.year)}: ${money(item.amount)}`).join("<br>")}</p><p>Thank you,<br>Manthan Nova</p></div>`;

  try {
    await sendEmail({
      to: recipient,
      subject: "Fee payment confirmation - Manthan Nova",
      text,
      html,
      idempotencyKey: transactionId,
    });
    await notificationRef.set({
      status: "sent",
      sentAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
    return { sent: true };
  } catch (error) {
    await notificationRef.set({
      status: "failed",
      error: String(error.message || error).slice(0, 500),
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
    console.error("Payment confirmation email failed:", transactionId, error);
    return { sent: false, reason: "email-provider-error" };
  }
});

/**
 * Deletes a student's Firebase Authentication account and users/{uid}
 * document. Only administrators can perform this action.
 */
exports.deleteStudentAccount = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "You must be logged in to perform this action.");
  }

  const adminSnapshot = await db.collection("users").doc(request.auth.uid).get();
  if (!adminSnapshot.exists || adminSnapshot.data().role !== "admin") {
    throw new HttpsError("permission-denied", "Only administrators can delete student accounts.");
  }

  const { uid } = request.data || {};
  if (!uid) throw new HttpsError("invalid-argument", "Student UID is required.");
  if (uid === request.auth.uid) {
    throw new HttpsError("failed-precondition", "You cannot delete your own account.");
  }

  try {
    try {
      await getAuth().deleteUser(uid);
    } catch (error) {
      if (error.code !== "auth/user-not-found") throw error;
    }
    await db.collection("users").doc(uid).delete();
    return { success: true, message: "Student authentication account and user profile deleted successfully." };
  } catch (error) {
    console.error("Failed to delete student account:", error);
    throw new HttpsError("internal", "Failed to delete student account.");
  }
});
