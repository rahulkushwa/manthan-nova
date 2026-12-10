import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import GlassPanel from "../../../components/ui/GlassPanel";
import GlassInput from "../../../components/ui/GlassInput";
import Button from "../../../components/ui/Button";

import {
  PAYMENT_MODES,
} from "../../../data/feeConstants";

import {
  formatCurrency,
} from "../../../utils/feeUtils";

import { sendPaymentConfirmation } from "../../../services/feeNotificationService";

import {
  getFee,
  getStudentOutstandingFees,
  recordPayment,
} from "../../../services/feeService";

export default function RecordPayment() {
  const { id } = useParams();

  const navigate = useNavigate();

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [fee, setFee] =
    useState(null);

  const [outstandingFees, setOutstandingFees] =
    useState([]);

  const [payment, setPayment] =
    useState({
      amount: "",
      paymentMode: "Cash",
      remarks: "",
    });

  /*
  =========================================
  LOAD
  =========================================
  */

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);

        const selectedFee =
          await getFee(id);

        if (!selectedFee) {
          alert(
            "Fee record not found."
          );

          navigate(
            "/admin/fees/manage"
          );

          return;
        }

        setFee(
          selectedFee
        );

        const outstanding =
          await getStudentOutstandingFees(
            selectedFee.studentId
          );

        setOutstandingFees(
          outstanding
        );
      } catch (err) {
        console.error(
          "RecordPayment Error:",
          err
        );

        alert(
          "Unable to load fee details."
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [
    id,
    navigate,
  ]);

  /*
  =========================================
  PAYMENT CHANGE
  =========================================
  */

  function handleChange(e) {
    const {
      name,
      value,
    } = e.target;

    setPayment(
      (prev) => ({
        ...prev,
        [name]: value,
      })
    );
  }

  /*
  =========================================
  PREVIEW
  =========================================
  */

  const paymentAmount =
    Number(
      payment.amount || 0
    );

  const totalOutstanding =
    useMemo(() => {
      return outstandingFees.reduce(
        (sum, item) =>
          sum +
          Number(
            item.dueAmount
          ),
        0
      );
    }, [
      outstandingFees,
    ]);

  /*
  Preview allocation.

  This is only UI calculation.
  Actual allocation happens safely
  inside feeService.
  */

  const previewAllocation =
    useMemo(() => {
      let remaining =
        paymentAmount;

      return outstandingFees
        .map((item) => {
          if (
            remaining <= 0
          ) {
            return null;
          }

          const due =
            Number(
              item.dueAmount
            );

          const amount =
            Math.min(
              remaining,
              due
            );

          remaining -=
            amount;

          return {
            ...item,
            payment:
              amount,
            remainingDue:
              due - amount,
          };
        })
        .filter(Boolean);
    }, [
      outstandingFees,
      paymentAmount,
    ]);

  /*
  =========================================
  SUBMIT
  =========================================
  */

  async function handleSubmit(e) {
    e.preventDefault();

    if (!paymentAmount) {
      alert(
        "Enter payment amount."
      );

      return;
    }

    if (
      paymentAmount <= 0
    ) {
      alert(
        "Payment amount must be greater than zero."
      );

      return;
    }

    try {
      setSaving(true);

      const result =
        await recordPayment(
          id,
          payment
        );

      console.log(
        "Payment allocation:",
        result
      );

      let confirmationSent = false;
      try {
        const emailResult = await sendPaymentConfirmation({
          transactionId: crypto.randomUUID(),
          studentId: fee.studentId,
          paymentAmount: result.allocatedAmount,
          paymentMode: payment.paymentMode,
          allocations: result.allocations,
        });
        confirmationSent = Boolean(emailResult?.sent);
      } catch (emailError) {
        console.error("Payment confirmation email error:", emailError);
      }

      alert(
        confirmationSent
          ? "Payment recorded successfully. Confirmation email sent to the parent."
          : "Payment recorded successfully, but the confirmation email could not be sent. Please check the email configuration."
      );

      navigate(
        `/admin/fees/receipt/${id}`,
        {
          replace: true,
        }
      );
    } catch (err) {
      console.error(err);

      alert(
        err.message ||
          "Unable to record payment."
      );
    } finally {
      setSaving(false);
    }
  }

  /*
  =========================================
  LOADING
  =========================================
  */

  if (loading) {
    return (
      <GlassPanel>
        <div className="py-20 text-center text-slate-500">
          Loading fee details...
        </div>
      </GlassPanel>
    );
  }

  /*
  =========================================
  UI
  =========================================
  */

  return (
    <div className="space-y-6 lg:space-y-8">

      {/* Header */}

      <GlassPanel>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h1 className="text-3xl font-black sm:text-4xl">
              Receive Payment
            </h1>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Record a payment for this student's outstanding fees.
            </p>
          </div>

          <div className="flex w-full items-center justify-center rounded-2xl bg-emerald-100 px-5 py-3 font-semibold text-emerald-700 sm:w-auto">
            Payment
          </div>

        </div>
      </GlassPanel>

      {/* Student */}

      <GlassPanel>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

          <div>
            <p className="text-sm text-slate-500">
              Student
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              {fee.studentName}
            </h2>
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Class
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              {fee.class}
            </h2>
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Monthly Fee
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              {outstandingFees[0]
                ? formatCurrency(
                    outstandingFees[0]
                      .totalAmount
                  )
                : "-"}
            </h2>
          </div>

        </div>

      </GlassPanel>

      {/* Outstanding Months */}

      <GlassPanel>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-2xl font-black">
              Outstanding Fees
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Payments are applied to the oldest due month first.
            </p>
          </div>

          <div className="rounded-2xl bg-red-50 px-5 py-3 text-center">
            <p className="text-xs text-red-500">
              Total Outstanding
            </p>

            <p className="mt-1 text-xl font-black text-red-600">
              {formatCurrency(
                totalOutstanding
              )}
            </p>
          </div>

        </div>

        <div className="mt-6 space-y-3">

          {outstandingFees.length === 0 ? (
            <div className="rounded-2xl bg-emerald-50 p-6 text-center text-emerald-700">
              All fees are paid.
            </div>
          ) : (
            outstandingFees.map(
              (item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >

                  <div>
                    <p className="font-bold">
                      {item.month}{" "}
                      {item.year}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Fee:{" "}
                      {formatCurrency(
                        item.totalAmount
                      )}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-500">
                      Due
                    </p>

                    <p className="text-xl font-black text-red-600">
                      {formatCurrency(
                        item.dueAmount
                      )}
                    </p>
                  </div>

                </div>
              )
            )
          )}

        </div>

      </GlassPanel>

      {/* Payment Form */}

      <GlassPanel>

        <form
          onSubmit={
            handleSubmit
          }
          className="space-y-6"
        >

          {/* Amount */}

          <div>
            <label className="mb-2 block font-medium">
              Payment Amount
            </label>

            <GlassInput
              type="number"
              name="amount"
              value={
                payment.amount
              }
              onChange={
                handleChange
              }
              placeholder="Enter amount"
              min="1"
            />

            <p className="mt-2 text-sm text-slate-500">
              You can enter the monthly fee,
              clear multiple months, or make a
              partial payment.
            </p>
          </div>

          {/* Mode */}

          <div>
            <label className="mb-2 block font-medium">
              Payment Mode
            </label>

            <select
              name="paymentMode"
              value={
                payment.paymentMode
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

          {/* Remarks */}

          <div>
            <label className="mb-2 block font-medium">
              Remarks
            </label>

            <textarea
              rows={4}
              name="remarks"
              value={
                payment.remarks
              }
              onChange={
                handleChange
              }
              placeholder="Optional remarks..."
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-600"
            />
          </div>

          {/* Preview */}

          <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6">

            <h3 className="text-xl font-bold">
              Payment Preview
            </h3>

            {paymentAmount > 0 &&
            previewAllocation.length >
              0 ? (
              <div className="mt-5 space-y-3">

                {previewAllocation.map(
                  (item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-2xl bg-white p-4"
                    >

                      <div>
                        <p className="font-semibold">
                          {item.month}{" "}
                          {item.year}
                        </p>

                        <p className="text-sm text-slate-500">
                          Due:{" "}
                          {formatCurrency(
                            item.dueAmount
                          )}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-black text-green-600">
                          -
                          {formatCurrency(
                            item.payment
                          )}
                        </p>

                        <p className="text-xs text-slate-500">
                          Remaining:{" "}
                          {formatCurrency(
                            item.remainingDue
                          )}
                        </p>
                      </div>

                    </div>
                  )
                )}

              </div>
            ) : (
              <p className="mt-4 text-slate-500">
                Enter a payment amount to see the allocation.
              </p>
            )}

          </div>

          {/* Submit */}

          <div className="border-t border-slate-200 pt-6">

            <Button
              type="submit"
              loading={saving}
              className="w-full sm:w-auto"
            >
              Receive Payment
            </Button>

          </div>

        </form>

      </GlassPanel>

    </div>
  );
}