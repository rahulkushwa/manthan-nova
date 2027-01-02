import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CreditCard,
  PlusCircle,
  Wallet,
  History,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import GlassCard from "../../../components/ui/GlassCard";
import GlassPanel from "../../../components/ui/GlassPanel";
import { MONTHS } from "../../../data/feeConstants";
import {
  ensureAllFeesThroughCurrentMonth,
  getFees,
} from "../../../services/feeService";
import { getStudents } from "../../../services/studentService";
import {
  formatCurrency,
  sortMonthLabels,
  getPaymentEntries,
  isFeeOverdue,
} from "../../../utils/feeUtils";

const quickActions = [
  {
    title: "Add Fee",
    description: "Collect a fee payment (Cash, UPI, bank…)",
    icon: PlusCircle,
    path: "/admin/fees/add",
    color: "from-blue-600 to-cyan-500",
  },
  {
    title: "Manage Fees",
    description: "Set each student's monthly fee once for the year",
    icon: Wallet,
    path: "/admin/fees/manage",
    color: "from-emerald-600 to-green-500",
  },
  {
    title: "Fee History",
    description: "Every payment received — daily, monthly, yearly",
    icon: History,
    path: "/admin/fees/history",
    color: "from-amber-500 to-orange-500",
  },
];

export default function FeesDashboard() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        await ensureAllFeesThroughCurrentMonth();
        const [feeData, studentData] = await Promise.all([
          getFees(),
          getStudents().catch(() => []),
        ]);
        setFees(feeData);
        setStudents(studentData);
      } catch (err) {
        console.error(err);
        toast.error("Unable to load fee records.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const stats = useMemo(() => {
    const now = new Date();
    const monthName = MONTHS[now.getMonth()];
    const year = now.getFullYear();
    const entries = getPaymentEntries(fees);
    const thisMonthFees = fees.filter(
      (fee) => fee.month === monthName && Number(fee.year) === year
    );
    const byStudent = new Map();
    for (const fee of fees) {
      if (Number(fee.dueAmount) <= 0) continue;
      const current = byStudent.get(fee.studentId) || {
        studentId: fee.studentId,
        studentName: fee.studentName,
        class: fee.class,
        due: 0,
        months: [],
        overdue: false,
      };
      current.due += Number(fee.dueAmount);
      current.months.push(`${fee.month} ${fee.year}`);
      if (isFeeOverdue(fee)) current.overdue = true;
      byStudent.set(fee.studentId, current);
    }
    return {
      monthName,
      year,
      expectedThisMonth: thisMonthFees.reduce(
        (sum, fee) => sum + Number(fee.totalAmount || 0),
        0
      ),
      collectedThisMonth: entries
        .filter(
          (e) =>
            e.date &&
            e.date.getMonth() === now.getMonth() &&
            e.date.getFullYear() === year
        )
        .reduce((sum, e) => sum + Number(e.amount || 0), 0),
      collectedThisYear: entries
        .filter((e) => e.date && e.date.getFullYear() === year)
        .reduce((sum, e) => sum + Number(e.amount || 0), 0),
      paidThisMonth: thisMonthFees.filter((fee) => fee.status === "Paid")
        .length,
      studentsThisMonth: thisMonthFees.length,
      totalOutstanding: fees.reduce(
        (sum, fee) => sum + Number(fee.dueAmount || 0),
        0
      ),
      defaulters: [...byStudent.values()].sort((a, b) => b.due - a.due),
    };
  }, [fees]);

  const phoneByStudent = useMemo(() => {
    const map = new Map();
    for (const student of students) {
      if (student.uid) map.set(student.uid, student.phone);
      map.set(student.id, student.phone);
    }
    return map;
  }, [students]);

  const cards = [
    {
      title: `Collected in ${stats.monthName}`,
      value: formatCurrency(stats.collectedThisMonth),
      sub: `of ${formatCurrency(stats.expectedThisMonth)} expected`,
      color: "from-emerald-600 to-green-500",
    },
    {
      title: "Paid This Month",
      value: `${stats.paidThisMonth} / ${stats.studentsThisMonth}`,
      sub: "students fully paid",
      color: "from-blue-600 to-cyan-500",
    },
    {
      title: "Total Outstanding",
      value: formatCurrency(stats.totalOutstanding),
      sub: `${stats.defaulters.length} student(s) with dues`,
      color: "from-red-500 to-rose-500",
    },
    {
      title: `Collected in ${stats.year}`,
      value: formatCurrency(stats.collectedThisYear),
      sub: "all payments this year",
      color: "from-amber-500 to-orange-500",
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-10">
      <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 p-6 sm:p-10 text-white shadow-2xl">
        <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-blue-500/20 blur-[120px]" />
        <div className="relative z-10">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-200">
            Fees Management
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl font-black">Manage Student Fees</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-200">
            Set a student's monthly fee once — it applies all year. Collect
            payments and track who has paid, from one place.
          </p>
        </div>
      </div>

      <div>
        <h2 className="mb-6 text-3xl font-bold">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.title} to={item.path} className="group">
                <GlassCard className="h-full p-6 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r ${item.color} text-white shadow-lg`}
                  >
                    <Icon size={30} />
                  </div>
                  <h3 className="mt-6 text-2xl font-bold">{item.title}</h3>
                  <p className="mt-3 text-slate-500">{item.description}</p>
                  <div className="mt-6 flex items-center gap-2 font-semibold text-blue-600">
                    Open{" "}
                    <ArrowRight
                      size={18}
                      className="transition group-hover:translate-x-2"
                    />
                  </div>
                </GlassCard>
              </Link>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="mb-6 text-3xl font-bold">Statistics</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
          {cards.map((item) => (
            <GlassPanel key={item.title} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500">{item.title}</p>
                  <h2 className="mt-3 text-3xl font-black">
                    {loading ? "…" : item.value}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">{item.sub}</p>
                </div>
                <div
                  className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r ${item.color}`}
                >
                  <CreditCard size={28} className="text-white" />
                </div>
              </div>
            </GlassPanel>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-6 text-3xl font-bold">Pending Dues</h2>
        <GlassPanel className="p-4 sm:p-6">
          {loading ? (
            <p className="text-slate-500">Loading…</p>
          ) : stats.defaulters.length === 0 ? (
            <p className="text-slate-500">
              No pending dues. Every student is paid up. 🎉
            </p>
          ) : (
            <div className="divide-y divide-slate-200">
              {stats.defaulters.map((defaulter) => {
                const phone = phoneByStudent.get(defaulter.studentId);
                const message = encodeURIComponent(
                  `Namaste, this is Manthan Nova. Fee of ${formatCurrency(defaulter.due)} is pending for ${defaulter.studentName} (${sortMonthLabels(defaulter.months).join(", ")}). Please submit at your earliest convenience. Thank you!`
                );
                return (
                  <div
                    key={defaulter.studentId}
                    className="flex flex-wrap items-center gap-3 py-4"
                  >
                    <div className="min-w-0 basis-full sm:basis-auto sm:flex-1">
                      <p className="font-semibold">
                        {defaulter.studentName}{" "}
                        <span className="text-sm font-normal text-slate-500">
                          Class {defaulter.class}
                        </span>
                        {defaulter.overdue && (
                          <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                            Overdue
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-slate-500">
                        {sortMonthLabels(defaulter.months).join(", ")}
                      </p>
                    </div>
                    <p className="text-lg font-bold text-red-600">
                      {formatCurrency(defaulter.due)}
                    </p>
                    {phone && (
                      <a
                        href={`https://wa.me/91${String(phone).replace(/\D/g, "").slice(-10)}?text=${message}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700"
                      >
                        <MessageCircle size={18} /> Remind
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </GlassPanel>
      </div>
    </div>
  );
}
