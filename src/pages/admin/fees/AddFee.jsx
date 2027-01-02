import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IndianRupee, MessageCircle, Mail, Receipt, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";

import GlassPanel from "../../../components/ui/GlassPanel";
import StudentSelector from "../../../components/admin/student/StudentSelector";
import { PAYMENT_MODES } from "../../../data/feeConstants";
import {
  ensureStudentCurrentFee,
  getFeeStructureByStudentId,
  getStudentOutstandingFees,
  recordPayment,
} from "../../../services/feeService";
import { formatCurrency } from "../../../utils/feeUtils";
import {
  feeConfirmationMessage,
  whatsAppLink,
} from "../../../utils/feeMessages";
import { sendFeeMessageEmail } from "../../../services/emailService";

/*
 * Add Fee = collect a fee payment from a student/parent
 * (Cash, UPI, Bank Transfer or Cheque). The payment is
 * applied to the oldest pending month first.
 */
export default function AddFee() {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [structure, setStructure] = useState(undefined);
  const [outstanding, setOutstanding] = useState([]);
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState("Cash");
  const [remarks, setRemarks] = useState("");
  const [loadingStudent, setLoadingStudent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [emailing, setEmailing] = useState(false);

  useEffect(() => {
    async function load() {
      if (!student) {
        setStructure(undefined);
        setOutstanding([]);
        return;
      }
      try {
        setLoadingStudent(true);
        const studentId = student.uid || student.id;
        const found = await getFeeStructureByStudentId(studentId);
        setStructure(found);
        if (found) {
          await ensureStudentCurrentFee(studentId);
          const dues = await getStudentOutstandingFees(studentId);
          setOutstanding(dues);
          const totalDue = dues.reduce(
            (sum, fee) => sum + Number(fee.dueAmount || 0),
            0
          );
          setAmount(totalDue > 0 ? String(totalDue) : String(found.monthlyFee));
        } else {
          setOutstanding([]);
          setAmount("");
        }
      } catch (err) {
        console.error(err);
        toast.error("Unable to load this student's fees.");
      } finally {
        setLoadingStudent(false);
      }
    }
    load();
  }, [student]);

  const totalDue = useMemo(
    () =>
      outstanding.reduce((sum, fee) => sum + Number(fee.dueAmount || 0), 0),
    [outstanding]
  );

  async function handleCollect() {
    if (!student || !structure) return;
    const value = Number(amount);
    if (!value || value <= 0) {
      toast.error("Enter a valid amount.");
      return;
    }
    try {
      setSaving(true);
      const studentId = student.uid || student.id;
      // Anchor the payment on the oldest outstanding month
      // (or the current month if everything is paid — advance).
      await ensureStudentCurrentFee(studentId);
      const dues = await getStudentOutstandingFees(studentId);
      let anchor = dues[0];
      if (!anchor) {
        const { getStudentFees } = await import(
          "../../../services/feeService"
        );
        const all = await getStudentFees(studentId);
        anchor = all[all.length - 1];
      }
      if (!anchor) {
        toast.error("No fee record found for this student.");
        return;
      }
      const result = await recordPayment(anchor.id, {
        amount: value,
        paymentMode: mode,
        remarks,
      });
      toast.success(
        `Payment of ${formatCurrency(value)} recorded. Receipt ${result.receiptNo || ""}`
      );
      setConfirmation({
        feeId: anchor.id,
        studentName: student.name,
        phone: student.phone || student.parentPhone,
        email: student.email || student.parentEmail,
        amount: value,
        mode,
        receiptNo: result.receiptNo,
        month: anchor.month,
        year: anchor.year,
      });
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Unable to record payment.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6 lg:space-y-8">
      <GlassPanel>
        <h1 className="text-3xl font-black sm:text-4xl">Add Fee</h1>
        <p className="mt-2 text-sm text-slate-500 sm:text-base">
          Collect a fee payment from a student or parent — Cash, UPI, bank
          transfer or cheque. It is adjusted against the oldest pending
          month first.
        </p>
      </GlassPanel>

      {confirmation && (
        <GlassPanel className="border border-emerald-200 bg-emerald-50">
          <h2 className="flex items-center gap-2 text-xl font-bold text-emerald-800">
            <CheckCircle2 /> Payment received — send confirmation
          </h2>
          <p className="mt-2 text-emerald-900">
            {formatCurrency(confirmation.amount)} from{" "}
            {confirmation.studentName} via {confirmation.mode}
            {confirmation.receiptNo
              ? ` · Receipt ${confirmation.receiptNo}`
              : ""}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {whatsAppLink(
              confirmation.phone,
              feeConfirmationMessage(confirmation)
            ) && (
              <a
                href={whatsAppLink(
                  confirmation.phone,
                  feeConfirmationMessage(confirmation)
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle size={17} /> WhatsApp confirmation
              </a>
            )}
            {confirmation.email && (
              <button
                type="button"
                disabled={emailing}
                onClick={async () => {
                  try {
                    setEmailing(true);
                    await sendFeeMessageEmail({
                      recipientEmail: confirmation.email,
                      studentName: confirmation.studentName,
                      message: feeConfirmationMessage(confirmation),
                    });
                    toast.success("Confirmation email sent.");
                  } catch (err) {
                    console.error(err);
                    toast.error(
                      "Email failed — check EmailJS configuration."
                    );
                  } finally {
                    setEmailing(false);
                  }
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
              >
                <Mail size={17} />
                {emailing ? "Sending…" : "Email confirmation"}
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                navigate(`/admin/fees/receipt/${confirmation.feeId}`)
              }
              className="inline-flex items-center gap-2 rounded-xl bg-slate-700 px-4 py-2.5 font-semibold text-white transition hover:bg-slate-800"
            >
              <Receipt size={17} /> View receipt
            </button>
            <button
              type="button"
              onClick={() => setConfirmation(null)}
              className="rounded-xl bg-white px-4 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Done
            </button>
          </div>
          {!confirmation.phone && !confirmation.email && (
            <p className="mt-3 text-sm text-emerald-800">
              No phone or email saved for this student — add contact
              details in Manage Students to send confirmations.
            </p>
          )}
        </GlassPanel>
      )}

      <GlassPanel>
        <h2 className="mb-4 text-xl font-bold">1. Select Student</h2>
        <StudentSelector value={student} onSelect={setStudent} />
      </GlassPanel>

      {student && (
        <GlassPanel>
          <h2 className="mb-4 text-xl font-bold">2. Collect Payment</h2>
          {loadingStudent ? (
            <p className="text-slate-500">Loading fee details…</p>
          ) : !structure ? (
            <div className="rounded-2xl bg-amber-50 p-5 text-amber-800">
              <p className="font-semibold">
                No monthly fee is set for {student.name} yet.
              </p>
              <p className="mt-1 text-sm">
                Set it once in{" "}
                <button
                  type="button"
                  onClick={() => navigate("/admin/fees/manage")}
                  className="font-semibold text-blue-700 underline"
                >
                  Manage Fees
                </button>{" "}
                — it will apply for the whole year, then collect payments
                here.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Monthly Fee</p>
                  <p className="mt-1 text-xl font-bold">
                    {formatCurrency(structure.monthlyFee)}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Total Due</p>
                  <p className="mt-1 text-xl font-bold text-red-600">
                    {formatCurrency(totalDue)}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Pending Months</p>
                  <p className="mt-1 text-sm font-semibold">
                    {outstanding.length
                      ? outstanding
                          .map((fee) => `${fee.month} ${fee.year}`)
                          .join(", ")
                      : "None — fully paid 🎉"}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block font-medium text-slate-700">
                    Amount Received (₹)
                  </span>
                  <input
                    type="number"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3.5 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    placeholder="e.g. 1500"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block font-medium text-slate-700">
                    Payment Mode
                  </span>
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value)}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3.5 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  >
                    {PAYMENT_MODES.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-2 block font-medium text-slate-700">
                    Remarks (optional)
                  </span>
                  <input
                    type="text"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3.5 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    placeholder="e.g. Paid by father via UPI"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={handleCollect}
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 text-lg font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60 sm:w-auto"
              >
                <IndianRupee size={20} />
                {saving ? "Recording…" : "Collect Fee & Generate Receipt"}
              </button>
            </div>
          )}
        </GlassPanel>
      )}
    </div>
  );
}
