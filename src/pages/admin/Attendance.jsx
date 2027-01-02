import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Save,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import GlassPanel from "../../components/ui/GlassPanel";
import useAuth from "../../hooks/useAuth";
import { getStudents } from "../../services/studentService";
import {
  getAttendanceForDate,
  getRecentAttendance,
  saveAttendance,
} from "../../services/attendanceService";

const STATUSES = [
  {
    value: "present",
    label: "Present",
    icon: CheckCircle2,
    activeClass: "bg-emerald-600 text-white border-emerald-600",
    idleClass: "bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50",
  },
  {
    value: "absent",
    label: "Absent",
    icon: XCircle,
    activeClass: "bg-red-600 text-white border-red-600",
    idleClass: "bg-white text-red-600 border-red-200 hover:bg-red-50",
  },
  {
    value: "late",
    label: "Late",
    icon: Clock3,
    activeClass: "bg-amber-500 text-white border-amber-500",
    idleClass: "bg-white text-amber-700 border-amber-200 hover:bg-amber-50",
  },
];

function todayString() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Attendance() {
  const { user } = useAuth();

  const [date, setDate] = useState(todayString);
  const [classFilter, setClassFilter] = useState("All");
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  const loadDay = useCallback(async (selectedDate) => {
    const records = await getAttendanceForDate(selectedDate);
    const nextMarks = {};

    records.forEach((record) => {
      nextMarks[record.studentId] = record.status;
    });

    setMarks(nextMarks);
  }, []);

  const loadHistory = useCallback(async () => {
    const records = await getRecentAttendance();
    const byDate = {};

    records.forEach((record) => {
      if (!byDate[record.date]) {
        byDate[record.date] = {
          date: record.date,
          present: 0,
          absent: 0,
          late: 0,
          total: 0,
        };
      }

      byDate[record.date].total += 1;
      if (byDate[record.date][record.status] !== undefined) {
        byDate[record.date][record.status] += 1;
      }
    });

    setHistory(
      Object.values(byDate)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 14)
    );
  }, []);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [studentData] = await Promise.all([
          getStudents(),
          loadDay(date),
          loadHistory(),
        ]);

        setStudents(
          studentData.filter((student) => student.status !== "inactive")
        );
        setLoadError("");
      } catch (error) {
        console.error(error);
        setLoadError(
          "Could not load attendance. If this is the first time, your Firestore rules may need to allow the attendance collection."
        );
      } finally {
        setLoading(false);
      }
    }

    load();
    // Only the initial load; date changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDateChange(event) {
    const nextDate = event.target.value;
    setDate(nextDate);

    try {
      setLoading(true);
      await loadDay(nextDate);
    } catch (error) {
      console.error(error);
      toast.error("Could not load attendance for that date.");
    } finally {
      setLoading(false);
    }
  }

  const visibleStudents = useMemo(() => {
    const filtered =
      classFilter === "All"
        ? students
        : students.filter(
            (student) => String(student.class) === classFilter
          );

    return [...filtered].sort((a, b) => {
      const classDiff = Number(a.class) - Number(b.class);
      if (classDiff !== 0) return classDiff;
      return (a.name || "").localeCompare(b.name || "");
    });
  }, [students, classFilter]);

  const counts = useMemo(() => {
    const result = { present: 0, absent: 0, late: 0, unmarked: 0 };

    visibleStudents.forEach((student) => {
      const status = marks[student.id];
      if (status && result[status] !== undefined) {
        result[status] += 1;
      } else {
        result.unmarked += 1;
      }
    });

    return result;
  }, [visibleStudents, marks]);

  function markAll(status) {
    setMarks((previous) => {
      const next = { ...previous };
      visibleStudents.forEach((student) => {
        next[student.id] = status;
      });
      return next;
    });
  }

  async function handleSave() {
    const records = visibleStudents
      .filter((student) => marks[student.id])
      .map((student) => ({
        studentId: student.id,
        studentName: student.name || "",
        class: student.class,
        status: marks[student.id],
      }));

    if (records.length === 0) {
      toast.error("Mark at least one student first.");
      return;
    }

    try {
      setSaving(true);
      await saveAttendance(date, records, user?.email || "");
      await loadHistory();
      toast.success(
        `Attendance saved for ${formatDate(date)} (${records.length} students).`
      );
    } catch (error) {
      console.error(error);
      toast.error("Could not save attendance. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 sm:space-y-10">
      <GlassPanel className="overflow-hidden bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 text-white">
        <div className="flex items-center gap-5">
          <div className="rounded-3xl bg-white/20 p-5">
            <ClipboardList size={42} />
          </div>
          <div>
            <h1 className="text-4xl font-black">Attendance</h1>
            <p className="mt-3 max-w-2xl text-blue-100">
              Mark daily attendance class by class. Saving the same day again
              updates the existing records.
            </p>
          </div>
        </div>
      </GlassPanel>

      <GlassPanel>
        <div className="flex flex-wrap items-end gap-5">
          <div>
            <label htmlFor="attendance-date" className="mb-2 block font-medium text-slate-700">
              Date
            </label>
            <input
              id="attendance-date"
              type="date"
              value={date}
              max={todayString()}
              onChange={handleDateChange}
              className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div>
            <label htmlFor="attendance-class" className="mb-2 block font-medium text-slate-700">
              Class
            </label>
            <select
              id="attendance-class"
              value={classFilter}
              onChange={(event) => setClassFilter(event.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
            >
              <option value="All">All Classes</option>
              {[6, 7, 8, 9, 10].map((cls) => (
                <option key={cls} value={String(cls)}>
                  Class {cls}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => markAll("present")}
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 font-semibold text-emerald-700 transition hover:bg-emerald-100"
            >
              Mark All Present
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || loading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-blue-900 px-6 py-3 font-semibold text-white transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Attendance"}
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-4 sm:gap-4">
          {[
            { label: "Present", value: counts.present, color: "text-emerald-600" },
            { label: "Absent", value: counts.absent, color: "text-red-600" },
            { label: "Late", value: counts.late, color: "text-amber-600" },
            { label: "Unmarked", value: counts.unmarked, color: "text-slate-500" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 text-center"
            >
              <p className={`text-3xl font-black ${item.color}`}>
                {item.value}
              </p>
              <p className="mt-1 font-semibold text-slate-500">
                {item.label}
              </p>
            </div>
          ))}
        </div>

        {loading ? (
          <p className="py-10 sm:py-16 text-center font-semibold text-slate-500">
            Loading students...
          </p>
        ) : loadError ? (
          <p className="py-10 sm:py-16 text-center font-semibold text-red-600">
            {loadError}
          </p>
        ) : visibleStudents.length === 0 ? (
          <div className="py-10 sm:py-16 text-center">
            <ClipboardList size={56} className="mx-auto text-slate-300" />
            <h2 className="mt-6 text-2xl font-bold text-slate-900">
              No Students Found
            </h2>
            <p className="mt-2 text-slate-500">
              {students.length === 0
                ? "Add students first, then mark their attendance here."
                : "No active students in this class."}
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-3">
            {visibleStudents.map((student) => (
              <div
                key={student.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-lg font-black text-blue-700">
                    {student.name?.charAt(0)?.toUpperCase() || "S"}
                  </div>
                  <div>
                    <p className="text-lg font-bold text-slate-900">
                      {student.name}
                    </p>
                    <p className="text-sm font-semibold text-slate-500">
                      Class {student.class}
                      {student.board ? ` · ${student.board}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {STATUSES.map((status) => {
                    const Icon = status.icon;
                    const isActive = marks[student.id] === status.value;

                    return (
                      <button
                        key={status.value}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() =>
                          setMarks((previous) => ({
                            ...previous,
                            [student.id]: status.value,
                          }))
                        }
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition sm:px-4 sm:text-base ${
                          isActive ? status.activeClass : status.idleClass
                        }`}
                      >
                        <Icon size={16} />
                        {status.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassPanel>

      <GlassPanel>
        <h2 className="flex items-center gap-3 text-2xl font-bold text-slate-900">
          <CalendarDays className="text-blue-700" />
          Recent Days
        </h2>

        {history.length === 0 ? (
          <p className="mt-6 text-slate-500">
            No attendance saved yet. Your recent days will appear here.
          </p>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-base">
              <thead>
                <tr className="border-b border-slate-200 text-sm uppercase tracking-wide text-slate-500">
                  <th className="py-3 pr-2 sm:pr-4">Date</th>
                  <th className="py-3 pr-2 sm:pr-4">Present</th>
                  <th className="py-3 pr-2 sm:pr-4">Absent</th>
                  <th className="py-3 pr-2 sm:pr-4">Late</th>
                  <th className="py-3">%</th>
                </tr>
              </thead>
              <tbody>
                {history.map((day) => {
                  const percentage = day.total
                    ? Math.round(
                        ((day.present + day.late) / day.total) * 100
                      )
                    : 0;

                  return (
                    <tr
                      key={day.date}
                      className="border-b border-slate-100 font-semibold text-slate-700"
                    >
                      <td className="py-3 pr-2 sm:pr-4">{formatDate(day.date)}</td>
                      <td className="py-3 pr-2 text-emerald-600 sm:pr-4">
                        {day.present}
                      </td>
                      <td className="py-3 pr-2 text-red-600 sm:pr-4">{day.absent}</td>
                      <td className="py-3 pr-2 text-amber-600 sm:pr-4">{day.late}</td>
                      <td className="py-3">{percentage}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </GlassPanel>
    </div>
  );
}
