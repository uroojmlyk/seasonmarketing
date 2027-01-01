// FILE PATH: components/ui/Chatbot.tsx   (REPLACE)
"use client";
// FILE PATH: components/ui/Chatbot.tsx   (REPLACE)
// Chhota help chat: sawal par tap karo, jawab usi waqt, sath us kaam ka link.
// Neeche hamesha WhatsApp aur Call, taake jo parh na sake wo seedha baat kar le.
// Number aur email lib/constants se aate hain, yahan kuch hard-code nahi.
// Dhyan: bahar wale div ki classes "fixed bottom-6 right-6" mat badlein. Property page ka
// MobileContactBar inhi se button ko apni bar ke upar uthata hai.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faComment, faCommentDots, faPhone, faXmark } from "@fortawesome/free-solid-svg-icons";
import BrandLogo from "@/components/ui/BrandLogo";
import { SEASON, whatsappLink } from "@/lib/constants/season";

interface Topic {
  id: number;
  question: string;
  answer: string;
  link: { label: string; href: string };
}

const TOPICS: Topic[] = [
  {
    id: 1,
    question: "How do I post a property?",
    answer: "Press the orange 'Post property' button. Make a free account, add photos, then fill in the property details.",
    link: { label: "Post property", href: "/dashboard/listings/new" },
  },
  {
    id: 2,
    question: "Is my personal data secure?",
    answer: "Yes, your data is secure. Your contact details are only shared when you choose to enquire about a property.",
    link: { label: "Read privacy policy", href: "/legal/privacy" },
  },
  {
    id: 3,
    question: "How do I verify an agent?",
    answer: "Look for the 'Verified' badge on the agent's profile. We check identity and authority before giving this badge.",
    link: { label: "See agents", href: "/agents" },
  },
  {
    id: 4,
    question: "What are the listing rules?",
    answer: "Listings must be accurate. False prices, duplicate ads and misleading information are removed by our team.",
    link: { label: "Read listing rules", href: "/legal/listing-rules" },
  },
];

interface Message {
  type: "bot" | "user";
  text: string;
  link?: Topic["link"];
}

const REPLY_DELAY = 600;

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ type: "bot", text: "Hello! What do you need help with?" }]);
  const [asked, setAsked] = useState<number[]>([]);
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sirf chat ka dabba scroll hota hai, page nahi hilta
  useEffect(() => {
    const el = scrollRef.current;
    if (el && messages.length > 1) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setIsOpen(false);
      launcherRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const ask = (t: Topic) => {
    if (typing) return;
    setMessages((prev) => [...prev, { type: "user", text: t.question }]);
    setAsked((prev) => [...prev, t.id]);
    setTyping(true);
    timer.current = setTimeout(() => {
      setMessages((prev) => [...prev, { type: "bot", text: t.answer, link: t.link }]);
      setTyping(false);
    }, REPLY_DELAY);
  };

  const left = TOPICS.filter((t) => !asked.includes(t.id));

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      {/* Chat */}
      <div
        role="dialog"
        aria-label="Season Marketing help"
        inert={!isOpen}
        className={`absolute bottom-full right-0 mb-3 flex max-h-[min(430px,calc(100svh/var(--z,1)-190px))] w-[min(312px,calc(100vw/var(--z,1)-48px))] origin-bottom-right flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_-16px_rgba(10,10,10,0.38)] ring-1 ring-black/10 transition-[opacity,transform,visibility] duration-200 ease-out motion-reduce:transition-none ${
          isOpen ? "visible scale-100 opacity-100" : "pointer-events-none invisible scale-95 opacity-0"
        }`}
      >
        <div className="flex h-[52px] shrink-0 items-center justify-between bg-[#0a0a0a] pl-4 pr-2 text-white">
          <BrandLogo className="h-8" />
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close chat"
            className="flex h-10 w-10 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <FontAwesomeIcon icon={faXmark} className="!h-4" />
          </button>
        </div>

        <div ref={scrollRef} aria-live="polite" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 [scrollbar-width:thin]">
          <div className="flex flex-col gap-3">
            {messages.map((m, i) =>
              m.type === "user" ? (
                <p key={i} className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-[#0a0a0a] px-3.5 py-2 text-[14px] leading-snug text-white">
                  {m.text}
                </p>
              ) : (
                <div key={i} className="max-w-[92%] self-start text-[14px] leading-relaxed text-neutral-800">
                  <p className={i === 0 ? "text-[15px] font-semibold text-ink" : ""}>{m.text}</p>
                  {m.link && (
                    <Link href={m.link.href} onClick={() => setIsOpen(false)} className="mt-1 inline-flex min-h-[36px] items-center gap-2 font-semibold text-brand-700 hover:text-brand-600">
                      {m.link.label}
                      <FontAwesomeIcon icon={faArrowRight} className="!h-3" />
                    </Link>
                  )}
                </div>
              ),
            )}

            {typing && (
              <div role="status" aria-label="Writing an answer" className="flex h-6 items-center gap-1 self-start">
                {[0, 150, 300].map((d) => (
                  <span key={d} style={{ animationDelay: `${d}ms` }} className="h-1.5 w-1.5 animate-pulse rounded-full bg-neutral-400" />
                ))}
              </div>
            )}

            {!typing && left.length > 0 && (
              <div className="flex flex-col items-start gap-2">
                {left.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => ask(t)}
                    className="min-h-[40px] rounded-full border border-neutral-300 px-3.5 py-2 text-left text-[13.5px] font-medium leading-snug text-ink transition-colors hover:border-brand-500 hover:bg-brand-50"
                  >
                    {t.question}
                  </button>
                ))}
              </div>
            )}

            {!typing && left.length === 0 && (
              <p className="text-[13.5px] leading-relaxed text-neutral-600">Still need help? Message or call us below.</p>
            )}
          </div>
        </div>

        <div className="grid shrink-0 grid-cols-2 divide-x divide-neutral-200 border-t border-neutral-200">
          <a
            href={whatsappLink("Hello, I need help with Season Marketing.")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 text-[14px] font-semibold text-[#0f7a3d] transition-colors hover:bg-emerald-50"
          >
            <FontAwesomeIcon icon={faComment} className="!h-4" />
            WhatsApp
          </a>
          <a href={SEASON.phoneHref} className="flex h-12 items-center justify-center gap-2 text-[14px] font-semibold text-ink transition-colors hover:bg-neutral-100">
            <FontAwesomeIcon icon={faPhone} className="!h-3.5" />
            Call us
          </a>
        </div>
      </div>

      {/* Gol button */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close support chat" : "Open support chat"}
        className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-brand-500 text-white shadow-[0_10px_28px_-8px_rgba(10,10,10,0.5)] transition-colors hover:bg-brand-600"
      >
        <FontAwesomeIcon icon={isOpen ? faXmark : faCommentDots} className={isOpen ? "!h-5" : "!h-[22px]"} />
      </button>
    </div>
  );
}