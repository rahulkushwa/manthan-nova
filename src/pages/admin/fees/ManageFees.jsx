import { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Search,
  GraduationCap,
} from "lucide-react";

import GlassPanel from "../../../components/ui/GlassPanel";
import FeeTable from "../../../components/admin/fees/FeeTable";

import {
  getFeeStructures,
  deactivateFeeStructure,
} from "../../../services/feeService";

const CLASSES = ["6", "7", "8", "9", "10"];

export default function ManageFees() {
  const [structures, setStructures] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadStructures() {
    try {
      setLoading(true);

      const data = await getFeeStructures();

      // Only active monthly fee structures
      setStructures(
        data.filter((item) => item.active !== false)
      );
    } catch (err) {
      console.error(err);
      alert("Unable to load monthly fee structures.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStructures();
  }, []);

  async function handleDeactivate(id) {
    const confirmed = window.confirm(
      "Disable the monthly fee structure for this student?"
    );

    if (!confirmed) return;

    try {
      await deactivateFeeStructure(id);

      setStructures((prev) =>
        prev.filter((item) => item.id !== id)
      );
    } catch (err) {
      console.error(err);
      alert("Unable to disable fee structure.");
    }
  }

  const filteredStructures = useMemo(() => {
    if (!selectedClass) return [];

    const keyword = search.toLowerCase().trim();

    return structures.filter((item) => {
      const matchesClass =
        String(item.class) === String(selectedClass);

      const matchesSearch =
        !keyword ||
        item.studentName?.toLowerCase().includes(keyword) ||
        item.board?.toLowerCase().includes(keyword);

      return matchesClass && matchesSearch;
    });
  }, [structures, selectedClass, search]);

  return (
    <div className="space-y-8">

      {/* Header */}
      <GlassPanel>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h1 className="text-3xl font-black sm:text-4xl">
              Manage Fees
            </h1>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Manage active monthly fee structures for students.
            </p>
          </div>

          <button
            onClick={loadStructures}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
          >
            <RefreshCw size={18} />
            Refresh
          </button>

        </div>
      </GlassPanel>


      {/* Class Selection */}
      <GlassPanel>

        <div className="mb-5">
          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <GraduationCap size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Select Class
              </h2>

              <p className="text-sm text-slate-500">
                Select a class to view students with active monthly fees.
              </p>
            </div>

          </div>
        </div>


        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">

          {CLASSES.map((className) => (

            <button
              key={className}
              type="button"
              onClick={() => {
                setSelectedClass(className);
                setSearch("");
              }}
              className={`rounded-2xl border px-5 py-4 font-bold transition ${
                selectedClass === className
                  ? "border-blue-600 bg-blue-600 text-white shadow-lg"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50"
              }`}
            >
              Class {className}
            </button>

          ))}

        </div>

      </GlassPanel>


      {/* Don't show students before class selection */}
      {!selectedClass && (

        <GlassPanel>

          <div className="py-16 text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <GraduationCap size={30} />
            </div>

            <h2 className="mt-5 text-xl font-bold">
              Select a Class
            </h2>

            <p className="mt-2 text-slate-500">
              Choose a class above to view students with active monthly fees.
            </p>

          </div>

        </GlassPanel>

      )}


      {/* Student List */}
      {selectedClass && (

        <>
          <GlassPanel>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h2 className="text-2xl font-bold">
                  Class {selectedClass} Students
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {filteredStructures.length} active monthly fee{" "}
                  {filteredStructures.length === 1
                    ? "structure"
                    : "structures"}
                </p>
              </div>

              <div className="relative w-full sm:w-80">

                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                  placeholder="Search student..."
                  className="w-full rounded-2xl border border-slate-300 py-3 pl-12 pr-4 outline-none transition focus:border-blue-600"
                />

              </div>

            </div>

          </GlassPanel>


          <FeeTable
            fees={filteredStructures}
            loading={loading}
            onDelete={handleDeactivate}
            isStructure
          />

        </>

      )}

    </div>
  );
}