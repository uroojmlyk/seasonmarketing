// FILE PATH: features/home/components/SellCtaSection.tsx   (REPLACE)
// Owners aur agents ke liye. Orange hissa: daayen bara ghar (logo wale A ki shakal) jis me asli ghar ki tasveer,
// scroll ke sath zameen se uthta hai. Baayen ek baat aur 2 buttons.
import Image from "next/image";
import Link from "next/link";
import InView from "./InView";
import { BTN } from "./HomeUI";

export default function SellCtaSection() {
  return (
    <section className="overflow-hidden bg-brand-500 text-ink">
      <InView className="mx-auto grid max-w-7xl px-4 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:gap-10 lg:px-8">
        <div className="flex flex-col justify-center pb-12 pt-16 sm:pt-24 lg:py-36">
          <h2 className="rv rv-mask font-wide text-[2.625rem] leading-[1] sm:text-[4rem] lg:text-[5.25rem]">Your buyer is already looking.</h2>
          <p className="rv mt-6 max-w-lg text-[18px] font-semibold leading-relaxed lg:text-[21px]">Post your property free. We check your papers, then buyers call you or message on WhatsApp.</p>
          <div className="rv mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/dashboard/listings/new" prefetch={false} className={`${BTN} bg-ink text-white hover:bg-white hover:text-ink`}>
              Post your property
            </Link>
            <Link href="/register?role=agent" prefetch={false} className={`${BTN} border-2 border-ink text-ink hover:bg-ink hover:text-white`}>
              I am an agent
            </Link>
          </div>
        </div>
        <div className="rise relative mx-auto h-[420px] w-[300px] self-end sm:h-[520px] sm:w-[380px] lg:h-[680px] lg:w-full lg:max-w-[470px]">
          <Image
            src="/images/property-1.jpg"
            alt="A house for sale at sunset"
            fill
            sizes="(max-width:1024px) 380px, 470px"
            className="object-cover object-[50%_70%] [clip-path:polygon(50%_0,100%_27%,100%_100%,0_100%,0_27%)]"
          />
        </div>
      </InView>
    </section>
  );
}