// FILE PATH: features/societies/components/FloatingWhatsApp.tsx   (REPLACE)
//
// Chhota round WhatsApp button (asli logo). Chatbot (bottom-right) ke upar stack hota hai, takrata nahi.

import { whatsappLink } from "@/lib/constants/season";
import { WhatsAppIcon } from "./SocietyUI";

export function FloatingWhatsApp({ societyName }: { societyName?: string }) {
  const href = whatsappLink(
    societyName ? `Hi Season Marketing, I am interested in ${societyName}.` : "Hi Season Marketing, I am interested in a society."
  );
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
      className="fixed right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/25 ring-1 ring-black/5 transition hover:scale-105 sm:right-6 sm:h-14 sm:w-14"
      style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 5.25rem)" }}
    >
      <WhatsAppIcon className="h-6 w-6 sm:h-7 sm:w-7" />
    </a>
  );
}