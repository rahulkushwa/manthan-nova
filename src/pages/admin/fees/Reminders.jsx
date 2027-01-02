import { useEffect, useMemo, useState } from "react";
import { Mail, MessageCircle, BellRing, Check } from "lucide-react";
import toast from "react-hot-toast";

import GlassPanel from "../../../components/ui/GlassPanel";
import {
  ensureAllFeesThroughCurrentMonth,
  getFees,
} from "../../../services/feeService";
import { getStudents } from "../../../services/studentService";
import { sendFeeMessageEmail } from "../../../services/emailService";
import { formatCurrency, sortMonthLabels } from "../../../utils/feeUtils";
import {
  feeReminderMessage,
  whatsAppLink,
} from "../../../utils/feeMessages";

/*
 * Send Reminders = monthly fee reminder to every student with
 * pending dues, by WhatsApp (one tap each) and email (all at once).
 */
export default function Reminders() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [emailing, setEmailing] = useState(false);
  const [sent, setSent] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("feeRemindersSent") || "{}"
      );
    } catch {
      return {};
    }
  });

  const monthKey = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    async function load() {
      try {
        await ensureAllFeesThroughCurrentMonth();
        const [feeData, studentData] = await Promise.all([
          getFees(),
          getStudents(),
        ]);
        setFees(feeData);
        setStudents(studentData);
      } catch (err) {
        console.error(err);
        toast.error("Unable to load pending dues.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const dues = useMemo(() => {
    const byStudent = new Map();
    for (const fee of fees) {
      const due = Number(fee.dueAmount || 0);
      if (due <= 0) continue;
      const entry = byStudent.get(fee.studentId) || {
        studentId: fee.studentId,
        studentName: fee.studentName,
        class: fee.class,
        due: 0,
        months: [],
      };
      entry.due += due;
      entry.months.push(`${fee.month} ${fee.year}`);
      byStudent.set(fee.studentId, entry);
    }
    const contact = new Map();
    for (const student of students) {
      const info = {
        phone: student.phone || student.parentPhone,
        email: student.email || student.parentEmail,
      };
      if (student.uid) contact.set(student.uid, info);
      contact.set(student.id, info);
    }
    return [...byStudent.values()]
      .map((entry) => ({ ...entry, ...contact.get(entry.studentId) }))
      .sort((a, b) => b.due - a.due);
  }, [fees, students]);

  function markSent(studentId, channel) {
    setSent((prev) => {
      const next = {
        ...prev,
        [monthKey]: {
          ...(prev[monthKey] || {}),
          [`${studentId}:${channel}`]: true,
        },
      };
      localStorage.setItem("feeRemindersSent", JSON.stringify(next));
      return next;
    });
  }

  const wasSent = (studentId, channel) =>
    Boolean(sent[monthKey]?.[`${studentId}:${channel}`]);

  async function emailAll() {
    const targets = dues.filter((d) => d.email);
    if (!targets.length) {
      toast.error("No student email addresses found for pending dues.");
      return;
    }
    setEmailing(true);
    let ok = 0;
    let failed = 0;
    for (const entry of targets) {
      try {
        await sendFeeMessageEmail({
          recipientEmail: entry.email,
          studentName: entry.studentName,
          message: feeReminderMessage(entry),
        });
        markSent(entry.studentId, "email");
        ok += 1;
      } catch (err) {
        console.error(err);
        failed += 1;
      }
    }
    setEmailing(false);
    if (ok) toast.success(`Reminder emailed to ${ok} student(s).`);
    if (failed)
      toast.error(
        `${failed} email(s) failed — check EmailJS configuration.`
      );
  }

  return (
    <div className="space-y-6">
      <GlassPanel>
        <h1 className="flex items-center gap-3 text-3xl font-black sm:text-4xl">
          <BellRing className="text-blue-700" /> Send Fee Reminders
        </h1>
        <p className="mt-2 text-slate-500">
          Every student with pending dues, ready for this month's
          reminder. Send WhatsApp one by one, or email everyone at
          once. A tick means already sent this month.
        </p>
        <button
          type="button"
          onClick={emailAll}
          disabled={emailing || loading || dues.length === 0}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
        >
          <Mail size={18} />
          {emailing ? "Sending emails…" : "Email reminder to all"}
        </button>
      </GlassPanel>

      <GlassPanel className="p-4 sm:p-6">
        {loading ? (
          <p className="py-10 text-center text-slate-500">
            Loading pending dues…
          </p>
        ) : dues.length === 0 ? (
          <p className="py-10 text-center text-slate-500">
            No pending dues. Every student is paid up. 🎉
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {dues.map((entry) => {
              const link = whatsAppLink(
                entry.phone,
                feeReminderMessage(entry)
              );
              return (
                <div
                  key={entry.studentId}
                  className="flex flex-wrap items-center gap-3 py-4"
                >
                  <div className="min-w-0 basis-full sm:basis-auto sm:flex-1">
                    <p className="font-semibold">
                      {entry.studentName}{" "}
                      <span className="text-sm font-normal text-slate-500">
                        Class {entry.class}
                      </span>
                    </p>
                    <p className="text-sm text-slate-500">
                      {sortMonthLabels(entry.months).join(", ")}
                      {!entry.phone && " · no phone number"}
                      {!entry.email && " · no email"}
                    </p>
                  </div>
                  <p className="text-lg font-bold text-red-600">
                    {formatCurrency(entry.due)}
                  </p>
                  {link && (
                    <a
                      href={link}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => markSent(entry.studentId, "whatsapp")}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700"
                    >
                      {wasSent(entry.studentId, "whatsapp") ? (
                        <Check size={17} />
                      ) : (
                        <MessageCircle size={17} />
                      )}
                      WhatsApp
                    </a>
                  )}
                  {wasSent(entry.studentId, "email") && (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
                      <Check size={15} /> Emailed
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </GlassPanel>
    </div>
  );
}
