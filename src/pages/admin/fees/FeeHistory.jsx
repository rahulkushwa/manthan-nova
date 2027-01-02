import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, CalendarDays, Receipt, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import GlassPanel from "../../../components/ui/GlassPanel";
import {
  deleteFee,
  ensureAllFeesThroughCurrentMonth,
  getFees,
} from "../../../services/feeService";
import {
  formatCurrency,
  getPaymentEntries,
} from "../../../utils/feeUtils";

const PERIODS = [
  { key: "today", label: "Today" },
  { key: "month", label: "This Month" },
  { key: "year", label: "This Year" },
  { key: "all", label: "All Time" },
];

export default function FeeHistory() {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("month");

  useEffect(() => {
    async function load() {
      try {
        await ensureAllFeesThroughCurrentMonth();
        setFees(await getFees());
      } catch (err) {
        console.error(err);
        toast.error("Unable to load fee history.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleDelete(entry) {
    const ok = window.confirm(
      `Delete this fee record?\n\n${entry.studentName} · ${entry.month} ${entry.year} · ${formatCurrency(entry.amount)}\n\nThis removes the whole monthly fee record and cannot be undone.`
    );
    if (!ok) return;
    try {
      await deleteFee(entry.feeId);
      setFees((prev) => prev.filter((fee) => fee.id !== entry.feeId));
      toast.success("Fee record deleted.");
    } catch (err) {
      console.error(err);
      toast.error("Unable to delete this record.");
    }
  }

  const entries = useMemo(() => {
    const now = new Date();
    const keyword = search.toLowerCase().trim();

    return getPaymentEntries(fees).filter((entry) => {
      if (period !== "all") {
        if (!entry.date) return false;
        if (period === "today") {
          if (entry.date.toDateString() !== now.toDateString()) return false;
        } else if (period === "month") {
          if (
            entry.date.getMonth() !== now.getMonth() ||
            entry.date.getFullYear() !== now.getFullYear()
          )
            return false;
        } else if (period === "year") {
          if (entry.date.getFullYear() !== now.getFullYear()) return false;
        }
      }
      if (!keyword) return true;
      return (
        entry.studentName?.toLowerCase().includes(keyword) ||
        entry.month?.toLowerCase().includes(keyword) ||
        entry.mode?.toLowerCase().includes(keyword) ||
        entry.receiptNo?.toLowerCase().includes(keyword) ||
        String(entry.class).includes(keyword)
      );
    });
  }, [fees, search, period]);

  const total = entries.reduce(
    (sum, entry) => sum + Number(entry.amount || 0),
    0
  );

  return (
    <div className="space-y-5 sm:space-y-6 lg:space-y-8">
      <GlassPanel>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-black sm:text-4xl">Fee History</h1>
            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Every fee payment received — daily, monthly or yearly.
            </p>
          </div>
          <div className="flex w-full items-center justify-center rounded-2xl bg-indigo-100 px-5 py-3 font-semibold text-indigo-700 sm:w-auto">
            <CalendarDays size={18} className="mr-2" />
            {entries.length} Payments · {formatCurrency(total)}
          </div>
        </div>
      </GlassPanel>

      <GlassPanel>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {PERIODS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setPeriod(item.key)}
                className={`rounded-full px-5 py-2.5 font-semibold transition ${
                  period === item.key
                    ? "bg-blue-600 text-white shadow"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student, month, mode or receipt no…"
              className="w-full rounded-2xl border border-slate-300 py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 sm:text-base"
            />
          </div>
        </div>
      </GlassPanel>

      <GlassPanel className="p-6">
        {loading ? (
          <p className="py-10 text-center text-slate-500">Loading payments…</p>
        ) : entries.length === 0 ? (
          <p className="py-10 text-center text-slate-500">
            No payments found for this period.
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {entries.map((entry, index) => (
              <div
                key={`${entry.feeId}-${entry.receiptNo}-${index}`}
                className="flex flex-wrap items-center gap-3 py-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {entry.studentName}{" "}
                    <span className="text-sm font-normal text-slate-500">
                      Class {entry.class} · {entry.month} {entry.year}
                    </span>
                  </p>
                  <p className="text-sm text-slate-500">
                    {entry.date
                      ? entry.date.toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "Date not recorded"}{" "}
                    · {entry.mode}
                    {entry.receiptNo ? ` · ${entry.receiptNo}` : ""}
                  </p>
                </div>
                <p className="text-lg font-bold text-emerald-600">
                  {formatCurrency(entry.amount)}
                </p>
                <Link
                  to={`/admin/fees/receipt/${entry.feeId}`}
                  title="View receipt"
                  className="rounded-xl bg-slate-700 p-2 text-white transition hover:bg-slate-800"
                >
                  <Receipt size={18} />
                </Link>
                <button
                  type="button"
                  title="Delete this fee record"
                  aria-label="Delete this fee record"
                  onClick={() => handleDelete(entry)}
                  className="rounded-xl bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </GlassPanel>
    </div>
  );
}
