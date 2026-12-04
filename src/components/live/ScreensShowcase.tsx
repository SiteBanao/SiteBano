"use client";

import Image from "next/image";
import { m, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * The finished café site on three real screen sizes. As the visitor scrolls,
 * the laptop tilts back in 3D and the tablet and phone slide into place.
 * Every screen shows a real capture of the demo page at that width.
 * Frames are hardware only: no drawn browser bars or status bars.
 */

function Screen({ src, alt, ratio, sizes }: { src: string; alt: string; ratio: string; sizes: string }) {
  return (
    <div className="relative overflow-hidden bg-board" style={{ aspectRatio: ratio }}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover object-top" />
    </div>
  );
}

function LaptopFrame({ children }: { children: ReactNode }) {
  return (
    <div className="@container">
      <div className="mx-auto w-[88cqw] rounded-t-[2.2cqw] bg-[#121022] p-[1.1cqw] pb-[1.4cqw] shadow-[0_0_0_0.3cqw_#b9bcc6]">
        <div className="overflow-hidden rounded-[0.6cqw]">{children}</div>
      </div>
      <div className="h-[1.8cqw] rounded-b-[2cqw] bg-[linear-gradient(180deg,#eceef2,#c2c6ce_60%,#9a9fa9)]">
        <div className="mx-auto h-[0.7cqw] w-[13cqw] rounded-b-[0.8cqw] bg-[#aeb2ba]" />
      </div>
    </div>
  );
}

function TabletFrame({ children }: { children: ReactNode }) {
  return (
    <div className="@container">
      <div className="rounded-[7cqw] bg-[linear-gradient(145deg,#eceef1,#b9bdc4_40%,#dfe1e5_65%,#9ea3ab)] p-[1cqw]">
        <div className="rounded-[6.2cqw] bg-[#0d0c14] p-[4cqw]">
          <div className="overflow-hidden rounded-[2.6cqw]">{children}</div>
        </div>
      </div>
    </div>
  );
}

function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="@container">
      <div className="rounded-[17cqw] bg-[linear-gradient(150deg,#d4d6d9,#8a8f96_22%,#b9bcc1_45%,#6c7178_70%,#c2c5c9)] p-[1.4cqw]">
        <div className="relative rounded-[16cqw] bg-[#05040a] p-[3.3cqw]">
          <span className="absolute top-[5.8cqw] left-1/2 z-10 h-[8.4cqw] w-[28cqw] -translate-x-1/2 rounded-full bg-[#05040a]" />
          <div className="overflow-hidden rounded-[12.8cqw]">{children}</div>
        </div>
      </div>
    </div>
  );
}

function useRange(
  progress: MotionValue<number>,
  reduce: boolean | null,
  [a, b]: [number, number],
  from: number | string,
  to: number | string,
) {
  // Reduced motion: hold every layer at its final, settled position.
  return useTransform(progress, [a, b], reduce ? [to, to] : [from, to], { clamp: true });
}

function useStage(p: MotionValue<number>, reduce: boolean | null) {
  return {
    laptopRotate: useRange(p, reduce, [0.05, 0.6], 0, 14),
    laptopScale: useRange(p, reduce, [0.05, 0.6], 1, 0.86),
    laptopY: useRange(p, reduce, [0.05, 0.6], 0, -24),
    tabletX: useRange(p, reduce, [0.15, 0.6], "-55%", "0%"),
    tabletRotate: useRange(p, reduce, [0.15, 0.6], 28, 10),
    tabletOpacity: useRange(p, reduce, [0.15, 0.35], 0, 1),
    phoneX: useRange(p, reduce, [0.25, 0.7], "70%", "0%"),
    phoneRotate: useRange(p, reduce, [0.25, 0.7], -28, -10),
    phoneOpacity: useRange(p, reduce, [0.25, 0.45], 0, 1),
  };
}

export function ScreensShowcase() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const s = useStage(scrollYProgress, reduce);

  return (
    <section ref={ref} data-chapter="devices" aria-labelledby="screens-title" className="chapter-3d relative h-[220svh] bg-canvas lg:h-[260svh]">
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        <div className="mx-auto w-full max-w-[1360px] px-5 pt-[9svh] sm:px-10">
          <h2 id="screens-title" className="max-w-[18ch] text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.05] text-night">
            Built for the phone in your customer&apos;s hand
          </h2>
          <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-night-soft">
            Most of your visitors arrive on a phone. Every SiteBanao site is laid out for small screens first, then
            tablets and laptops.
          </p>
        </div>

        <div className="only-2d relative mx-auto flex w-full max-w-[1200px] flex-1 items-center justify-center px-5 pb-[12svh] [perspective:1800px] sm:px-10">
          <div className="relative w-full max-w-[880px]">
            <m.div style={{ rotateX: s.laptopRotate, scale: s.laptopScale, y: s.laptopY }} className="origin-bottom">
              <LaptopFrame>
                <Screen src="/live/build-live.webp" alt="The café demo site on a laptop" ratio="1440/900" sizes="(min-width: 1024px) 780px, 90vw" />
              </LaptopFrame>
            </m.div>

            <m.div
              style={{ x: s.tabletX, rotateY: s.tabletRotate, opacity: s.tabletOpacity }}
              className="absolute bottom-[-6%] left-[-4%] w-[27%] origin-right sm:left-[-8%]"
            >
              <TabletFrame>
                <Screen src="/live/device-tablet.webp" alt="The café demo site on a tablet" ratio="820/1180" sizes="260px" />
              </TabletFrame>
            </m.div>

            <m.div
              style={{ x: s.phoneX, rotateY: s.phoneRotate, opacity: s.phoneOpacity }}
              className="absolute right-[-2%] bottom-[-10%] w-[19%] origin-left sm:right-[-6%]"
            >
              <PhoneFrame>
                <Screen src="/live/device-phone.webp" alt="The café demo site on a phone" ratio="390/844" sizes="180px" />
              </PhoneFrame>
            </m.div>
          </div>
        </div>

        {/* 3D: laptop, tablet and phone, drawn here by the canvas behind the page. */}
        <div data-anchor="devices" aria-hidden className="only-3d mx-auto mb-[13svh] min-h-0 w-full max-w-[1200px] flex-1" />
      </div>
    </section>
  );
}
