import {
  Phone,
  Mail,
  MapPin,
  GraduationCap,
} from "lucide-react";

import { FaInstagram } from "react-icons/fa";

import Container from "../ui/Container";
import useSiteSettings from "../../hooks/useSiteSettings";

export default function Footer() {
  const settings = useSiteSettings();

  return (
    <footer className="relative overflow-hidden bg-[#08152E] text-white">

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,.18),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(245,180,0,.15),transparent_35%)]" />

      <Container className="relative pb-24 pt-12 sm:py-20">

        <div className="grid gap-16 lg:grid-cols-[1.3fr_1fr_1fr]">

          {/* Left */}

          <div>

            <h2 className="text-4xl font-bold">
              {settings.name}
            </h2>

            <p className="mt-3 text-amber-400">
              {settings.tagline}
            </p>

            <p className="mt-8 max-w-md leading-8 text-blue-100">
              Premium coaching for Classes VI–X with concept-based learning,
              individual attention and consistent academic excellence.
            </p>

            <div className="mt-8 flex gap-4">

           <a
                href={settings.instagram}
                aria-label="Manthan Nova on Instagram"
                target="_blank"
                rel="noopener noreferrer"
                 className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 transition-all duration-300 hover:bg-gradient-to-r hover:from-pink-500 hover:via-purple-500 hover:to-orange-500"
>
  <FaInstagram size={22} />
</a>


            </div>

          </div>

          {/* Contact */}

          <div>

            <h3 className="text-2xl font-bold">
              Contact
            </h3>

            <div className="mt-8 space-y-6">

              <div className="flex gap-4">

                <Phone className="mt-1 text-amber-400" />

                <span>{settings.phone}</span>

              </div>

              <div className="flex gap-4">

                <Mail className="mt-1 text-amber-400" />

                <span>
                  {settings.email}
                </span>

              </div>

              <div className="flex gap-4">

                <MapPin className="mt-1 text-amber-400" />

                <span>
                  {settings.location}
                </span>

              </div>

            </div>

          </div>

          {/* Subjects */}

          <div>

            <h3 className="text-2xl font-bold">
             Focused Subjects
            </h3>

            <div className="mt-8 space-y-5">

              {settings.subjects.map((subject) => (

                <div
                  key={subject}
                  className="flex items-center gap-3"
                >

                  <GraduationCap
                    size={18}
                    className="text-amber-400"
                  />

                  <span>{subject}</span>

                </div>

              ))}

            </div>

          </div>

        </div>

        <div className="mt-16 border-t border-white/10 pt-8 text-center text-blue-200">

          © {new Date().getFullYear()} {settings.name}. All Rights Reserved.

        </div>

      </Container>

    </footer>
  );
}