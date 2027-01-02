import {
  MONTHS,
  PAYMENT_STATUS_COLORS,
} from "../data/feeConstants";

/*
=========================================
Currency
=========================================
*/

export function formatCurrency(amount = 0) {
  return `₹${Number(amount).toLocaleString(
    "en-IN"
  )}`;
}

/*
=========================================
Current Month
=========================================
*/

export function getCurrentMonth() {
  return MONTHS[new Date().getMonth()];
}

/*
=========================================
Current Year
=========================================
*/

export function getCurrentYear() {
  return new Date().getFullYear();
}

/*
=========================================
Due Amount
=========================================
*/

export function calculateDueAmount(
  totalAmount,
  paidAmount
) {
  const total = Number(totalAmount || 0);

  const paid = Number(paidAmount || 0);

  return Math.max(total - paid, 0);
}

/*
=========================================
Status
=========================================
*/

export function calculateFeeStatus(
  totalAmount,
  paidAmount
) {
  const total = Number(totalAmount || 0);

  const paid = Number(paidAmount || 0);

  if (paid <= 0) {
    return "Pending";
  }

  if (paid >= total) {
    return "Paid";
  }

  return "Partial";
}

/*
=========================================
Status Badge
=========================================
*/

export function getStatusColor(status) {
  return (
    PAYMENT_STATUS_COLORS[status] ||
    "bg-slate-100 text-slate-700"
  );
}

/*
=========================================
Receipt Number
=========================================
*/

export function generateReceiptNumber() {
  const date = new Date();

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  const random = Math.floor(
    1000 + Math.random() * 9000
  );

  return `MN-${year}${month}${day}-${random}`;
}

/*
=========================================
Sort Fees
=========================================
*/

export function sortFees(fees = []) {
  return [...fees].sort((a, b) => {
    if (a.year !== b.year) {
      return b.year - a.year;
    }

    return (
      MONTHS.indexOf(b.month) -
      MONTHS.indexOf(a.month)
    );
  });
}

/*
=========================================
Payment ledger entries

New payments are stored as entries on
each monthly fee record. Older records
only have paidAmount/paymentDate, so
they are surfaced as one legacy entry.
=========================================
*/

export function getPaymentEntries(fees = []) {
  const entries = [];

  for (const fee of fees) {
    if (Array.isArray(fee.payments) && fee.payments.length) {
      for (const payment of fee.payments) {
        entries.push({
          ...payment,
          feeId: fee.id,
          studentId: fee.studentId,
          studentName: fee.studentName,
          class: fee.class,
          month: fee.month,
          year: fee.year,
          date: payment.date ? new Date(payment.date) : null,
        });
      }
    } else if (Number(fee.paidAmount) > 0) {
      const date = fee.paymentDate?.toDate
        ? fee.paymentDate.toDate()
        : fee.paymentDate
          ? new Date(fee.paymentDate)
          : null;
      entries.push({
        amount: Number(fee.paidAmount),
        mode: fee.paymentMode || "--",
        receiptNo: fee.receiptNo || "",
        remarks: fee.remarks || "",
        feeId: fee.id,
        studentId: fee.studentId,
        studentName: fee.studentName,
        class: fee.class,
        month: fee.month,
        year: fee.year,
        date,
      });
    }
  }

  return entries.sort(
    (a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0)
  );
}

/* A fee is overdue after the 10th of its month. */
export function isFeeOverdue(fee, now = new Date()) {
  if (Number(fee.dueAmount) <= 0) return false;
  const monthIndex = MONTHS.indexOf(fee.month);
  if (monthIndex === -1) return false;
  const dueDate = new Date(Number(fee.year), monthIndex, 10);
  return now > dueDate;
}

const MONTH_ORDER = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11,
  december: 12,
};

export function sortMonthLabels(labels) {
  const value = (label) => {
    const [month, year] = String(label).split(" ");
    return Number(year || 0) * 12 +
      (MONTH_ORDER[String(month).toLowerCase()] || Number(month) || 0);
  };
  return [...new Set(labels)].sort((a, b) => value(a) - value(b));
}
