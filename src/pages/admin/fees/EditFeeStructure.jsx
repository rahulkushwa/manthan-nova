import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  IndianRupee,
  Save,
  ToggleLeft,
} from "lucide-react";

import GlassPanel from "../../../components/ui/GlassPanel";
import Button from "../../../components/ui/Button";

import {
  getFeeStructureByStudentId,
  updateFeeStructure,
} from "../../../services/feeService";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const YEARS = Array.from(
  { length: 10 },
  (_, i) => 2025 + i
);

export default function EditFeeStructure() {
  const { studentId } = useParams();
  const navigate = useNavigate();

  const [structure, setStructure] = useState(null);

  const [monthlyFee, setMonthlyFee] = useState("");
  const [startMonth, setStartMonth] = useState("");
  const [startYear, setStartYear] = useState("");
  const [active, setActive] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadStructure() {
      try {
        setLoading(true);

        const data =
          await getFeeStructureByStudentId(studentId);

        if (!data) {
          toast.error(
            "No active fee structure found for this student."
          );

          navigate("/admin/fees/manage");
          return;
        }

        setStructure(data);

        setMonthlyFee(
          data.monthlyFee || ""
        );

        setStartMonth(
          data.startMonth || ""
        );

        setStartYear(
          data.startYear || ""
        );

        setActive(
          data.active !== false
        );
      } catch (error) {
        console.error(error);

        toast.error(
          "Unable to load fee structure."
        );

        navigate("/admin/fees/manage");
      } finally {
        setLoading(false);
      }
    }

    if (studentId) {
      loadStructure();
    }
  }, [studentId, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();

    const fee = Number(monthlyFee);

    if (!fee || fee <= 0) {
      toast.error(
        "Please enter a valid monthly fee."
      );
      return;
    }

    if (!startMonth || !startYear) {
      toast.error(
        "Please select the starting month and year."
      );
      return;
    }

    try {
      setSaving(true);

      await updateFeeStructure(
        structure.id,
        {
          monthlyFee: fee,
          startMonth,
          startYear: Number(startYear),
          active,
        }
      );

      toast.success("Monthly fee structure updated successfully.");

      navigate("/admin/fees/manage");
    } catch (error) {
      console.error(error);

      toast.error(
        error?.message ||
          "Unable to update monthly fee structure."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <GlassPanel>
        <div className="py-12 sm:py-20 text-center text-slate-500">
          Loading fee structure...
        </div>
      </GlassPanel>
    );
  }

  if (!structure) {
    return null;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      {/* ================= HEADER ================= */}

      <GlassPanel>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

          <div>

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
              Fee Management
            </p>

            <h1 className="mt-2 text-3xl font-black sm:text-4xl">
              Edit Monthly Fee
            </h1>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Update the recurring monthly fee structure.
            </p>

          </div>

          <button
            type="button"
            onClick={() =>
              navigate("/admin/fees/manage")
            }
            className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
            Back
          </button>

        </div>

      </GlassPanel>


      {/* ================= STUDENT ================= */}

      <GlassPanel>

        <div className="rounded-2xl bg-slate-50 p-5">

          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Student
          </p>

          <h2 className="mt-2 text-2xl font-black">
            {structure.studentName}
          </h2>

          <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-500">

            <span>
              Class {structure.class}
            </span>

            <span>•</span>

            <span>
              {structure.board ||
                "Board not specified"}
            </span>

          </div>

        </div>

      </GlassPanel>


      {/* ================= FORM ================= */}

      <GlassPanel>

        <form
          onSubmit={handleSubmit}
          className="space-y-7"
        >

          {/* Monthly Fee */}

          <div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Monthly Fee
            </label>

            <div className="relative">

              <IndianRupee
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="number"
                min="1"
                value={monthlyFee}
                onChange={(e) =>
                  setMonthlyFee(e.target.value)
                }
                placeholder="Enter monthly fee"
                className="w-full rounded-2xl border border-slate-300 py-3.5 pl-11 pr-4 text-lg font-semibold outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                required
              />

            </div>

          </div>


          {/* Starting Month / Year */}

          <div className="grid gap-5 sm:grid-cols-2">

            <div>

              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Starting Month
              </label>

              <div className="relative">

                <Calendar
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={startMonth}
                  onChange={(e) =>
                    setStartMonth(e.target.value)
                  }
                  className="w-full appearance-none rounded-2xl border border-slate-300 bg-white py-3.5 pl-11 pr-4 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                  required
                >

                  <option value="">
                    Select month
                  </option>

                  {MONTHS.map((month) => (
                    <option
                      key={month}
                      value={month}
                    >
                      {month}
                    </option>
                  ))}

                </select>

              </div>

            </div>


            <div>

              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Starting Year
              </label>

              <select
                value={startYear}
                onChange={(e) =>
                  setStartYear(e.target.value)
                }
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3.5 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                required
              >

                <option value="">
                  Select year
                </option>

                {YEARS.map((year) => (
                  <option
                    key={year}
                    value={year}
                  >
                    {year}
                  </option>
                ))}

              </select>

            </div>

          </div>


          {/* Active Toggle */}

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">

            <div className="flex items-center justify-between gap-4">

              <div className="flex items-center gap-4">

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <ToggleLeft size={23} />
                </div>

                <div>

                  <h3 className="font-bold">
                    Monthly Fee Status
                  </h3>

                  <p className="text-sm text-slate-500">
                    Disable this if the student no longer has a recurring fee.
                  </p>

                </div>

              </div>

              <button
                type="button"
                onClick={() =>
                  setActive((prev) => !prev)
                }
                className={`relative h-7 w-14 rounded-full transition ${
                  active
                    ? "bg-emerald-500"
                    : "bg-slate-300"
                }`}
              >

                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                    active
                      ? "left-8"
                      : "left-1"
                  }`}
                />

              </button>

            </div>

            <p
              className={`mt-4 text-sm font-semibold ${
                active
                  ? "text-emerald-600"
                  : "text-red-600"
              }`}
            >
              {active
                ? "Active — monthly fees will continue to be generated when required."
                : "Inactive — no new monthly fees will be generated."}
            </p>

          </div>


          {/* Important Notice */}

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">

            <p className="font-semibold text-amber-800">
              Important
            </p>

            <p className="mt-2 text-sm leading-6 text-amber-700">
              Changing the monthly fee does not
              change previous payment records.
              Existing months keep their original
              amounts. The updated fee is used for
              future monthly records.
            </p>

          </div>


          {/* Buttons */}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={() =>
                navigate("/admin/fees/manage")
              }
              className="rounded-2xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <Button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2"
            >
              <Save size={18} />

              {saving
                ? "Saving..."
                : "Save Changes"}
            </Button>

          </div>

        </form>

      </GlassPanel>

    </div>
  );
}