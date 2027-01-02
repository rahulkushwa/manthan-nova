import {
  Pencil,
  Trash2,
  Eye,
  CreditCard,
  Receipt,
} from "lucide-react";

import { Link } from "react-router-dom";

import GlassPanel from "../../ui/GlassPanel";

import {
  formatCurrency,
  getStatusColor,
} from "../../../utils/feeUtils";

export default function FeeTable({
  fees = [],
  loading = false,
  onDelete,
  isStructure = false,
}) {
  if (loading) {
    return (
      <GlassPanel>
        <div className="py-12 sm:py-20 text-center text-slate-500">
          Loading fee records...
        </div>
      </GlassPanel>
    );
  }

  if (!fees.length) {
    return (
      <GlassPanel>
        <div className="py-12 sm:py-20 text-center text-slate-500">
          {isStructure
            ? "No active monthly fee found for this class."
            : "No fee records found."}
        </div>
      </GlassPanel>
    );
  }

  /*
  =====================================================
  MONTHLY FEE STRUCTURE
  =====================================================
  */

  if (isStructure) {
    return (
      <GlassPanel className="overflow-hidden p-0">

        {/* ================= DESKTOP ================= */}

        <div className="hidden overflow-x-auto lg:block">

          <table className="min-w-full">

            <thead className="bg-slate-100">

              <tr>

                <th className="px-6 py-4 text-left">
                  Student
                </th>

                <th className="px-6 py-4 text-left">
                  Board
                </th>

                <th className="px-6 py-4 text-right">
                  Monthly Fee
                </th>

                <th className="px-6 py-4 text-left">
                  Starting From
                </th>

                <th className="px-6 py-4 text-center">
                  Status
                </th>

                <th className="px-6 py-4 text-center">
                  Actions
                </th>

              </tr>

            </thead>

            <tbody>

              {fees.map((fee) => (

                <tr
                  key={fee.id}
                  className="border-t border-slate-200 hover:bg-slate-50"
                >

                  {/* Student */}

                  <td className="px-6 py-5">

                    <h3 className="font-semibold">
                      {fee.studentName}
                    </h3>

                    <p className="text-sm text-slate-500">
                      Class {fee.class}
                    </p>

                  </td>


                  {/* Board */}

                  <td className="px-6 py-5">
                    {fee.board || "--"}
                  </td>


                  {/* Monthly Fee */}

                  <td className="px-6 py-5 text-right font-bold text-blue-600">
                    {formatCurrency(
                      fee.monthlyFee
                    )}
                  </td>


                  {/* Starting From */}

                  <td className="px-6 py-5">
                    {fee.startMonth}{" "}
                    {fee.startYear}
                  </td>


                  {/* Status */}

                  <td className="px-6 py-5 text-center">

                    <span className="rounded-full bg-emerald-100 px-4 py-1 text-sm font-semibold text-emerald-700">
                      Active
                    </span>

                  </td>


                  {/* Actions */}

                  <td className="px-6 py-5">

                    <div className="flex justify-center gap-2">

                      {/* Edit Monthly Fee */}

                      <Link
                        to={`/admin/fees/edit-structure/${fee.studentId}`}
                        className="rounded-xl bg-blue-600 p-2 text-white transition hover:bg-blue-700"
                        title="Edit monthly fee"
                      >
                        <Pencil size={18} />
                      </Link>


                      {/* Fee History */}

                      <Link
                        to="/admin/fees/history"
                        className="rounded-xl bg-slate-700 p-2 text-white transition hover:bg-slate-800"
                        title="View fee history"
                      >
                        <Eye size={18} />
                      </Link>


                      {/* Disable */}

                      <button
                        type="button"
                        onClick={() =>
                          onDelete(fee.id)
                        }
                        className="rounded-xl bg-red-600 p-2 text-white transition hover:bg-red-700"
                        title="Disable monthly fee"
                      >
                        <Trash2 size={18} />
                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>


        {/* ================= MOBILE ================= */}

        <div className="space-y-4 p-4 lg:hidden">

          {fees.map((fee) => (

            <div
              key={fee.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >

              {/* Header */}

              <div className="flex items-start justify-between gap-4">

                <div className="min-w-0">

                  <h3 className="truncate text-lg font-bold">
                    {fee.studentName}
                  </h3>

                  <p className="text-sm text-slate-500">
                    Class {fee.class}
                  </p>

                  <p className="text-sm text-slate-500">
                    {fee.board || "--"}
                  </p>

                </div>


                <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Active
                </span>

              </div>


              {/* Monthly Fee */}

              <div className="mt-5 rounded-2xl bg-blue-50 p-4 text-center">

                <p className="text-xs uppercase tracking-wide text-slate-500">
                  Monthly Fee
                </p>

                <p className="mt-1 text-2xl font-black text-blue-700">
                  {formatCurrency(
                    fee.monthlyFee
                  )}
                </p>

              </div>


              {/* Starting From */}

              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">

                <p className="text-xs uppercase tracking-wide text-slate-500">
                  Fee Started From
                </p>

                <p className="mt-1 font-semibold text-slate-800">
                  {fee.startMonth}{" "}
                  {fee.startYear}
                </p>

              </div>


              {/* Actions */}

              <div className="mt-5 grid grid-cols-2 gap-3">

                {/* Edit */}

                <Link
                  to={`/admin/fees/edit-structure/${fee.studentId}`}
                  className="flex h-12 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 font-medium text-blue-700 transition hover:bg-blue-100"
                >
                  <Pencil size={18} />
                  Edit
                </Link>


                {/* History */}

                <Link
                  to="/admin/fees/history"
                  className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  <Eye size={18} />
                  History
                </Link>


                {/* Disable */}

                <button
                  type="button"
                  onClick={() =>
                    onDelete(fee.id)
                  }
                  className="col-span-2 flex h-12 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 font-medium text-red-700 transition hover:bg-red-100"
                >
                  <Trash2 size={18} />
                  Disable Monthly Fee
                </button>

              </div>

            </div>

          ))}

        </div>

      </GlassPanel>
    );
  }


  /*
  =====================================================
  EXISTING MONTHLY FEE RECORD TABLE
  =====================================================
  */

  return (
    <GlassPanel className="overflow-hidden p-0">

      {/* ================= DESKTOP ================= */}

      <div className="hidden overflow-x-auto lg:block">

        <table className="min-w-full">

          <thead className="bg-slate-100">

            <tr>

              <th className="px-6 py-4 text-left">
                Student
              </th>

              <th className="px-6 py-4 text-left">
                Month
              </th>

              <th className="px-6 py-4 text-right">
                Total
              </th>

              <th className="px-6 py-4 text-right">
                Paid
              </th>

              <th className="px-6 py-4 text-right">
                Due
              </th>

              <th className="px-6 py-4 text-center">
                Status
              </th>

              <th className="px-6 py-4 text-center">
                Payment
              </th>

              <th className="px-6 py-4 text-center">
                Actions
              </th>

            </tr>

          </thead>

          <tbody>

            {fees.map((fee) => (

              <tr
                key={fee.id}
                className="border-t border-slate-200 hover:bg-slate-50"
              >

                <td className="px-6 py-5">

                  <h3 className="font-semibold">
                    {fee.studentName}
                  </h3>

                  <p className="text-sm text-slate-500">
                    Class {fee.class}
                  </p>

                </td>

                <td className="px-6 py-5">
                  {fee.month} {fee.year}
                </td>

                <td className="px-6 py-5 text-right font-semibold">
                  {formatCurrency(
                    fee.totalAmount
                  )}
                </td>

                <td className="px-6 py-5 text-right font-semibold text-green-600">
                  {formatCurrency(
                    fee.paidAmount
                  )}
                </td>

                <td className="px-6 py-5 text-right font-semibold text-red-600">
                  {formatCurrency(
                    fee.dueAmount
                  )}
                </td>

                <td className="px-6 py-5 text-center">

                  <span
                    className={`rounded-full px-4 py-1 text-sm font-semibold ${getStatusColor(
                      fee.status
                    )}`}
                  >
                    {fee.status}
                  </span>

                </td>

                <td className="px-6 py-5 text-center">
                  {fee.paymentMode || "--"}
                </td>

                <td className="px-6 py-5">

                  <div className="flex justify-center gap-2">

                    {fee.status !== "Paid" && (

                      <Link
                        to={`/admin/fees/payment/${fee.id}`}
                        className="rounded-xl bg-emerald-600 p-2 text-white transition hover:bg-emerald-700"
                        title="Record payment"
                      >
                        <CreditCard size={18} />
                      </Link>

                    )}

                    <Link
                      to={`/admin/fees/edit/${fee.id}`}
                      className="rounded-xl bg-blue-600 p-2 text-white transition hover:bg-blue-700"
                      title="Edit fee"
                    >
                      <Pencil size={18} />
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        onDelete(fee.id)
                      }
                      className="rounded-xl bg-red-600 p-2 text-white transition hover:bg-red-700"
                      title="Delete fee"
                    >
                      <Trash2 size={18} />
                    </button>

                    <Link
                      to={`/admin/fees/receipt/${fee.id}`}
                      className="rounded-xl bg-amber-600 p-2 text-white transition hover:bg-amber-700"
                      title="Receipt"
                    >
                      <Receipt size={18} />
                    </Link>

                    <Link
                      to="/admin/fees/history"
                      className="rounded-xl bg-slate-700 p-2 text-white transition hover:bg-slate-800"
                      title="Fee history"
                    >
                      <Eye size={18} />
                    </Link>

                  </div>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>


      {/* ================= MOBILE ================= */}

      <div className="space-y-4 p-4 lg:hidden">

        {fees.map((fee) => (

          <div
            key={fee.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >

            {/* Header */}

            <div className="flex items-start justify-between gap-4">

              <div className="min-w-0">

                <h3 className="truncate text-lg font-bold">
                  {fee.studentName}
                </h3>

                <p className="text-sm text-slate-500">
                  Class {fee.class}
                </p>

                <p className="text-sm text-slate-500">
                  {fee.month} {fee.year}
                </p>

              </div>

              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                  fee.status
                )}`}
              >
                {fee.status}
              </span>

            </div>


            {/* Amounts */}

            <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-4">

              <div className="text-center">

                <p className="text-xs text-slate-500">
                  Total
                </p>

                <p className="mt-1 font-bold">
                  {formatCurrency(
                    fee.totalAmount
                  )}
                </p>

              </div>

              <div className="text-center">

                <p className="text-xs text-slate-500">
                  Paid
                </p>

                <p className="mt-1 font-bold text-green-600">
                  {formatCurrency(
                    fee.paidAmount
                  )}
                </p>

              </div>

              <div className="text-center">

                <p className="text-xs text-slate-500">
                  Due
                </p>

                <p className="mt-1 font-bold text-red-600">
                  {formatCurrency(
                    fee.dueAmount
                  )}
                </p>

              </div>

            </div>


            {/* Payment */}

            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">

              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Payment Method
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {fee.paymentMode || "--"}
              </p>

            </div>


            {/* Actions */}

            <div className="mt-5 grid grid-cols-2 gap-3">

              {fee.status !== "Paid" ? (
                <>

                  <Link
                    to={`/admin/fees/payment/${fee.id}`}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 font-medium text-emerald-700 transition hover:bg-emerald-100"
                  >
                    <CreditCard size={18} />
                    Pay
                  </Link>

                  <Link
                    to={`/admin/fees/edit/${fee.id}`}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 font-medium text-blue-700 transition hover:bg-blue-100"
                  >
                    <Pencil size={18} />
                    Edit
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      onDelete(fee.id)
                    }
                    className="flex h-12 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 font-medium text-red-700 transition hover:bg-red-100"
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>

                  <Link
                    to={`/admin/fees/receipt/${fee.id}`}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 font-medium text-amber-700 transition hover:bg-amber-100"
                  >
                    <Receipt size={18} />
                    Receipt
                  </Link>

                </>
              ) : (
                <>

                  <Link
                    to={`/admin/fees/edit/${fee.id}`}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 font-medium text-blue-700 transition hover:bg-blue-100"
                  >
                    <Pencil size={18} />
                    Edit
                  </Link>

                  <Link
                    to={`/admin/fees/receipt/${fee.id}`}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 font-medium text-amber-700 transition hover:bg-amber-100"
                  >
                    <Receipt size={18} />
                    Receipt
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      onDelete(fee.id)
                    }
                    className="col-span-2 flex h-12 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 font-medium text-red-700 transition hover:bg-red-100"
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>

                </>
              )}

            </div>

          </div>

        ))}

      </div>

    </GlassPanel>
  );
}