"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { explodeParts, teardownStep } from "@/components/brand3d/chapters";
import { cn } from "@/lib/utils";

/**
 * 3D chapter: the café demo page pulls apart into its sections. The list names
 * each part as it lifts out of the stack. The empty `data-anchor` box is where
 * the 3D page is drawn.
 */
export function Teardown() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [step, setStep] = useState(-1);
  useMotionValueEvent(scrollYProgress, "change", (v) => setStep(teardownStep(v)));

  return (
    <section
      ref={ref}
      data-chapter="explode"
      aria-labelledby="teardown-title"
      className="only-3d chapter-3d relative h-[320svh] bg-canvas"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="mx-auto grid h-full max-w-[1360px] grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-6 px-5 pt-[8svh] pb-28 sm:px-10 lg:grid-cols-12 lg:grid-rows-1 lg:items-center lg:gap-14 lg:py-0">
          <div className="lg:col-span-5">
            <h2 id="teardown-title" className="text-[clamp(2rem,4vw,3.5rem)] leading-[1.05] text-night">
              A real page, taken apart
            </h2>
            <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-night-soft sm:text-lg">
              This is the café demo we built for this page. Every SiteBanao site is made of parts like these, chosen
              and arranged for your business.
            </p>
            <ol className="mt-6 grid grid-cols-2 gap-x-5 gap-y-2 text-[14px] leading-snug sm:mt-8 sm:block sm:space-y-3 sm:text-[17px]">
              {explodeParts.map((p, i) => (
                <li
                  key={p.label}
                  className={cn(
                    "flex items-baseline gap-3 transition-colors duration-300",
                    step === -1 ? "text-night-soft" : i === step ? "text-night" : "text-night/40",
                  )}
                >
                  <span className="font-clash text-[13px] font-semibold text-signal-deep tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {p.label}
                </li>
              ))}
            </ol>
          </div>
          <div data-anchor="explode" aria-hidden className="min-h-0 lg:col-span-7 lg:h-[82svh]" />
        </div>
      </div>
    </section>
  );
}
