import { useState } from "react";
import {
  ArrowRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { Link } from "react-router-dom";
import { FaInstagram } from "react-icons/fa";

import PageHero from "../components/shared/PageHero";
import Container from "../components/ui/Container";
import useSiteSettings from "../hooks/useSiteSettings";

function buildContactOptions(settings) {
  return [
  {
    icon: Phone,
    title: "Call Us",
    value: `+91 ${settings.phone}`,
    description: "Talk to us about admissions, batches and demo classes.",
    href: `tel:+91${settings.phone}`,
    action: "Call now",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp",
    value: `+91 ${settings.phone}`,
    description: "Send us a message and we will reply as soon as we can.",
    href: `https://wa.me/${settings.whatsapp}`,
    action: "Chat on WhatsApp",
    external: true,
  },
  {
    icon: Mail,
    title: "Email",
    value: settings.email,
    description: "Write to us for any admission or course enquiry.",
    href: `mailto:${settings.email}`,
    action: "Send an email",
  },
  {
    icon: MapPin,
    title: "Visit Us",
    value: settings.location,
    description: "Drop in to see the centre and meet the teacher.",
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `Manthan Nova, ${settings.location}`
    )}`,
    action: "Get directions",
    external: true,
  },
];
}

export default function Contact() {
  const settings = useSiteSettings();
  const contactOptions = buildContactOptions(settings);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    studentClass: "Class 6",
    message: "",
  });

  function handleChange(event) {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const lines = [
      "Hello Manthan Nova, I have an enquiry.",
      "",
      `Name: ${form.name.trim()}`,
      `Phone: ${form.phone.trim()}`,
      `Student class: ${form.studentClass}`,
    ];

    if (form.message.trim()) {
      lines.push(`Message: ${form.message.trim()}`);
    }

    window.open(
      `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
        lines.join("\n")
      )}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const inputClassName =
    "w-full rounded-xl border border-slate-300 px-4 py-4 outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100";

  return (
    <>
      <PageHero
        badge="Contact Us"
        title="We Would Love To Hear From You"
        subtitle="Questions about admissions, batches, fees or a free demo class? Call, WhatsApp or visit us — whichever is easiest for you."
      />

      <section className="bg-slate-50 py-14 sm:py-24">
        <Container>
          <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
            {contactOptions.map((option) => {
              const Icon = option.icon;

              return (
                <article
                  key={option.title}
                  className="flex flex-col rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 transition duration-500 hover:-translate-y-2 hover:shadow-2xl"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h2 className="mt-6 text-2xl font-bold text-slate-900">
                    {option.title}
                  </h2>
                  <p className="mt-3 font-semibold leading-7 text-slate-800">
                    {option.value}
                  </p>
                  <p className="mt-2 flex-1 leading-7 text-slate-600">
                    {option.description}
                  </p>
                  <a
                    href={option.href}
                    {...(option.external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="mt-6 inline-flex items-center gap-2 font-semibold text-blue-700 transition hover:gap-3"
                  >
                    {option.action}
                    <ArrowRight className="h-5 w-5" />
                  </a>
                </article>
              );
            })}
          </div>

          <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div className="rounded-[32px] bg-[#08152E] p-8 text-white lg:p-10">
              <h2 className="text-3xl font-bold">Admissions Are Open</h2>
              <p className="mt-4 leading-8 text-blue-100">
                Manthan Nova offers focused {settings.subjects.join(", ")}{" "}
                coaching for {settings.classes} across{" "}
                {settings.boards.join(", ")}, with small batches of{" "}
                {settings.batchSize.toLowerCase()} and a free demo class
                before you decide.
              </p>

              <Link
                to="/admission"
                className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-400 px-7 py-3.5 font-semibold text-slate-900 transition hover:scale-[1.02]"
              >
                Book A Free Demo Class
                <ArrowRight className="h-5 w-5" />
              </Link>

              <a
                href={settings.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 flex items-center gap-3 font-semibold text-blue-100 transition hover:text-white"
              >
                <FaInstagram size={20} />
                Follow @manthanova on Instagram
              </a>
            </div>

            <div className="rounded-[32px] bg-white p-8 shadow-[0_15px_50px_rgba(15,23,42,.08)] lg:p-10">
              <h2 className="text-3xl font-bold text-slate-900">
                Send An Enquiry
              </h2>
              <p className="mt-3 leading-7 text-slate-600">
                Fill this in and we will open WhatsApp with your message ready
                to send.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 grid gap-6 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block font-medium text-slate-700"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="mb-2 block font-medium text-slate-700"
                  >
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className={inputClassName}
                  />
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="contact-class"
                    className="mb-2 block font-medium text-slate-700"
                  >
                    Student Class
                  </label>
                  <select
                    id="contact-class"
                    name="studentClass"
                    value={form.studentClass}
                    onChange={handleChange}
                    className={inputClassName}
                  >
                    <option>Class 6</option>
                    <option>Class 7</option>
                    <option>Class 8</option>
                    <option>Class 9</option>
                    <option>Class 10</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="contact-message"
                    className="mb-2 block font-medium text-slate-700"
                  >
                    Message (Optional)
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us what you would like to know..."
                    className={inputClassName}
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-blue-900 px-8 py-4 text-lg font-semibold text-white transition hover:scale-[1.02] md:col-span-2"
                >
                  <MessageCircle className="h-5 w-5" />
                  Send Via WhatsApp
                </button>
              </form>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
