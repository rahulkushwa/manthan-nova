import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "../firebase/firestore";

const feesRef = collection(db, "fees");

const feeStructuresRef = collection(
  db,
  "feeStructures"
);

/*
=========================================
Constants
=========================================
*/

const MONTHS_LIST = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/*
=========================================
Helpers
=========================================
*/

function getStatus(totalAmount, paidAmount) {
  if (paidAmount <= 0) {
    return "Pending";
  }

  if (paidAmount >= totalAmount) {
    return "Paid";
  }

  return "Partial";
}

function getMonthIndex(month) {
  return MONTHS_LIST.indexOf(month);
}

function isValidMonth(month) {
  return getMonthIndex(month) !== -1;
}

function compareMonthYear(
  monthA,
  yearA,
  monthB,
  yearB
) {
  const dateA = new Date(
    Number(yearA),
    getMonthIndex(monthA),
    1
  );

  const dateB = new Date(
    Number(yearB),
    getMonthIndex(monthB),
    1
  );

  return dateA - dateB;
}

function generateReceiptNo() {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const suffix = Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase();
  return `MN-${stamp}-${suffix}`;
}

/*
=========================================
FEE STRUCTURE
=========================================

One active fee structure represents
the recurring monthly fee of a student.

Example:

Student: Rahul
Monthly Fee: ₹1500
Start: September 2026
Active: true
=========================================
*/


/*
=========================================
Create Fee Structure
=========================================
*/

export async function createFeeStructure(data) {
  if (!data.studentId) {
    throw new Error(
      "Student ID is required."
    );
  }

  const monthlyFee = Number(
    data.monthlyFee
  );

  if (!monthlyFee || monthlyFee <= 0) {
    throw new Error(
      "Monthly fee must be greater than zero."
    );
  }

  if (!isValidMonth(data.startMonth)) {
    throw new Error(
      "Invalid starting month."
    );
  }

  const startYear = Number(
    data.startYear
  );

  if (!startYear) {
    throw new Error(
      "Starting year is required."
    );
  }

  /*
  Check whether the student already
  has an active fee structure.
  */

  const existingQuery = query(
    feeStructuresRef,
    where(
      "studentId",
      "==",
      data.studentId
    ),
    where(
      "active",
      "==",
      true
    )
  );

  const existingSnapshot =
    await getDocs(existingQuery);

  if (!existingSnapshot.empty) {
    throw new Error(
      "This student already has an active fee structure."
    );
  }

  const structure = {
    studentId: data.studentId,

    studentName:
      data.studentName || "",

    class:
      data.class || "",

    board:
      data.board || "",

    monthlyFee,

    startMonth:
      data.startMonth,

    startYear,

    active: true,

    createdAt:
      serverTimestamp(),

    updatedAt:
      serverTimestamp(),
  };

  const docRef =
    await addDoc(
      feeStructuresRef,
      structure
    );

  /*
  Immediately create the starting
  month's fee record.
  */

  await ensureMonthlyFee({
    structureId: docRef.id,

    studentId:
      data.studentId,

    studentName:
      data.studentName,

    class:
      data.class,

    board:
      data.board,

    month:
      data.startMonth,

    year:
      startYear,

    monthlyFee,
  });

  return docRef.id;
}


/*
=========================================
Get Fee Structure By ID
=========================================

Used when we already know the
feeStructures document ID.
=========================================
*/

