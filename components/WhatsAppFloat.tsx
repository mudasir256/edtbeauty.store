import { site, waLink } from "@/lib/site";
import { IconWhatsApp } from "./Icons";

export function WhatsAppFloat() {
  return (
    <a
      href={waLink(site.whatsapp, "Assalam o Alaikum, mujhe order ke baare mein madad chahiye.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-30 hidden h-14 w-14 cursor-pointer place-items-center rounded-full bg-leaf text-white shadow-lift transition hover:scale-105 hover:bg-leaf-dark md:grid"
    >
      <IconWhatsApp className="h-7 w-7" />
    </a>
  );
}
