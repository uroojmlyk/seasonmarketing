// FILE PATH: features/societies/components/FloatingWhatsApp.tsx   (REPLACE)
//
// Chhota round WhatsApp button (asli logo). Pehle yeh shuru se hi fixed tha, is liye mobile par
// hero ke "at a glance" card ke upar baith jata tha (screenshot me Developer/Owner line par).
// Ab yeh sirf tab dikhta hai jab user thora scroll kar chuka ho (hero se aage), taake shuru me
// kisi content ko na dhake.
"use client";

import { useEffect, useState } from "react";
import { whatsappLink } from "@/lib/constants/season";
import { WhatsAppIcon } from "./SocietyUI";

export function FloatingWhatsApp({ societyName }: { societyName?: string }) {
  const [show, setShow] = useState(false);
  const href = whatsappLink(
    societyName ? `Hi Season Marketing, I am interested in ${societyName}.` : "Hi Season Marketing, I am interested in a society."
  );

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
      className={`fixed right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/25 ring-1 ring-black/5 transition-[opacity,transform] duration-300 hover:scale-105 sm:right-6 sm:h-14 sm:w-14 ${
        show ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0"
      }`}
      style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 5.25rem)" }}
    >
      <WhatsAppIcon className="h-6 w-6 sm:h-7 sm:w-7" />
    </a>
  );
}