export async function getFeeStructure(id) {
  if (!id) {
    throw new Error(
      "Fee structure ID is required."
    );
  }

  const structureRef = doc(
    db,
    "feeStructures",
    id
  );

  const snapshot =
    await getDoc(structureRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
}


/*
=========================================
Get Active Fee Structure By Student ID
=========================================

Used when we know the student's ID
but don't know the fee structure ID.
=========================================
*/

export async function getFeeStructureByStudentId(
  studentId
) {
  if (!studentId) {
    return null;
  }

  const q = query(
    feeStructuresRef,
    where(
      "studentId",
      "==",
      studentId
    ),
    where(
      "active",
      "==",
      true
    )
  );

  const snapshot =
    await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const structure =
    snapshot.docs[0];

  return {
    id: structure.id,
    ...structure.data(),
  };
}


/*
=========================================
Get All Fee Structures
=========================================
*/

export async function getFeeStructures() {
  const snapshot =
    await getDocs(
      feeStructuresRef
    );

  return snapshot.docs.map(
    (item) => ({
      id: item.id,
      ...item.data(),
    })
  );
}


/*
=========================================
Update Fee Structure
=========================================

Updates the recurring fee structure.

Previous monthly fee records are NOT
modified.
=========================================
*/

export async function updateFeeStructure(
  id,
  data
) {
  if (!id) {
    throw new Error(
      "Fee structure ID is required."
    );
  }

  const monthlyFee = Number(
    data.monthlyFee
  );

  if (!monthlyFee || monthlyFee <= 0) {
    throw new Error(
      "Monthly fee must be greater than zero."
    );
  }

  if (!isValidMonth(data.startMonth)) {
    throw new Error(
      "Invalid starting month."
    );
  }

  const startYear = Number(
    data.startYear
  );

  if (!startYear) {
    throw new Error(
      "Starting year is required."
    );
  }

  await updateDoc(
    doc(
      db,
      "feeStructures",
      id
    ),
    {
      monthlyFee,

      startMonth:
        data.startMonth,

      startYear,

      active:
        data.active !== false,

      updatedAt:
        serverTimestamp(),
    }
  );
}


/*
=========================================
Deactivate Fee Structure
=========================================
*/

export async function deactivateFeeStructure(
  id
) {
  if (!id) {
    throw new Error(
      "Fee structure ID is required."
    );
  }

  await updateDoc(
    doc(
      db,
      "feeStructures",
      id
    ),
    {
      active: false,

      updatedAt:
        serverTimestamp(),
    }
  );
}


/*
=========================================
Ensure Monthly Fee
=========================================

Creates a monthly fee record only if
that month does not already exist.
=========================================
*/

export async function ensureMonthlyFee(
  data
) {
  const {
    structureId,
    studentId,
    studentName,
    class: studentClass,
    board,
    month,
    year,
    monthlyFee,
  } = data;

  if (!studentId) {
    throw new Error(
      "Student ID is required."
    );
  }

  if (!isValidMonth(month)) {
    throw new Error(
      "Invalid month."
    );
  }

  /*
  Get all fees for this student.

  We check the month locally to avoid
  requiring another composite index.
  */

  const q = query(
    feesRef,
    where(
      "studentId",
      "==",
      studentId
    )
  );

  const snapshot =
    await getDocs(q);

  const existing =
    snapshot.docs.find(
      (item) => {
        const fee =
          item.data();

        return (
          fee.month === month &&
          Number(fee.year) ===
            Number(year)
        );
      }
    );

  /*
  Already exists.
  */

  if (existing) {
    return {
      id: existing.id,
      ...existing.data(),
    };
  }

  /*
  Create new monthly fee.
  */

  const totalAmount =
    Number(monthlyFee);

  if (
    !totalAmount ||
    totalAmount <= 0
  ) {
    throw new Error(
      "Monthly fee must be greater than zero."
    );
  }

  const feeData = {
    studentId,

    studentName:
      studentName || "",

    class:
      studentClass || "",

    board:
      board || "",

    month,

    year:
      Number(year),

    totalAmount,

    paidAmount: 0,

    dueAmount:
      totalAmount,

    status:
      "Pending",

    paymentMode:
      "",

    paymentDate:
      null,

    receiptNo:
      "",

    remarks:
      "",

    /*
    Connect monthly record with
    recurring fee structure.
    */

    structureId:
      structureId || "",

    createdAt:
      serverTimestamp(),

    updatedAt:
      serverTimestamp(),
  };

  const docRef =
    await addDoc(
      feesRef,
      feeData
    );

  return {
    id: docRef.id,
    ...feeData,
  };
}


/*
=========================================
Ensure Fees Through A Month
=========================================

Creates all missing monthly records
from start month through target month.
=========================================
*/

export async function ensureFeesThroughMonth(
  data
) {
  const {
    structureId,
    studentId,
    studentName,
    class: studentClass,
    board,
    startMonth,
    startYear,
    targetMonth,
    targetYear,
    monthlyFee,
  } = data;

  if (
    !isValidMonth(startMonth) ||
    !isValidMonth(targetMonth)
  ) {
    throw new Error(
      "Invalid month."
    );
  }

  const startDate =
    new Date(
      Number(startYear),
      getMonthIndex(startMonth),
      1
    );

  const targetDate =
    new Date(
      Number(targetYear),
      getMonthIndex(targetMonth),
      1
    );

  if (targetDate < startDate) {
    return [];
  }

  const createdFees = [];

  let currentYear =
    Number(startYear);

  let currentMonthIndex =
    getMonthIndex(startMonth);

  while (
    new Date(
      currentYear,
      currentMonthIndex,
      1
    ) <= targetDate
  ) {
    const month =
      MONTHS_LIST[
        currentMonthIndex
      ];

    const fee =
      await ensureMonthlyFee({
        structureId,

        studentId,

        studentName,

        class:
          studentClass,

        board,

        month,

        year:
          currentYear,

        monthlyFee,
      });

    createdFees.push(fee);

    currentMonthIndex++;

    if (
      currentMonthIndex >=
      MONTHS_LIST.length
    ) {
      currentMonthIndex = 0;
      currentYear++;
    }
  }

  return createdFees;
}


/*
=========================================
Ensure Current Month Fee
=========================================

Uses STUDENT ID to find the active
fee structure.
=========================================
*/

export async function ensureStudentCurrentFee(
  studentId
) {
  const structure =
    await getFeeStructureByStudentId(
      studentId
    );

  if (!structure) {
    return null;
  }

  const now =
    new Date();

  const currentMonth =
    MONTHS_LIST[
      now.getMonth()
    ];

  const currentYear =
    now.getFullYear();

  const startDate =
    new Date(
      Number(
        structure.startYear
      ),
      getMonthIndex(
        structure.startMonth
      ),
      1
    );

  const currentDate =
    new Date(
      currentYear,
      now.getMonth(),
      1
    );

  /*
  Student hasn't started fees yet.
  */

  if (
    currentDate <
    startDate
  ) {
    return null;
  }

  return ensureMonthlyFee({
    structureId:
      structure.id,

    studentId:
      structure.studentId,

    studentName:
      structure.studentName,

    class:
      structure.class,

    board:
      structure.board,

    month:
      currentMonth,

    year:
      currentYear,

    monthlyFee:
      structure.monthlyFee,
  });
}


/*
=========================================
Legacy Create Fee
=========================================

Kept for compatibility.
=========================================
*/

export async function createFee(data) {
  const totalAmount =
    Number(data.totalAmount);

  const paidAmount =
    Number(
      data.paidAmount || 0
    );

  const dueAmount =
    totalAmount -
    paidAmount;

  await addDoc(
    feesRef,
    {
      studentId:
        data.studentId,

      studentName:
        data.studentName,

      class:
        data.class,

      board:
        data.board || "",

      month:
        data.month,

      year:
        Number(data.year),

      totalAmount,

      paidAmount,

      dueAmount,

      status:
        getStatus(
          totalAmount,
          paidAmount
        ),

      paymentMode:
        paidAmount > 0
          ? data.paymentMode
          : "",

      paymentDate:
        paidAmount > 0
          ? serverTimestamp()
          : null,

      receiptNo:
        data.receiptNo || "",

      remarks:
        data.remarks || "",

      createdAt:
        serverTimestamp(),

      updatedAt:
        serverTimestamp(),
    }
  );
}


/*
=========================================
Get All Fees
=========================================
*/

export async function getFees() {
  const q = query(
    feesRef,
    orderBy(
      "year",
      "desc"
    ),
    orderBy(
      "createdAt",
      "desc"
    )
  );

  const snapshot =
    await getDocs(q);

  return snapshot.docs.map(
    (item) => ({
      id: item.id,
      ...item.data(),
    })
  );
}


/*
=========================================
Get Single Monthly Fee
=========================================
*/

export async function getFee(id) {
  const snapshot =
    await getDoc(
      doc(
        db,
        "fees",
        id
      )
    );

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
}


/*
=========================================
Update Monthly Fee
=========================================
*/

export async function updateFee(
  id,
  data
) {
  const totalAmount =
    Number(data.totalAmount);

  const paidAmount =
    Number(
      data.paidAmount || 0
    );

  const dueAmount =
    totalAmount -
    paidAmount;

  await updateDoc(
    doc(
      db,
      "fees",
      id
    ),
    {
      studentId:
        data.studentId,

      studentName:
        data.studentName,

      class:
        data.class,

      board:
        data.board || "",

      month:
        data.month,

      year:
        Number(data.year),

      totalAmount,

      paidAmount,

      dueAmount,

      status:
        getStatus(
          totalAmount,
          paidAmount
        ),

      paymentMode:
        paidAmount > 0
          ? data.paymentMode
          : "",

      paymentDate:
        paidAmount > 0
          ? serverTimestamp()
          : null,

      receiptNo:
        data.receiptNo || "",

      remarks:
        data.remarks || "",

      updatedAt:
        serverTimestamp(),
    }
  );
}


/*
=========================================
Delete Monthly Fee
=========================================
*/

export async function deleteFee(id) {
  await deleteDoc(
    doc(
      db,
      "fees",
      id
    )
  );
}


/*
=========================================
Get Student Outstanding Fees
=========================================

Uses STUDENT ID to find the active
fee structure.
=========================================
*/

export async function getStudentOutstandingFees(
  studentId
) {
  const structure =
    await getFeeStructureByStudentId(
      studentId
    );

  if (!structure) {
    return [];
  }

  /*
  Make sure current month exists.
  */

  await ensureStudentCurrentFee(
    studentId
  );

  const q = query(
    feesRef,
    where(
      "studentId",
      "==",
      studentId
    )
  );

  const snapshot =
    await getDocs(q);

  return snapshot.docs
    .map(
      (item) => ({
        id: item.id,
        ...item.data(),
      })
    )
    .filter(
      (fee) =>
        Number(
          fee.dueAmount
        ) > 0
    )
    .sort(
      (a, b) =>
        compareMonthYear(
          a.month,
          a.year,
          b.month,
          b.year
        )
    );
}


/*
=========================================
Record Payment
=========================================

Payment is distributed from the
oldest outstanding month first.
=========================================
*/

export async function recordPayment(
  id,
  payment
) {
  const selectedFee =
    await getFee(id);

  if (!selectedFee) {
    throw new Error(
      "Fee record not found."
    );
  }

  const paymentAmount =
    Number(
      payment.amount
    );

  if (
    !paymentAmount ||
    paymentAmount <= 0
  ) {
    throw new Error(
      "Payment amount must be greater than zero."
    );
  }

  /*
  Get active fee structure
  using STUDENT ID.
  */

  const structure =
    await getFeeStructureByStudentId(
      selectedFee.studentId
    );

  /*
  =========================================
  LEGACY FALLBACK
  =========================================
  */

  if (!structure) {
    const totalAmount =
      Number(
        selectedFee.totalAmount
      );

    const currentPaid =
      Number(
        selectedFee.paidAmount
      );

    const paidAmount =
      currentPaid +
      paymentAmount;

    if (
      paidAmount >
      totalAmount
    ) {
      throw new Error(
        "Payment exceeds total fee."
      );
    }

    const dueAmount =
      Math.max(
        totalAmount -
          paidAmount,
        0
      );

    const receiptNo = generateReceiptNo();

    await updateDoc(
      doc(
        db,
        "fees",
        id
      ),
      {
        paidAmount,

        dueAmount,

        receiptNo,

        payments: arrayUnion({
          amount: paymentAmount,
          mode: payment.paymentMode || "Cash",
          receiptNo,
          date: new Date().toISOString(),
          remarks: payment.remarks || "",
        }),

        status:
          getStatus(
            totalAmount,
            paidAmount
          ),

        paymentMode:
          payment.paymentMode,

        paymentDate:
          serverTimestamp(),

        remarks:
          payment.remarks?.trim()
            ? payment.remarks
            : selectedFee.remarks,

        updatedAt:
          serverTimestamp(),
      }
    );

    return {
      receiptNo,

      paymentAmount,

      allocatedAmount:
        paymentAmount,

      remainingAmount:
        0,

      allocations: [
        {
          feeId:
            id,

          month:
            selectedFee.month,

          year:
            selectedFee.year,

          amount:
            paymentAmount,
        },
      ],
    };
  }


  /*
  =========================================
  GET EXISTING FEES
  =========================================
  */

  await ensureStudentCurrentFee(
    selectedFee.studentId
  );

  let fees =
    await getStudentOutstandingFees(
      selectedFee.studentId
    );


  /*
  =========================================
  CURRENT OUTSTANDING AMOUNT
  =========================================
  */

  let outstandingAmount =
    fees.reduce(
      (sum, fee) =>
        sum +
        Number(
          fee.dueAmount
        ),
      0
    );


  /*
  =========================================
  FIND LATEST EXISTING FEE
  =========================================
  */

  let latestFee =
    fees.length > 0
      ? fees[
          fees.length - 1
        ]
      : selectedFee;


  /*
  =========================================
  CREATE FUTURE MONTHS WHEN REQUIRED
  =========================================
  */

  while (
    outstandingAmount <
    paymentAmount
  ) {
    let monthIndex =
      getMonthIndex(
        latestFee.month
      );

    let year =
      Number(
        latestFee.year
      );

    monthIndex++;

    if (
      monthIndex >=
      MONTHS_LIST.length
    ) {
      monthIndex = 0;
      year++;
    }

    const nextMonth =
      MONTHS_LIST[
        monthIndex
      ];

    const newFee =
      await ensureMonthlyFee({
        structureId:
          structure.id,

        studentId:
          structure.studentId,

        studentName:
          structure.studentName,

        class:
          structure.class,

        board:
          structure.board,

        month:
          nextMonth,

        year,

        monthlyFee:
          structure.monthlyFee,
      });

    const alreadyIncluded =
      fees.some(
        (fee) =>
          fee.id ===
          newFee.id
      );

    if (!alreadyIncluded) {
      fees.push(newFee);

      if (
        Number(
          newFee.dueAmount
        ) > 0
      ) {
        outstandingAmount +=
          Number(
            newFee.dueAmount
          );
      }
    }

    latestFee =
      newFee;

    if (
      fees.length >
      120
    ) {
      throw new Error(
        "Unable to prepare future fee records."
      );
    }
  }


  /*
  =========================================
  SORT OLDEST FIRST
  =========================================
  */

  fees.sort(
    (a, b) =>
      compareMonthYear(
        a.month,
        a.year,
        b.month,
        b.year
      )
  );


  /*
  =========================================
  DISTRIBUTE PAYMENT
  =========================================
  */

  const receiptNo = generateReceiptNo();

  let remainingPayment =
    paymentAmount;

  const allocations = [];


  for (
    const fee of fees
  ) {
    if (
      remainingPayment <=
      0
    ) {
      break;
    }

    const currentDue =
      Number(
        fee.dueAmount
      );

    if (
      currentDue <=
      0
    ) {
      continue;
    }

    const amountForFee =
      Math.min(
        remainingPayment,
        currentDue
      );

    const currentPaid =
      Number(
        fee.paidAmount
      );

    const totalAmount =
      Number(
        fee.totalAmount
      );

    const newPaidAmount =
      currentPaid +
      amountForFee;

    const newDueAmount =
      Math.max(
        totalAmount -
          newPaidAmount,
        0
      );

    await updateDoc(
      doc(
        db,
        "fees",
        fee.id
      ),
      {
        paidAmount:
          newPaidAmount,

        dueAmount:
          newDueAmount,

        status:
          getStatus(
            totalAmount,
            newPaidAmount
          ),

        paymentMode:
          payment.paymentMode,

        paymentDate:
          serverTimestamp(),

        receiptNo,

        payments: arrayUnion({
          amount: amountForFee,
          mode: payment.paymentMode || "Cash",
          receiptNo,
          date: new Date().toISOString(),
          remarks: payment.remarks || "",
        }),

        remarks:
          payment.remarks?.trim()
            ? payment.remarks
            : fee.remarks,

        updatedAt:
          serverTimestamp(),
      }
    );

    allocations.push({
      feeId:
        fee.id,

      month:
        fee.month,

      year:
        fee.year,

      amount:
        amountForFee,
    });

    remainingPayment -=
      amountForFee;
  }


  /*
  =========================================
  FINAL VALIDATION
  =========================================
  */

  if (
    remainingPayment >
    0
  ) {
    throw new Error(
      "Unable to allocate the complete payment."
    );
  }

  return {
    receiptNo,
    paymentAmount,

    allocatedAmount:
      paymentAmount -
      remainingPayment,

    remainingAmount:
      remainingPayment,

    allocations,
  };
}


/*
=========================================
Student Fees
=========================================
*/


const MONTH_INDEX = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11,
  december: 12,
};

