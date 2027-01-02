import { formatCurrency, sortMonthLabels } from "./feeUtils";

export function whatsAppLink(phone, message) {
  const digits = String(phone || "").replace(/\D/g, "").slice(-10);
  if (!digits) return null;
  return `https://wa.me/91${digits}?text=${encodeURIComponent(message)}`;
}

export function feeReminderMessage({ studentName, due, months }) {
  return (
    `Namaste, this is Manthan Nova. This is a gentle reminder that ` +
    `the fee of ${formatCurrency(due)} for ${studentName} is pending ` +
    `(${sortMonthLabels(months).join(", ")}). Please submit it at your earliest ` +
    `convenience. If you have already paid, please ignore this message. ` +
    `Thank you!`
  );
}

export function feeConfirmationMessage({
  studentName,
  amount,
  mode,
  receiptNo,
  month,
  year,
}) {
  return (
    `Namaste, this is Manthan Nova. We have received the fee payment ` +
    `of ${formatCurrency(amount)} for ${studentName}` +
    (month ? ` (${month} ${year})` : "") +
    ` via ${mode}.` +
    (receiptNo ? ` Receipt No: ${receiptNo}.` : "") +
    ` Thank you!`
  );
}
