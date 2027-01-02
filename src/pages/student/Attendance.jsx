import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  XCircle,
} from "lucide-react";

import GlassPanel from "../../components/ui/GlassPanel";
import { useStudentProfile } from "../../context/StudentProfileContext";
import { getStudentAttendance } from "../../services/attendanceService";

const STATUS_STYLES = {
  present: {
    label: "Present",
    icon: CheckCircle2,
    className: "bg-emerald-100 text-emerald-700",
  },
  absent: {
    label: "Absent",
    icon: XCircle,
    className: "bg-red-100 text-red-600",
  },
  late: {
    label: "Late",
    icon: Clock3,
    className: "bg-amber-100 text-amber-700",
  },
};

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
  const { profile } = useStudentProfile();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function load() {
      if (!profile?.id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setRecords(await getStudentAttendance(profile.id));
        setLoadError("");
      } catch (error) {
        console.error(error);
        setLoadError("Could not load your attendance right now.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [profile?.id]);

  const summary = useMemo(() => {
    const result = { present: 0, absent: 0, late: 0 };

    records.forEach((record) => {
      if (result[record.status] !== undefined) {
        result[record.status] += 1;
      }
    });

    const total = records.length;
    const percentage = total
      ? Math.round(((result.present + result.late) / total) * 100)
      : 0;

    return { ...result, total, percentage };
  }, [records]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 size={40} className="animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-10">
      <div>
        <h1 className="text-3xl font-black text-slate-900">My Attendance</h1>
        <p className="mt-2 text-slate-500">
          Your attendance record at Manthan Nova.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Attendance",
            value: `${summary.percentage}%`,
            color: "text-blue-700",
          },
          {
            label: "Present",
            value: summary.present,
            color: "text-emerald-600",
          },
          {
            label: "Absent",
            value: summary.absent,
            color: "text-red-600",
          },
          {
            label: "Late",
            value: summary.late,
            color: "text-amber-600",
          },
        ].map((item) => (
          <GlassPanel key={item.label} className="text-center">
            <p className={`text-4xl font-black ${item.color}`}>
              {item.value}
            </p>
            <p className="mt-1 font-semibold text-slate-500">{item.label}</p>
          </GlassPanel>
        ))}
      </div>

      <GlassPanel>
        <h2 className="flex items-center gap-3 text-2xl font-bold text-slate-900">
          <CalendarDays className="text-blue-700" />
          Recent Days
        </h2>

        {loadError ? (
          <p className="mt-6 font-semibold text-red-600">{loadError}</p>
        ) : records.length === 0 ? (
          <p className="mt-6 text-slate-500">
            No attendance has been marked for you yet. It will appear here
            once your teacher starts marking it.
          </p>
        ) : (
          <div className="mt-6 space-y-3">
            {records.map((record) => {
              const style =
                STATUS_STYLES[record.status] || STATUS_STYLES.present;
              const Icon = style.icon;

              return (
                <div
                  key={record.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4"
                >
                  <p className="font-semibold text-slate-700">
                    {formatDate(record.date)}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold ${style.className}`}
                  >
                    <Icon size={16} />
                    {style.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </GlassPanel>
    </div>
  );
}
