// FILE PATH: components/ui/PageHero.tsx   (REPLACE)
// Andar ke sab pages (Agents, Agencies, About, Contact, Help, Legal, Projects, Advertise) ka ek hi header:
// poori chaurai ki tasveer, kaala saya, chhota raasta (Home / ...), bari heading aur ek line.
// image: /public ki tasveer (na do to Islamabad ki tasveer). children: heading ke neeche kuch bhi.
// overlap: neeche wala hissa header ke upar chadhta hai (search patti), us ke liye neeche jagah.
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

export interface Crumb {
  label: string;
  href?: string;
}

export default function PageHero({
  crumbs,
  title,
  text,
  children,
  overlap = false,
  image = "/images/hero/hero-margalla.jpg",
  position = "50% 50%",
}: {
  crumbs: Crumb[];
  title: ReactNode;
  text?: ReactNode;
  children?: ReactNode;
  overlap?: boolean;
  image?: string;
  position?: string;
}) {
  return (
    <header className={`relative isolate flex flex-col justify-end overflow-hidden bg-ink text-white ${overlap ? "min-h-[440px] lg:min-h-[560px]" : "min-h-[400px] lg:min-h-[520px]"}`}>
      <Image src={image} alt="" fill priority sizes="100vw" style={{ objectPosition: position }} className="hero-drift -z-20 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(10,10,10,0.95)_0%,rgba(10,10,10,0.68)_50%,rgba(10,10,10,0.4)_100%)]" />
      <div className={`mx-auto w-full max-w-7xl px-4 pt-28 sm:px-6 lg:px-8 lg:pt-36 ${overlap ? "pb-24 lg:pb-32" : "pb-10 lg:pb-16"}`}>
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2.5 text-[15px] text-white/75">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-2.5">
                {i > 0 && <span aria-hidden="true">/</span>}
                {c.href ? (
                  <Link href={c.href} className="transition-colors hover:text-brand-400">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="font-semibold text-white">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="hero-line mt-4 max-w-5xl font-wide text-[2.5rem] leading-[1.02] sm:text-[3.5rem] lg:text-[4.75rem]">
          <span>{title}</span>
        </h1>
        {text && <p className="hero-fade mt-4 max-w-2xl text-[17px] leading-relaxed text-white/90 lg:text-[20px]">{text}</p>}
        {children && <div className="hero-fade">{children}</div>}
      </div>
    </header>
  );
}