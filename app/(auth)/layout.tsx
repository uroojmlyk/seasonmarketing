// FILE PATH: app/(auth)/layout.tsx   (REPLACE)
// Sign in / Sign up / Reset password ka layout.
// Poore page ke peeche ghar ki photo (halki kaali), beech me card:
// card ka left hissa transparent black (photo nazar aati hai), right hissa white form.
// Neeche bari tagline (sirf tablet / desktop, mobile par jagah bachane ke liye nahi) aur dark footer.
// Bari screens: logo card ke saath seedh me, footer hamesha neeche (khali jagah nahi).
import Image from "next/image";
import Link from "next/link";
import BrandLogo from "@/components/ui/BrandLogo";

const CONTACT = {
  phone: "+92 340 5728128",
  phoneTel: "+923405728128",
  email: "ceo@seasonmarketing.com.pk",
  office: "Office No. 181, Main Double Road, G-15/3, Islamabad",
};

const LINKS = [
  { href: "/buy", label: "Buy" },
  { href: "/rent", label: "Rent" },
  { href: "/sell", label: "Sell" },
  { href: "/agents", label: "Agents" },
  { href: "/societies", label: "Societies" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
  { href: "/help", label: "Help" },
];

function Brand() {
  return (
    <Link href="/" aria-label="Season Marketing home" className="inline-flex items-center text-white">
      <BrandLogo className="h-11" />
    </Link>
  );
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate flex min-h-[calc(100svh/var(--z))] flex-col bg-ink text-white">
      {/* Background photo (scroll par apni jagah rehti hai) */}
      <div aria-hidden="true" className="fixed inset-0 -z-10">
        <Image src="/images/project-2.jpg" alt="" fill priority sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/75" />
      </div>

      <header className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between px-4 sm:h-20 sm:px-6 2xl:max-w-[1360px]">
        <Brand />
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/20 backdrop-blur-sm transition-colors hover:bg-white/20"
        >
          <span className="hidden sm:inline">Back to website</span>
          <span className="sm:hidden">Home</span>
        </Link>
      </header>

      <main className="flex-1 px-2.5 pb-6 pt-1 sm:px-6 sm:pb-14 sm:pt-4">{children}</main>

      <section aria-hidden="true" className="hidden px-4 pb-12 text-center sm:block sm:pb-16">
        <p className="font-wide text-[2.4rem] leading-none text-white sm:text-[4rem] lg:text-[5.25rem]">
          Your next home starts here
        </p>
      </section>

      <footer className="bg-ink text-white/70">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.2fr_1fr_1fr]">
          <nav aria-label="Footer">
            <p className="text-sm font-semibold text-white">Explore</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="text-sm font-semibold text-white">Talk to us</p>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <a href={`tel:${CONTACT.phoneTel}`} className="inline-flex items-center gap-2.5 hover:text-white">
                  {CONTACT.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-2.5 break-all hover:text-white">
                  {CONTACT.email}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Office</p>
            <p className="mt-3 text-sm leading-relaxed">
              {CONTACT.office}
            </p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-[13px] sm:px-6">
            <p>© {new Date().getFullYear()} Season Marketing. All rights reserved.</p>
            <div className="flex gap-5">
              <Link href="/legal/terms" className="hover:text-white">
                Terms
              </Link>
              <Link href="/legal/privacy" className="hover:text-white">
                Privacy
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}