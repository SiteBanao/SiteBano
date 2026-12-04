"use client";

import Link from "next/link";
import { useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { demoTurn } from "@/components/brand3d/chapters";
import { getPackage } from "@/data/packages";
import type { DemoProject } from "@/data/portfolio";
import { cn } from "@/lib/utils";

type Demo = Pick<DemoProject, "slug" | "name" | "industry" | "packageId">;

/**
 * 3D chapter: the nine demo designs on a curved row that turns with scroll.
 * The design in the middle is named below with a link to open it, and on wider
 * screens every design is listed as a link too.
 */
export function DemosChapter({ demos }: { demos: Demo[] }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [index, setIndex] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setIndex(Math.round(demoTurn(v, demos.length))));
  const current = demos[index];
  const pkg = getPackage(current.packageId);

  return (
    <section
      ref={ref}
      data-chapter="demos"
      aria-labelledby="designs-3d-title"
      className="only-3d chapter-3d relative h-[400svh] bg-canvas"
    >
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        <div className="mx-auto w-full max-w-[1360px] px-5 pt-[8svh] sm:px-10">
          <h2 id="designs-3d-title" className="text-[clamp(2rem,4vw,3.5rem)] leading-[1.05] text-night">
            Start from a design you like
          </h2>
          <p className="mt-4 max-w-[54ch] text-[17px] leading-relaxed text-night-soft sm:text-lg">
            Nine starting points for different kinds of business. Pick one and we change the name, colours, photos
            and words to make it yours. All nine are demos for fictional businesses.
          </p>
        </div>

        <div data-anchor="demos" aria-hidden className="mx-auto min-h-0 w-full max-w-[1360px] flex-1" />

        <div className="mx-auto w-full max-w-[1360px] px-5 pb-28 sm:px-10 sm:pb-32">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <p>
              <span className="block text-[14px] text-mist">
                {current.industry}
                {pkg ? `, ${pkg.name} package` : null}
              </span>
              <span className="mt-1 block font-clash text-[clamp(1.4rem,2.4vw,2rem)] font-semibold text-night">
                {current.name}
              </span>
            </p>
            <p className="flex gap-6 text-[15px] font-medium">
              <Link
                href={`/portfolio/${current.slug}`}
                className="text-night underline decoration-signal decoration-2 underline-offset-[6px] hover:text-signal-deep focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
              >
                Open the live demo
              </Link>
              <Link
                href="/portfolio"
                className="text-night-soft underline decoration-night/25 underline-offset-[6px] hover:text-night md:hidden"
              >
                All nine designs
              </Link>
            </p>
          </div>
          <ul aria-label="All demo designs" className="mt-5 hidden flex-wrap gap-x-5 gap-y-2 text-[14px] md:flex">
            {demos.map((d, i) => (
              <li key={d.slug}>
                <Link
                  href={`/portfolio/${d.slug}`}
                  className={cn(
                    "rounded-sm transition-colors hover:text-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                    i === index ? "text-night" : "text-night/45",
                  )}
                >
                  {d.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
