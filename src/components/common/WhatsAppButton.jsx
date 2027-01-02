import { FaWhatsapp } from "react-icons/fa";
import useSiteSettings from "../../hooks/useSiteSettings";

export default function WhatsAppButton() {
  const settings = useSiteSettings();

  return (
    <a
      href={`https://wa.me/${settings.whatsapp}`}
      aria-label="Chat with Manthan Nova on WhatsApp"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-[999] flex h-16 w-16 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl transition-all duration-300 hover:scale-110 hover:bg-[#20ba5a]"
    >
      <FaWhatsapp size={34} />
    </a>
  );
}