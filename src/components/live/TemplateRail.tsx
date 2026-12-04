"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getPackage } from "@/data/packages";
import type { DemoProject } from "@/data/portfolio";

/**
 * A rail of real captures of every demo site. Each opens the live demo.
 * Scrolls by touch, trackpad, keyboard (it's focusable) or the two buttons.
 */
export function TemplateRail({ demos }: { demos: Pick<DemoProject, "slug" | "name" | "industry" | "packageId">[] }) {
  const rail = useRef<HTMLUListElement>(null);
  const scrollBy = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const button =
    "grid size-12 place-items-center rounded-[10px] bg-board text-night ring-1 ring-night/15 transition-colors hover:bg-canvas-deep focus-visible:outline-2 focus-visible:outline-signal active:bg-canvas-deep";

  return (
    <section aria-labelledby="designs-title" className="only-2d canvas-dots overflow-x-clip py-28 lg:py-36">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[44rem]">
            <h2 id="designs-title" className="text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.05] text-night">
              Start from a design you like
            </h2>
            <p className="mt-4 max-w-[54ch] text-lg leading-relaxed text-night-soft">
              Nine starting points for different kinds of business. Pick one and we change the name, colours, photos
              and words to make it yours. All nine are demos for fictional businesses.
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => scrollBy(-1)} className={button} aria-label="Previous designs">
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button type="button" onClick={() => scrollBy(1)} className={button} aria-label="Next designs">
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <ul
        ref={rail}
        tabIndex={0}
        aria-label="Demo website designs"
        // Line the first card up with the page's 1360px column, on every screen width.
        style={{
          paddingInline: "max(var(--rail-gutter), calc((100% - 1360px) / 2 + var(--rail-gutter)))",
          scrollPaddingInline: "max(var(--rail-gutter), calc((100% - 1360px) / 2 + var(--rail-gutter)))",
        }}
        className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-6 [--rail-gutter:1.25rem] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal sm:[--rail-gutter:2.5rem]"
      >
        {demos.map((d) => {
          const pkg = getPackage(d.packageId)!;
          return (
            <li key={d.slug} className="w-[82vw] max-w-[560px] shrink-0 snap-start sm:w-[60vw] lg:w-[520px]">
              <Link href={`/portfolio/${d.slug}`} className="group block focus-visible:outline-none">
                <span className="mb-2 flex items-baseline justify-between gap-4 text-[13px] text-mist">
                  <span className="truncate">{d.industry}</span>
                  <span className="shrink-0">{pkg.name} package</span>
                </span>
                <span className="relative block aspect-[1440/900] overflow-hidden rounded-[6px] bg-board shadow-[0_1px_2px_rgb(22_19_43/0.06),0_20px_40px_-24px_rgb(22_19_43/0.3)] ring-1 ring-night/10 transition-shadow group-hover:ring-2 group-hover:ring-signal group-focus-visible:ring-2 group-focus-visible:ring-signal">
                  <Image
                    src={`/live/site-${d.slug}.webp`}
                    alt={`${d.name}, a demo ${d.industry.toLowerCase()} website`}
                    fill
                    sizes="(min-width: 1024px) 520px, 82vw"
                    className="object-cover object-top"
                  />
                </span>
                <span className="mt-4 block font-clash text-xl font-semibold text-night">{d.name}</span>
                <span className="mt-1 block text-[15px] text-signal-deep underline decoration-signal/40 underline-offset-4 group-hover:decoration-signal">
                  Open the live demo
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
