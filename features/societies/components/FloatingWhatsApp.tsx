// FILE PATH: features/societies/components/FloatingWhatsApp.tsx   (NEW)
//
// Har society screen par floating WhatsApp button (left side, taake Chatbot (right) se na takraye).

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCommentDots } from "@fortawesome/free-solid-svg-icons";
import { whatsappLink } from "@/lib/constants/season";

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
      className="fixed bottom-5 left-4 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-emerald-500 px-5 text-sm font-bold text-white shadow-xl shadow-emerald-900/30 transition hover:bg-emerald-600 sm:left-6"
    >
      <FontAwesomeIcon icon={faCommentDots} className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}