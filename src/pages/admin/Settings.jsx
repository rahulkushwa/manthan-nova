import { useEffect, useState } from "react";
import {
  Globe,
  KeyRound,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Save,
  Settings as SettingsIcon,
  ShieldCheck,
} from "lucide-react";
import { sendPasswordResetEmail } from "firebase/auth";
import toast from "react-hot-toast";

import GlassPanel from "../../components/ui/GlassPanel";
import useAuth from "../../hooks/useAuth";
import auth from "../../firebase/auth";
import { siteConfig } from "../../data/siteConfig";
import {
  getInstituteSettings,
  saveInstituteSettings,
} from "../../services/settingsService";

const inputClassName =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100";

export default function Settings() {
  const { user, profile } = useAuth();

  const [form, setForm] = useState({
    name: siteConfig.name,
    tagline: siteConfig.tagline,
    phone: siteConfig.phone,
    whatsapp: siteConfig.whatsapp,
    email: siteConfig.email,
    location: siteConfig.location,
    instagram: siteConfig.instagram,
    admissionOpen: siteConfig.admissionOpen,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const settings = await getInstituteSettings();
        setForm({
          name: settings.name || siteConfig.name,
          tagline: settings.tagline || siteConfig.tagline,
          phone: settings.phone || siteConfig.phone,
          whatsapp: settings.whatsapp || siteConfig.whatsapp,
          email: settings.email || siteConfig.email,
          location: settings.location || siteConfig.location,
          instagram: settings.instagram || siteConfig.instagram,
          admissionOpen: settings.admissionOpen !== false,
        });
      } catch (error) {
        console.error(error);
        toast.error(
          "Could not load saved settings. Showing the current website defaults."
        );
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim() || !form.phone.trim()) {
      toast.error("Institute name and phone are required.");
      return;
    }

    try {
      setSaving(true);
      await saveInstituteSettings(form);
      toast.success(
        "Settings saved. The public website footer and contact details now use these values."
      );
    } catch (error) {
      console.error(error);
      toast.error(
        "Could not save settings. Your Firestore rules may need to allow the settings collection."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordReset() {
    if (!user?.email) return;

    const ok = window.confirm(
      `Send a password reset email to ${user.email}?`
    );
    if (!ok) return;

    try {
      setSendingReset(true);
      await sendPasswordResetEmail(auth, user.email);
      toast.success("Password reset email sent. Check your inbox.");
    } catch (error) {
      console.error(error);
      toast.error("Could not send the reset email. Please try again.");
    } finally {
      setSendingReset(false);
    }
  }

  const fields = [
    {
      name: "name",
      label: "Institute Name",
      icon: Globe,
      placeholder: "Manthan Nova",
    },
    {
      name: "tagline",
      label: "Tagline",
      icon: Globe,
      placeholder: "Learn. Think. Achieve.",
    },
    {
      name: "phone",
      label: "Phone",
      icon: Phone,
      placeholder: "9064911725",
      type: "tel",
    },
    {
      name: "whatsapp",
      label: "WhatsApp Number (with country code)",
      icon: MessageCircle,
      placeholder: "919064911725",
      type: "tel",
    },
    {
      name: "email",
      label: "Email",
      icon: Mail,
      placeholder: "novamanthan@gmail.com",
      type: "email",
    },
    {
      name: "instagram",
      label: "Instagram URL",
      icon: Globe,
      placeholder: "https://www.instagram.com/manthanova",
      type: "url",
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-10">
      <GlassPanel className="overflow-hidden bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 text-white">
        <div className="flex items-center gap-5">
          <div className="rounded-3xl bg-white/20 p-5">
            <SettingsIcon size={42} />
          </div>
          <div>
            <h1 className="text-4xl font-black">Settings</h1>
            <p className="mt-3 max-w-2xl text-blue-100">
              Institute details shown on the public website, plus your admin
              account.
            </p>
          </div>
        </div>
      </GlassPanel>

      <GlassPanel>
        <h2 className="text-2xl font-bold text-slate-900">
          Institute Details
        </h2>
        <p className="mt-2 text-slate-500">
          These values update the website footer, contact page and WhatsApp
          button. If nothing is saved yet, the built-in defaults are shown.
        </p>

        <form onSubmit={handleSubmit} className="mt-8">
          <div className="grid gap-5 md:grid-cols-2">
            {fields.map((field) => (
              <div key={field.name}>
                <label
                  htmlFor={`settings-${field.name}`}
                  className="mb-2 block font-medium text-slate-700"
                >
                  {field.label}
                </label>
                <input
                  id={`settings-${field.name}`}
                  name={field.name}
                  type={field.type || "text"}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  disabled={loading}
                  className={inputClassName}
                />
              </div>
            ))}

            <div className="md:col-span-2">
              <label
                htmlFor="settings-location"
                className="mb-2 flex items-center gap-2 font-medium text-slate-700"
              >
                <MapPin size={16} /> Location
              </label>
              <input
                id="settings-location"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="East College Para, Near Bal Krishna School, Raniganj, West Bengal"
                disabled={loading}
                className={inputClassName}
              />
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 md:col-span-2">
              <input
                type="checkbox"
                name="admissionOpen"
                checked={form.admissionOpen}
                onChange={handleChange}
                className="h-5 w-5 accent-blue-700"
              />
              <span>
                <span className="block font-bold text-slate-900">
                  Admissions Open
                </span>
                <span className="text-sm text-slate-500">
                  Keep this on while you are accepting new students and free
                  demo bookings.
                </span>
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving || loading}
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-blue-900 px-7 py-3.5 font-semibold text-white transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Save size={18} />
            {saving ? "Saving..." : loading ? "Loading..." : "Save Settings"}
          </button>
        </form>
      </GlassPanel>

      <GlassPanel>
        <h2 className="flex items-center gap-3 text-2xl font-bold text-slate-900">
          <ShieldCheck className="text-blue-700" />
          Admin Account
        </h2>

        <dl className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <dt className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Logged In As
            </dt>
            <dd className="mt-2 break-all text-lg font-bold text-slate-900">
              {user?.email || "—"}
            </dd>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <dt className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Role
            </dt>
            <dd className="mt-2 text-lg font-bold capitalize text-slate-900">
              {profile?.role || "admin"}
            </dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={handlePasswordReset}
          disabled={sendingReset || !user?.email}
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-6 py-3 font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <KeyRound size={18} />
          {sendingReset
            ? "Sending..."
            : "Email Me A Password Reset Link"}
        </button>
      </GlassPanel>
    </div>
  );
}
