import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import GlassPanel from "../../ui/GlassPanel";
import GlassInput from "../../ui/GlassInput";
import Button from "../../ui/Button";

import {
  MONTHS,
  YEARS,
  PAYMENT_MODES,
  DEFAULT_FEE,
} from "../../../data/feeConstants";

import {
  calculateDueAmount,
  calculateFeeStatus,
  generateReceiptNumber,
  formatCurrency,
} from "../../../utils/feeUtils";

import {
  createFee,
  updateFee,
  createFeeStructure,
} from "../../../services/feeService";

export default function FeeForm({
  student,
  initialData = null,
  isEdit = false,
}) {
  const [loading, setLoading] = useState(false);

  /*
  =========================================
  EDIT MODE
  =========================================

  Keep the existing fee-editing structure.
  =========================================
  */

  const [form, setForm] = useState(
    DEFAULT_FEE
  );

  /*
  =========================================
  NEW FEE STRUCTURE MODE
  =========================================
  */

  const [monthlyFee, setMonthlyFee] =
    useState("");

  const [startMonth, setStartMonth] =
    useState("");

  const [startYear, setStartYear] =
    useState("");

  /*
  =========================================
  Initialize Form
  =========================================
  */

  useEffect(() => {
    /*
    EDIT MODE
    */

    if (isEdit && initialData) {
      setForm({
        month: initialData.month,
        year: initialData.year,
        totalAmount:
          initialData.totalAmount,
        paidAmount:
          initialData.paidAmount,
        paymentMode:
          initialData.paymentMode,
        remarks:
          initialData.remarks || "",
        receiptNo:
          initialData.receiptNo || "",
      });

      return;
    }

    /*
    NEW FEE STRUCTURE

    Default to the current month/year.
    */

    const now = new Date();

    const currentMonth =
      MONTHS[now.getMonth()];

    const currentYear =
      now.getFullYear();

    setStartMonth(
      currentMonth
    );

    /*
    Only use current year if it
    exists in YEARS.
    Otherwise use first available year.
    */

    if (
      YEARS.includes(currentYear)
    ) {
      setStartYear(currentYear);
    } else {
      setStartYear(
        YEARS[0]
      );
    }

    setMonthlyFee("");
  }, [
    initialData,
    isEdit,
  ]);

  /*
  =========================================
  Existing Edit Calculations
  =========================================
  */

  const dueAmount =
    calculateDueAmount(
      form.totalAmount,
      form.paidAmount
    );

  const status =
    calculateFeeStatus(
      form.totalAmount,
      form.paidAmount
    );

  /*
  =========================================
  Existing Edit Handler
  =========================================
  */

  function handleChange(e) {
    const {
      name,
      value,
    } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  /*
  =========================================
  CREATE FEE STRUCTURE
  =========================================
  */

  async function handleCreateStructure() {
    if (!student) {
      toast.error("Select a student.");
      return;
    }

    if (
      !monthlyFee ||
      Number(monthlyFee) <= 0
    ) {
      toast.error(
        "Enter a valid monthly fee."
      );
      return;
    }

    if (!startMonth) {
      toast.error(
        "Select starting month."
      );
      return;
    }

    if (!startYear) {
      toast.error(
        "Select starting year."
      );
      return;
    }

    try {
      setLoading(true);

      await createFeeStructure({
        studentId:
          student.uid,

        studentName:
          student.name,

        class:
          student.class,

        board:
          student.board || "",

        monthlyFee:
          Number(monthlyFee),

        startMonth,

        startYear:
          Number(startYear),
      });

      toast.error(
        `Monthly fee structure created successfully for ${student.name}.`
      );

      /*
      Reset monthly fee amount.
      Keep month/year ready for another
      student if necessary.
      */

      setMonthlyFee("");

    } catch (err) {
      console.error(
        "Fee Structure Error:",
        err
      );

      toast.error(
        err.message ||
          "Unable to create fee structure."
      );
    } finally {
      setLoading(false);
    }
  }

  /*
  =========================================
  EXISTING EDIT / LEGACY SUBMIT
  =========================================
  */

  async function handleEditSubmit(e) {
    e.preventDefault();

    if (!student) {
      toast.error("Select a student.");
      return;
    }

    if (!form.totalAmount) {
      toast.error(
        "Enter total fee amount."
      );
      return;
    }

    if (
      Number(form.paidAmount) >
      Number(form.totalAmount)
    ) {
      toast.error(
        "Paid amount cannot exceed total amount."
      );

      return;
    }

    try {
      setLoading(true);

      const payload = {
        studentId:
          student.uid,

        studentName:
          student.name,

        class:
          student.class,

        board:
          student.board || "",

        month:
          form.month,

        year:
          form.year,

        totalAmount:
          form.totalAmount,

        paidAmount:
          form.paidAmount || 0,

        paymentMode:
          form.paymentMode,

        receiptNo:
          form.receiptNo,

        remarks:
          form.remarks,
      };

      await updateFee(
        initialData.id,
        payload
      );

      toast.success("Fee updated successfully.");

    } catch (err) {
      console.error(err);

      toast.error(
        "Unable to update fee."
      );

    } finally {
      setLoading(false);
    }
  }

  /*
  =========================================
  EDIT MODE UI
  =========================================
  */

  if (isEdit) {
    return (
      <GlassPanel>
        <form
          onSubmit={
            handleEditSubmit
          }
          className="space-y-8"
        >
          <div>
            <h2 className="text-3xl font-bold">
              Edit Fee
            </h2>

            <p className="mt-2 text-slate-500">
              Update this monthly fee record.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">

            {/* Month */}

            <div>
              <label className="mb-2 block font-medium">
                Month
              </label>

              <select
                name="month"
                value={form.month}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
              >
                {MONTHS.map(
                  (month) => (
                    <option
                      key={month}
                      value={month}
                    >
                      {month}
                    </option>
                  )
                )}
              </select>
            </div>

            {/* Year */}

            <div>
              <label className="mb-2 block font-medium">
                Year
              </label>

              <select
                name="year"
                value={form.year}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
              >
                {YEARS.map(
                  (year) => (
                    <option
                      key={year}
                      value={year}
                    >
                      {year}
                    </option>
                  )
                )}
              </select>
            </div>

            {/* Total */}

            <div>
              <label className="mb-2 block font-medium">
                Total Fee
              </label>

              <GlassInput
                type="number"
                name="totalAmount"
                value={
                  form.totalAmount
                }
                onChange={
                  handleChange
                }
                placeholder="0"
              />
            </div>

            {/* Paid */}

            <div>
              <label className="mb-2 block font-medium">
                Amount Paid
              </label>

              <GlassInput
                type="number"
                name="paidAmount"
                value={
                  form.paidAmount
                }
                onChange={
                  handleChange
                }
                placeholder="0"
              />
            </div>

            {/* Due */}

            <div>
              <label className="mb-2 block font-medium">
                Due Amount
              </label>

              <GlassInput
                value={formatCurrency(
                  dueAmount
                )}
                readOnly
              />
            </div>

            {/* Status */}

            <div>
              <label className="mb-2 block font-medium">
                Status
              </label>

              <GlassInput
                value={status}
                readOnly
              />
            </div>

            {/* Payment Mode */}

            <div>
              <label className="mb-2 block font-medium">
                Payment Mode
              </label>

              <select
                name="paymentMode"
                value={
                  form.paymentMode
                }
                onChange={
                  handleChange
                }
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
              >
                {PAYMENT_MODES.map(
                  (mode) => (
                    <option
                      key={mode}
                      value={mode}
                    >
                      {mode}
                    </option>
                  )
                )}
              </select>
            </div>

            {/* Receipt */}

            <div>
              <label className="mb-2 block font-medium">
                Receipt No.
              </label>

              <GlassInput
                name="receiptNo"
                value={
                  form.receiptNo
                }
                onChange={
                  handleChange
                }
              />
            </div>
          </div>

          {/* Remarks */}

          <div>
            <label className="mb-2 block font-medium">
              Remarks
            </label>

            <textarea
              rows={5}
              name="remarks"
              value={
                form.remarks
              }
              onChange={
                handleChange
              }
              placeholder="Optional remarks..."
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-600"
            />
          </div>

          {/* Summary */}

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h3 className="text-xl font-bold">
              Payment Summary
            </h3>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-sm text-slate-500">
                  Total Fee
                </p>

                <h4 className="mt-2 text-2xl font-black">
                  {formatCurrency(
                    form.totalAmount
                  )}
                </h4>
              </div>

              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-sm text-slate-500">
                  Paid
                </p>

                <h4 className="mt-2 text-2xl font-black text-green-600">
                  {formatCurrency(
                    form.paidAmount
                  )}
                </h4>
              </div>

              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-sm text-slate-500">
                  Due
                </p>

                <h4 className="mt-2 text-2xl font-black text-red-600">
                  {formatCurrency(
                    dueAmount
                  )}
                </h4>
              </div>

            </div>
          </div>

          {/* Submit */}

          <div className="flex flex-col gap-5 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <p className="text-sm text-slate-500">
                Fee Status
              </p>

              <h3
                className={`mt-2 text-2xl font-black ${
                  status === "Paid"
                    ? "text-green-600"
                    : status ===
                      "Partial"
                    ? "text-orange-500"
                    : "text-red-500"
                }`}
              >
                {status}
              </h3>
            </div>

            <Button
              type="submit"
              loading={loading}
              className="w-full sm:w-auto"
            >
              Update Fee
            </Button>

          </div>
        </form>
      </GlassPanel>
    );
  }

  /*
  =========================================
  NEW FEE STRUCTURE UI
  =========================================
  */

  return (
    <GlassPanel>
      <div className="space-y-8">

        {/* Header */}

        <div>
          <h2 className="text-3xl font-bold">
            Monthly Fee Structure
          </h2>

          <p className="mt-2 text-slate-500">
            Set the student's monthly fee once.
            Monthly dues will be managed automatically.
          </p>
        </div>

        {/* Student */}

        <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6">

          <p className="text-sm text-blue-600">
            Student
          </p>

          <h3 className="mt-2 text-2xl font-black text-slate-900">
            {student?.name || "-"}
          </h3>

          <p className="mt-1 text-slate-500">
            Class {student?.class || "-"}
            {student?.board
              ? ` • ${student.board}`
              : ""}
          </p>

        </div>

        {/* Fee Settings */}

        <div className="grid gap-6 md:grid-cols-2">

          {/* Monthly Fee */}

          <div>
            <label className="mb-2 block font-medium">
              Monthly Fee
            </label>

            <GlassInput
              type="number"
              value={monthlyFee}
              onChange={(e) =>
                setMonthlyFee(
                  e.target.value
                )
              }
              placeholder="Enter monthly fee"
              min="1"
            />

            <p className="mt-2 text-sm text-slate-500">
              Example: ₹1500
            </p>
          </div>

          {/* Starting Month */}

          <div>
            <label className="mb-2 block font-medium">
              Starting Month
            </label>

            <select
              value={startMonth}
              onChange={(e) =>
                setStartMonth(
                  e.target.value
                )
              }
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-600"
            >
              {MONTHS.map(
                (month) => (
                  <option
                    key={month}
                    value={month}
                  >
                    {month}
                  </option>
                )
              )}
            </select>
          </div>

          {/* Starting Year */}

          <div>
            <label className="mb-2 block font-medium">
              Starting Year
            </label>

            <select
              value={startYear}
              onChange={(e) =>
                setStartYear(
                  Number(
                    e.target.value
                  )
                )
              }
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-600"
            >
              {YEARS.map(
                (year) => (
                  <option
                    key={year}
                    value={year}
                  >
                    {year}
                  </option>
                )
              )}
            </select>
          </div>

        </div>

        {/* Preview */}

        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">

          <h3 className="text-xl font-bold">
            Fee Structure Preview
          </h3>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">

            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Monthly Fee
              </p>

              <h4 className="mt-2 text-2xl font-black text-blue-600">
                {formatCurrency(
                  monthlyFee || 0
                )}
              </h4>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Starting Month
              </p>

              <h4 className="mt-2 text-2xl font-black">
                {startMonth ||
                  "-"}
              </h4>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Status
              </p>

              <h4 className="mt-2 text-2xl font-black text-emerald-600">
                Active
              </h4>
            </div>

          </div>

        </div>

        {/* Information */}

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">

          <p className="font-semibold text-amber-800">
            How this works
          </p>

          <ul className="mt-3 space-y-2 text-sm text-amber-700">
            <li>
              • You only set the monthly fee once.
            </li>

            <li>
              • The starting month's fee will be created automatically.
            </li>

            <li>
              • Future months will be generated when required.
            </li>

            <li>
              • Advance payments can later clear multiple months at once.
            </li>
          </ul>

        </div>

        {/* Save */}

        <div className="flex flex-col gap-5 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <p className="text-sm text-slate-500">
              Monthly Fee
            </p>

            <h3 className="mt-2 text-2xl font-black text-blue-600">
              {formatCurrency(
                monthlyFee || 0
              )}
              <span className="ml-1 text-sm font-medium text-slate-500">
                / month
              </span>
            </h3>
          </div>

          <Button
            type="button"
            loading={loading}
            onClick={
              handleCreateStructure
            }
            className="w-full sm:w-auto"
          >
            Save Fee Structure
          </Button>

        </div>

      </div>
    </GlassPanel>
  );
}