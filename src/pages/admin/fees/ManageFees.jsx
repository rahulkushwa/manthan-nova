import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  RefreshCw,
  Search,
  Pencil,
  Trash2,
  IndianRupee,
  PlusCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import GlassPanel from "../../../components/ui/GlassPanel";
import StudentSelector from "../../../components/admin/student/StudentSelector";
import { MONTHS, YEARS } from "../../../data/feeConstants";
import {
  createFeeStructure,
  deactivateFeeStructure,
  ensureAllFeesThroughCurrentMonth,
  getFees,
  getFeeStructures,
} from "../../../services/feeService";
import { formatCurrency } from "../../../utils/feeUtils";

const CLASSES = ["6", "7", "8", "9", "10"];

/*
 * Manage Fees = set each student's monthly fee ONCE.
 * It then applies every month for the whole year —
 * monthly records are generated automatically.
 */
export default function ManageFees() {
  const [structures, setStructures] = useState([]);
  const [fees, setFees] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Set-fee form
  const [student, setStudent] = useState(null);
  const [monthlyFee, setMonthlyFee] = useState("");
  const [startMonth, setStartMonth] = useState(MONTHS[new Date().getMonth()]);
  const [startYear, setStartYear] = useState(new Date().getFullYear());
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      setLoading(true);
      await ensureAllFeesThroughCurrentMonth();
      const [structureData, feeData] = await Promise.all([
        getFeeStructures(),
        getFees(),
      ]);
      setStructures(structureData.filter((item) => item.active !== false));
      setFees(feeData);
    } catch (err) {
      console.error(err);
      toast.error("Unable to load fee structures.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load
    load();
  }, []);

  const dueByStudent = useMemo(() => {
    const map = new Map();
    for (const fee of fees) {
      if (Number(fee.dueAmount) > 0) {
        map.set(
          fee.studentId,
          (map.get(fee.studentId) || 0) + Number(fee.dueAmount)
        );
      }
    }
    return map;
  }, [fees]);

  const filtered = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    return structures.filter((item) => {
      const matchesClass =
        !selectedClass || String(item.class) === String(selectedClass);
      const matchesSearch =
        !keyword ||
        item.studentName?.toLowerCase().includes(keyword) ||
        item.board?.toLowerCase().includes(keyword);
      return matchesClass && matchesSearch;
    });
  }, [structures, selectedClass, search]);

  async function handleSetFee() {
    if (!student) {
      toast.error("Select a student first.");
      return;
    }
    if (!monthlyFee || Number(monthlyFee) <= 0) {
      toast.error("Enter a valid monthly fee.");
      return;
    }
    try {
      setSaving(true);
      await createFeeStructure({
        studentId: student.uid || student.id,
        studentName: student.name,
        class: student.class,
        board: student.board || "",
        monthlyFee: Number(monthlyFee),
        startMonth,
        startYear: Number(startYear),
      });
      toast.success(
        `Monthly fee of ${formatCurrency(monthlyFee)} set for ${student.name} — it will apply every month.`
      );
      setStudent(null);
      setMonthlyFee("");
      await load();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Unable to set monthly fee.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(item) {
    const confirmed = window.confirm(
      `Stop the monthly fee for ${item.studentName}? Past records stay saved.`
    );
    if (!confirmed) return;
    try {
      await deactivateFeeStructure(item.id);
      toast.success(`Monthly fee stopped for ${item.studentName}.`);
      setStructures((prev) => prev.filter((s) => s.id !== item.id));
    } catch (err) {
      console.error(err);
      toast.error("Unable to stop monthly fee.");
    }
  }

  const inputClass =
    "w-full rounded-2xl border border-slate-300 bg-white px-4 py-3.5 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="space-y-5 sm:space-y-6 lg:space-y-8">
      <GlassPanel>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-black sm:text-4xl">Manage Fees</h1>
            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Set a student's monthly fee once — it applies every month for
              the whole year. No need to add it again each month.
            </p>
          </div>
          <button
            onClick={load}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
          >
            <RefreshCw size={18} /> Refresh
          </button>
        </div>
      </GlassPanel>

      <GlassPanel>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
          <PlusCircle size={22} className="text-blue-600" />
          Set Monthly Fee for a Student
        </h2>
        <StudentSelector value={student} onSelect={setStudent} />
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="mb-2 block font-medium text-slate-700">
              Monthly Fee (₹)
            </span>
            <input
              type="number"
              min="1"
              value={monthlyFee}
              onChange={(e) => setMonthlyFee(e.target.value)}
              placeholder="e.g. 1500"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="mb-2 block font-medium text-slate-700">
              Starting Month
            </span>
            <select
              value={startMonth}
              onChange={(e) => setStartMonth(e.target.value)}
              className={inputClass}
            >
              {MONTHS.map((month) => (
                <option key={month}>{month}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block font-medium text-slate-700">
              Starting Year
            </span>
            <select
              value={startYear}
              onChange={(e) => setStartYear(e.target.value)}
              className={inputClass}
            >
              {YEARS.map((year) => (
                <option key={year}>{year}</option>
              ))}
            </select>
          </label>
        </div>
        <button
          type="button"
          onClick={handleSetFee}
          disabled={saving}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-4 text-lg font-bold text-white transition hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
        >
          {saving ? "Setting…" : "Set Monthly Fee"}
        </button>
      </GlassPanel>

      <GlassPanel>
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student…"
              className="w-full rounded-2xl border border-slate-300 py-3.5 pl-12 pr-4 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="rounded-2xl border border-slate-300 bg-white px-4 py-3.5 outline-none transition focus:border-blue-600"
          >
            <option value="">All Classes</option>
            {CLASSES.map((cls) => (
              <option key={cls} value={cls}>
                Class {cls}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5">
          {loading ? (
            <p className="py-10 text-center text-slate-500">Loading…</p>
          ) : filtered.length === 0 ? (
            <p className="py-10 text-center text-slate-500">
              No monthly fees set yet. Set the first one above.
            </p>
          ) : (
            <div className="divide-y divide-slate-200">
              {filtered.map((item) => {
                const due = dueByStudent.get(item.studentId) || 0;
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center gap-3 py-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">
                        {item.studentName}{" "}
                        <span className="text-sm font-normal text-slate-500">
                          Class {item.class}
                          {item.board ? ` · ${item.board}` : ""}
                        </span>
                      </p>
                      <p className="text-sm text-slate-500">
                        {formatCurrency(item.monthlyFee)}/month since{" "}
                        {item.startMonth} {item.startYear}
                        {due > 0 ? (
                          <span className="font-semibold text-red-600">
                            {" "}
                            · {formatCurrency(due)} due
                          </span>
                        ) : (
                          <span className="font-semibold text-emerald-600">
                            {" "}
                            · Paid up
                          </span>
                        )}
                      </p>
                    </div>
                    <Link
                      to="/admin/fees/add"
                      title="Collect fee"
                      className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <IndianRupee size={17} /> Collect
                    </Link>
                    <Link
                      to={`/admin/fees/edit-structure/${item.studentId}`}
                      title="Edit monthly fee"
                      className="rounded-xl bg-blue-600 p-2 text-white transition hover:bg-blue-700"
                    >
                      <Pencil size={18} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeactivate(item)}
                      title="Stop monthly fee"
                      className="rounded-xl bg-red-600 p-2 text-white transition hover:bg-red-700"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </GlassPanel>
    </div>
  );
}
