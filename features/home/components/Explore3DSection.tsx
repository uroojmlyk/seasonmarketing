// FILE PATH: features/home/components/Explore3DSection.tsx   (REPLACE)
// 3D project explorer ka taaruf: poori screen ki video, ek bari line, ek button.
// Video sirf jab section screen ke qareeb aaye tab load hoti hai (~0.3 MB).
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { EXPLORE_REEL } from "@/lib/constants/hero-media";
import { PROJECTS } from "@/lib/constants/projects";
import { BTN_ORANGE } from "./HomeUI";

const STEPS = ["Pick a tower", "Pick a floor", "Pick a flat", "Walk inside"];

export default function Explore3DSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const project = PROJECTS[0];
  const href = project ? `/projects/${project.slug}` : "/projects";

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let loaded = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!loaded) {
            loaded = true;
            v.src = EXPLORE_REEL.video;
          }
          v.play().catch(() => {});
        } else if (loaded) v.pause();
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <section className="relative isolate flex min-h-[620px] flex-col justify-end overflow-hidden bg-ink text-white lg:min-h-[min(860px,calc(100svh/var(--z)))]">
      <video ref={videoRef} muted loop playsInline preload="none" poster={EXPLORE_REEL.poster} aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(10,10,10,0.95)_0%,rgba(10,10,10,0.55)_45%,rgba(10,10,10,0.1)_80%)]" />

      <div className="mx-auto w-full max-w-7xl px-4 pb-10 pt-40 sm:px-6 lg:px-8 lg:pb-14">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="max-w-4xl font-wide text-[2.5rem] leading-[1] sm:text-[4rem] lg:text-[5.25rem]">See your flat before it is built</h2>
          <Link href={href} className={`${BTN_ORANGE} shrink-0 self-start lg:mb-2 lg:self-auto`}>
            Open the 3D tour
          </Link>
        </div>
        <ul className="mt-9 grid grid-cols-2 gap-y-2 border-t border-white/30 pt-5 text-[17px] font-semibold sm:grid-cols-4 lg:mt-14 lg:text-[20px]">
          {STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}