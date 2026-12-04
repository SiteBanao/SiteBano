"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { routeStep } from "@/components/brand3d/chapters";
import { cn } from "@/lib/utils";
import { steps } from "../BuildStory";

/**
 * 3D chapter: the process as a route with five stops. The step on the left opens
 * as the little browser window reaches its stop. All five texts stay in the page
 * for screen readers; only the open one is visible.
 */
export function RouteChapter() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [step, setStep] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setStep(routeStep(v)));

  return (
    <section
      ref={ref}
      data-chapter="route"
      aria-labelledby="route-title"
      className="only-3d chapter-3d relative h-[440svh] bg-canvas"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="mx-auto grid h-full max-w-[1360px] grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-4 px-5 pt-[7svh] pb-28 sm:px-10 lg:grid-cols-12 lg:grid-rows-1 lg:items-center lg:gap-14 lg:py-0">
          <div className="lg:col-span-5">
            <h2 id="route-title" className="text-[clamp(2rem,4vw,3.5rem)] leading-[1.05] text-night">
              From one WhatsApp message to a live website
            </h2>
            <p className="mt-4 hidden max-w-[52ch] text-lg leading-relaxed text-night-soft sm:block">
              This is how every SiteBanao site gets made, shown on the same demo café.
            </p>
            <ol className="mt-6 space-y-1 sm:mt-8">
              {steps.map((s, i) => (
                <li
                  key={s.title}
                  aria-current={i === step ? "step" : undefined}
                  className={cn(
                    "border-l-2 py-1.5 pl-4 transition-colors duration-300",
                    i === step ? "border-signal" : "border-night/10",
                  )}
                >
                  <h3
                    className={cn(
                      "text-[17px] leading-snug transition-colors duration-300 sm:text-xl",
                      i === step ? "text-night" : "text-night/45",
                    )}
                  >
                    {s.title}
                  </h3>
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows] duration-500 ease-out",
                      i === step ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <p className="overflow-hidden text-[15px] leading-relaxed text-night-soft sm:text-base">
                      <span className="block max-w-[46ch] pt-1.5">{s.text}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div data-anchor="route" aria-hidden className="min-h-0 lg:col-span-7 lg:h-[72svh]" />
        </div>
      </div>
    </section>
  );
}
