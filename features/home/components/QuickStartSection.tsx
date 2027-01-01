// FILE PATH: features/home/components/QuickStartSection.tsx   (REPLACE)
// "What are you looking for?": 5 bari tasveerein, kinare se kinare tak. Tasveer dekh kar hi samajh aa jata hai.
// Laptop: jis par mouse jaye wo chaura hota hai (sirf CSS, koi JavaScript nahi).
// Mobile: pehli tasveer poori chaurai, baqi do do.
import Image from "next/image";
import Link from "next/link";
import InView from "./InView";
import { TITLE } from "./HomeUI";

const ROWS = [
  { title: "Buy a home", text: "Houses, flats and portions", href: "/properties?intent=buy&category=homes", image: "/images/house-3.jpg", pos: "50% 60%" },
  { title: "Rent a home", text: "Pay monthly", href: "/properties?intent=rent&category=homes", image: "/images/flat-3.jpg", pos: "50% 50%" },
  { title: "Buy a plot", text: "Build your own", href: "/properties?intent=buy&category=plots", image: "/images/plot-2.jpg", pos: "50% 60%" },
  { title: "Shops, offices", text: "For your business", href: "/properties?intent=buy&category=commercial", image: "/images/office-2.jpg", pos: "50% 50%" },
  { title: "New projects", text: "Pay in instalments", href: "/projects", image: "/images/islamabadhero.jpg", pos: "50% 40%" },
];

export default function QuickStartSection() {
  return (
    <section className="bg-white text-ink">
      <InView className="mx-auto max-w-7xl px-4 pb-8 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pb-14 lg:pt-28">
        <h2 className={`rv rv-mask ${TITLE}`}>What are you looking for?</h2>
      </InView>
      <ul className="grid grid-cols-2 gap-1 lg:flex lg:h-[600px]">
        {ROWS.map((r, i) => (
          <li
            key={r.title}
            className={`min-w-0 lg:flex-1 lg:transition-[flex-grow] lg:duration-500 lg:ease-out lg:hover:flex-[1.9] lg:has-[:focus-visible]:flex-[1.9] ${i === 0 ? "col-span-2 lg:flex-[1.5]" : ""}`}
          >
            <Link href={r.href} prefetch={false} className={`group relative block h-full overflow-hidden bg-neutral-900 text-white focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-brand-500 ${i === 0 ? "aspect-[5/4] sm:aspect-[2/1]" : "aspect-[4/5] sm:aspect-[4/3]"} lg:aspect-auto`}>
              {/* Tasveer ki chaurai tay hai, is liye khulte waqt khinchti nahi */}
              <Image src={r.image} alt="" fill sizes="(min-width:1024px) 40vw, (min-width:640px) 50vw, 100vw" style={{ objectPosition: r.pos }} className="object-cover" />
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/85 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 block p-4 sm:p-6 lg:p-5 xl:p-7">
                <span className={`block font-wide leading-[1.05] ${i === 0 ? "text-[2rem]" : "text-[1.375rem]"} sm:text-[1.75rem] lg:whitespace-nowrap lg:text-[1.25rem] xl:text-[1.75rem]`}>{r.title}</span>
                <span className="mt-1.5 block text-[15px] text-white/85 lg:whitespace-nowrap lg:text-[15px] xl:text-[17px]">{r.text}</span>
              </span>
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 origin-left scale-x-0 bg-brand-500 transition-transform duration-500 group-hover:scale-x-100" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}