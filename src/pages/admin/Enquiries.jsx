import { useEffect, useMemo, useState } from "react";
import {
  Inbox,
  MessageCircle,
  Phone,
  Trash2,
  CheckCircle2,
  Clock,
  GraduationCap,
} from "lucide-react";
import toast from "react-hot-toast";

import GlassPanel from "../../components/ui/GlassPanel";
import {
  deleteEnquiry,
  getEnquiries,
  updateEnquiryStatus,
} from "../../services/admissionService";

const FILTERS = ["All", "Pending", "Contacted", "Admitted"];

const STATUS_STYLES = {
  Pending: "bg-amber-100 text-amber-700",
  Contacted: "bg-blue-100 text-blue-700",
  Admitted: "bg-emerald-100 text-emerald-700",
};

export default function Enquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    async function load() {
      try {
        setEnquiries(await getEnquiries());
      } catch (err) {
        console.error(err);
        toast.error("Unable to load admission enquiries.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const visible = useMemo(
    () =>
      filter === "All"
        ? enquiries
        : enquiries.filter((item) => (item.status || "Pending") === filter),
    [enquiries, filter]
  );

  const pendingCount = enquiries.filter(
    (item) => (item.status || "Pending") === "Pending"
  ).length;

  async function setStatus(item, status) {
    try {
      await updateEnquiryStatus(item.id, status);
      setEnquiries((prev) =>
        prev.map((e) => (e.id === item.id ? { ...e, status } : e))
      );
      toast.success(`${item.studentName} marked as ${status}.`);
    } catch (err) {
      console.error(err);
      toast.error("Unable to update enquiry.");
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete enquiry from ${item.studentName}?`)) return;
    try {
      await deleteEnquiry(item.id);
      setEnquiries((prev) => prev.filter((e) => e.id !== item.id));
      toast.success("Enquiry deleted.");
    } catch (err) {
      console.error(err);
      toast.error("Unable to delete enquiry.");
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6 lg:space-y-8">
      <GlassPanel>
        <div className="flex flex-wrap items-center gap-4">
          <div className="rounded-2xl bg-blue-100 p-3 text-blue-700">
            <Inbox size={26} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-black sm:text-4xl">
              Admission Enquiries
            </h1>
            <p className="mt-1 text-sm text-slate-500 sm:text-base">
              Free-demo requests from the website admission form.
              {pendingCount > 0 &&
                ` ${pendingCount} waiting for a response.`}
            </p>
          </div>
        </div>
      </GlassPanel>

      <GlassPanel>
        <div className="mb-5 grid grid-cols-4 gap-2 sm:flex sm:flex-wrap">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full px-1 py-2 text-xs font-semibold sm:px-5 sm:py-2.5 sm:text-base transition ${
                filter === item
                  ? "bg-blue-600 text-white shadow"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-10 text-center text-slate-500">Loading enquiries…</p>
        ) : visible.length === 0 ? (
          <p className="py-10 text-center text-slate-500">
            No {filter === "All" ? "" : `${filter.toLowerCase()} `}enquiries
            yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {visible.map((item) => {
              const status = item.status || "Pending";
              const date = item.createdAt?.toDate
                ? item.createdAt.toDate()
                : null;
              const phoneDigits = String(item.phone || "")
                .replace(/\D/g, "")
                .slice(-10);
              const message = encodeURIComponent(
                `Namaste, this is Manthan Nova. Thank you for your admission enquiry for ${item.studentName} (${item.class}). We would like to invite you for a free demo class. Please let us know a suitable time.`
              );
              return (
                <div key={item.id} className="py-5">
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-lg font-bold">
                        {item.studentName}{" "}
                        <span
                          className={`ml-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status] || STATUS_STYLES.Pending}`}
                        >
                          {status}
                        </span>
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <GraduationCap size={15} /> {item.class}
                          {item.subject ? ` · ${item.subject}` : ""}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone size={15} /> {item.phone}
                        </span>
                        {date && (
                          <span className="inline-flex items-center gap-1">
                            <Clock size={15} />
                            {date.toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        )}
                      </p>
                      {item.message && (
                        <p className="mt-2 text-sm text-slate-600">
                          “{item.message}”
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                    {phoneDigits && (
                      <>
                        <a
                          href={`https://wa.me/91${phoneDigits}?text=${message}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold sm:px-4 sm:text-base text-white transition hover:bg-emerald-700"
                        >
                          <MessageCircle size={17} /> WhatsApp
                        </a>
                        <a
                          href={`tel:+91${phoneDigits}`}
                          className="flex items-center justify-center gap-2 rounded-xl bg-slate-700 px-3 py-2 text-sm font-semibold sm:px-4 sm:text-base text-white transition hover:bg-slate-800"
                        >
                          <Phone size={17} /> Call
                        </a>
                      </>
                    )}
                    {status === "Pending" && (
                      <button
                        type="button"
                        onClick={() => setStatus(item, "Contacted")}
                        className="rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold sm:px-4 sm:text-base text-white transition hover:bg-blue-700"
                      >
                        Mark Contacted
                      </button>
                    )}
                    {status !== "Admitted" && (
                      <button
                        type="button"
                        onClick={() => setStatus(item, "Admitted")}
                        className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold sm:px-4 sm:text-base text-white transition hover:bg-indigo-700"
                      >
                        <CheckCircle2 size={17} /> Mark Admitted
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      title="Delete enquiry"
                      className="rounded-xl bg-red-600 p-2 text-white transition hover:bg-red-700"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </GlassPanel>
    </div>
  );
}