// Fee months may be stored as names ("January") or numbers.
function feeMonthValue(fee) {
  const month =
    typeof fee.month === "number"
      ? fee.month
      : MONTH_INDEX[String(fee.month).toLowerCase()] || 0;
  return Number(fee.year || 0) * 12 + month;
}

export async function getStudentFees(
  studentId
) {
  const q = query(
    feesRef,
    where(
      "studentId",
      "==",
      studentId
    )
  );

  const snapshot =
    await getDocs(q);

  return snapshot.docs
    .map((item) => ({
      id: item.id,
      ...item.data(),
    }))
    .sort((a, b) => feeMonthValue(b) - feeMonthValue(a));
}


/*
=========================================
Pending Fees
=========================================
*/

export async function getPendingFees() {
  const q = query(
    feesRef,
    where(
      "status",
      "in",
      [
        "Pending",
        "Partial",
      ]
    )
  );

  const snapshot =
    await getDocs(q);

  return snapshot.docs.map(
    (item) => ({
      id: item.id,
      ...item.data(),
    })
  );
}


/*
=========================================
Paid Fees
=========================================
*/

export async function getPaidFees() {
  const q = query(
    feesRef,
    where(
      "status",
      "==",
      "Paid"
    )
  );

  const snapshot =
    await getDocs(q);

  return snapshot.docs.map(
    (item) => ({
      id: item.id,
      ...item.data(),
    })
  );
}


/*
=========================================
Fees By Class
=========================================
*/

export async function getFeesByClass(
  studentClass
) {
  const q = query(
    feesRef,
    where(
      "class",
      "==",
      String(studentClass)
    )
  );

  const snapshot =
    await getDocs(q);

  return snapshot.docs.map(
    (item) => ({
      id: item.id,
      ...item.data(),
    })
  );
}

/*
=========================================
Ensure Fees For Every Active Student

Creates any missing monthly fee records
from each student's start month through
the current month, so dues are always
up to date without manual entry.
=========================================
*/

export async function ensureAllFeesThroughCurrentMonth() {
  const structures = await getFeeStructures();
  const now = new Date();
  const targetMonth = MONTHS_LIST[now.getMonth()];
  const targetYear = now.getFullYear();

  for (const structure of structures) {
    if (structure.active === false) continue;

    await ensureFeesThroughMonth({
      structureId: structure.id,
      studentId: structure.studentId,
      studentName: structure.studentName,
      class: structure.class,
      board: structure.board,
      startMonth: structure.startMonth,
      startYear: structure.startYear,
      targetMonth,
      targetYear,
      monthlyFee: structure.monthlyFee,
    });
  }
}
