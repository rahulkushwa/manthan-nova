import { useEffect, useMemo, useState } from "react";
import {
  GraduationCap,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  UserCog,
  Users,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import GlassPanel from "../../components/ui/GlassPanel";
import {
  createTeacher,
  deleteTeacher,
  subscribeTeachers,
  updateTeacher,
} from "../../services/teacherService";

const SUBJECTS = [
  "Mathematics",
  "Science",
  "Computer",
  "English",
  "Social Science",
  "All Subjects",
];

const EMPTY_FORM = {
  name: "",
  subject: "Mathematics",
  phone: "",
  email: "",
  classes: "",
  qualification: "",
  status: "active",
};

const inputClassName =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100";

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeTeachers(
      (data) => {
        setTeachers(data);
        setLoading(false);
      },
      (error) => {
        console.error(error);
        setLoadError(
          "Could not load teachers. If this is the first time, your Firestore rules may need to allow the teachers collection."
        );
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return teachers;

    return teachers.filter((teacher) =>
      [teacher.name, teacher.subject, teacher.classes, teacher.phone]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term))
    );
  }, [teachers, search]);

  const activeCount = teachers.filter(
    (teacher) => teacher.status !== "inactive"
  ).length;

  function handleChange(event) {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  }

  function startEdit(teacher) {
    setEditing(teacher);
    setForm({
      name: teacher.name || "",
      subject: teacher.subject || "Mathematics",
      phone: teacher.phone || "",
      email: teacher.email || "",
      classes: teacher.classes || "",
      qualification: teacher.qualification || "",
      status: teacher.status || "active",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditing(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error("Please enter the teacher's name.");
      return;
    }

    try {
      setSaving(true);

      if (editing) {
        await updateTeacher(editing.id, form);
        toast.success("Teacher updated.");
      } else {
        await createTeacher(form);
        toast.success("Teacher added.");
      }

      cancelEdit();
    } catch (error) {
      console.error(error);
      toast.error("Could not save the teacher. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(teacher) {
    const ok = window.confirm(
      `Remove ${teacher.name} from the teachers list?`
    );
    if (!ok) return;

    try {
      await deleteTeacher(teacher.id);
      toast.success("Teacher removed.");
      if (editing?.id === teacher.id) cancelEdit();
    } catch (error) {
      console.error(error);
      toast.error("Could not remove the teacher.");
    }
  }

  return (
    <div className="space-y-6 sm:space-y-10">
      <GlassPanel className="overflow-hidden bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 text-white">
        <div className="flex items-center gap-5">
          <div className="rounded-3xl bg-white/20 p-5">
            <UserCog size={42} />
          </div>
          <div>
            <h1 className="text-4xl font-black">Teachers</h1>
            <p className="mt-3 max-w-2xl text-blue-100">
              Your teaching team at a glance — subjects, classes and contact
              details in one place.
            </p>
          </div>
        </div>
      </GlassPanel>

      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
        <GlassPanel className="text-center">
          <Users className="mx-auto text-blue-700" size={32} />
          <p className="mt-3 text-4xl font-black text-slate-900">
            {teachers.length}
          </p>
          <p className="mt-1 font-semibold text-slate-500">Total Teachers</p>
        </GlassPanel>
        <GlassPanel className="text-center">
          <GraduationCap className="mx-auto text-emerald-600" size={32} />
          <p className="mt-3 text-4xl font-black text-slate-900">
            {activeCount}
          </p>
          <p className="mt-1 font-semibold text-slate-500">Active</p>
        </GlassPanel>
        <GlassPanel className="text-center">
          <UserCog className="mx-auto text-amber-600" size={32} />
          <p className="mt-3 text-4xl font-black text-slate-900">
            {teachers.length - activeCount}
          </p>
          <p className="mt-1 font-semibold text-slate-500">Inactive</p>
        </GlassPanel>
      </div>

      <GlassPanel>
        <h2 className="text-2xl font-bold text-slate-900">
          {editing ? `Edit ${editing.name}` : "Add A Teacher"}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-2 xl:grid-cols-3"
        >
          <div>
            <label htmlFor="teacher-name" className="mb-2 block font-medium text-slate-700">
              Name *
            </label>
            <input
              id="teacher-name"
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="Teacher name"
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="teacher-subject" className="mb-2 block font-medium text-slate-700">
              Subject(s)
            </label>
            <input
              id="teacher-subject"
              name="subject"
              list="teacher-subject-options"
              value={form.subject}
              onChange={handleChange}
              placeholder="e.g. Science, Mathematics"
              className={inputClassName}
            />
            <datalist id="teacher-subject-options">
              {SUBJECTS.map((subject) => (
                <option key={subject} value={subject} />
              ))}
            </datalist>
          </div>

          <div>
            <label htmlFor="teacher-classes" className="mb-2 block font-medium text-slate-700">
              Classes Taught
            </label>
            <input
              id="teacher-classes"
              name="classes"
              value={form.classes}
              onChange={handleChange}
              placeholder="e.g. Class 6–10"
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="teacher-phone" className="mb-2 block font-medium text-slate-700">
              Phone
            </label>
            <input
              id="teacher-phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="Phone number"
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="teacher-email" className="mb-2 block font-medium text-slate-700">
              Email
            </label>
            <input
              id="teacher-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email address"
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="teacher-qualification" className="mb-2 block font-medium text-slate-700">
              Qualification
            </label>
            <input
              id="teacher-qualification"
              name="qualification"
              value={form.qualification}
              onChange={handleChange}
              placeholder="e.g. M.Sc, B.Ed"
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="teacher-status" className="mb-2 block font-medium text-slate-700">
              Status
            </label>
            <select
              id="teacher-status"
              name="status"
              value={form.status}
              onChange={handleChange}
              className={inputClassName}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="flex items-end gap-3 md:col-span-2 xl:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-blue-900 px-7 py-3.5 font-semibold text-white transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Plus size={18} />
              {saving
                ? "Saving..."
                : editing
                  ? "Save Changes"
                  : "Add Teacher"}
            </button>

            {editing && (
              <button
                type="button"
                onClick={cancelEdit}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <X size={18} />
                Cancel
              </button>
            )}
          </div>
        </form>
      </GlassPanel>

      <GlassPanel>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-slate-900">All Teachers</h2>
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search teachers..."
              className="rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
            />
          </div>
        </div>

        {loading ? (
          <p className="py-10 sm:py-16 text-center font-semibold text-slate-500">
            Loading teachers...
          </p>
        ) : loadError ? (
          <p className="py-10 sm:py-16 text-center font-semibold text-red-600">
            {loadError}
          </p>
        ) : filtered.length === 0 ? (
          <div className="py-10 sm:py-16 text-center">
            <UserCog size={56} className="mx-auto text-slate-300" />
            <h3 className="mt-6 text-2xl font-bold text-slate-900">
              {teachers.length === 0
                ? "No Teachers Yet"
                : "No Matching Teachers"}
            </h3>
            <p className="mt-2 text-slate-500">
              {teachers.length === 0
                ? "Add your first teacher using the form above."
                : "Try a different search."}
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((teacher) => (
              <article
                key={teacher.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-xl font-black text-blue-700">
                    {teacher.name?.charAt(0)?.toUpperCase() || "T"}
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      teacher.status === "inactive"
                        ? "bg-slate-100 text-slate-500"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {teacher.status === "inactive" ? "Inactive" : "Active"}
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-bold text-slate-900">
                  {teacher.name}
                </h3>
                <p className="mt-1 font-semibold text-blue-700">
                  {teacher.subject}
                  {teacher.classes ? ` · ${teacher.classes}` : ""}
                </p>
                {teacher.qualification && (
                  <p className="mt-1 text-slate-500">
                    {teacher.qualification}
                  </p>
                )}

                <div className="mt-5 space-y-2 text-slate-600">
                  {teacher.phone && (
                    <a
                      href={`tel:${teacher.phone}`}
                      className="flex items-center gap-2 hover:text-blue-700"
                    >
                      <Phone size={16} /> {teacher.phone}
                    </a>
                  )}
                  {teacher.email && (
                    <a
                      href={`mailto:${teacher.email}`}
                      className="flex items-center gap-2 break-all hover:text-blue-700"
                    >
                      <Mail size={16} /> {teacher.email}
                    </a>
                  )}
                </div>

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => startEdit(teacher)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    <Pencil size={16} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(teacher)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 font-semibold text-red-600 transition hover:bg-red-100"
                  >
                    <Trash2 size={16} /> Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </GlassPanel>
    </div>
  );
}
