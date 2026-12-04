"use client";

import { AnimatePresence, m, useInView } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Artboard, Selection, Shot } from "./Canvas";

/**
 * The build, step by step: the left column scrolls through what happens and
 * the board on the right stays pinned and changes with it (inline on phones).
 */

export const steps = [
  {
    title: "You send us a message",
    text: "Tell us about your business on WhatsApp or through the enquiry form: what you sell, where you are, and a website or two you like.",
  },
  {
    title: "We plan the pages",
    text: "We map what your customers need to find first, such as what you offer, your timings and how to reach you, before anything is coloured in.",
  },
  {
    title: "We design it in your colours",
    text: "Your logo, colours and type go onto a layout that reads well on a phone first and a laptop second.",
  },
  {
    title: "Your photos and words go in",
    text: "We add your menu or services and your photographs, then share a private preview for you to review and request changes.",
  },
  {
    title: "It goes live on your domain",
    text: "We connect the domain and hosting, both registered in your name, and hand everything over. A one-page Starter site usually takes 3 to 5 working days once we have your content.",
  },
];

function Message() {
  return (
    <div className="flex aspect-[1440/900] flex-col justify-center gap-4 bg-canvas p-[6%] text-[clamp(12px,1.35vw,17px)] leading-snug">
      <p className="text-center text-[0.8em] text-mist">Example conversation</p>
      <div className="ml-auto max-w-[78%] rounded-[14px] rounded-br-[4px] bg-signal-wash px-[1.1em] py-[0.8em] text-night">
        Hi! I run a small café in Pune and want a website with our menu, timings and a way to book a table.
      </div>
      <div className="max-w-[78%] rounded-[14px] rounded-bl-[4px] bg-board px-[1.1em] py-[0.8em] text-night ring-1 ring-night/10">
        Happy to help. Send your logo, a few photos and the menu, and we&apos;ll reply with a page plan and an exact
        quote before we start.
      </div>
    </div>
  );
}

function Visual({ index }: { index: number }) {
  const frame = (child: ReactNode) => <div className="relative aspect-[1440/900]">{child}</div>;
  switch (index) {
    case 0:
      return <Message />;
    case 1:
      return frame(
        <>
          <Shot src="/live/build-wire.webp" alt="Wireframe of the café website" sizes="(min-width: 1024px) 760px, 92vw" eager />
          <Selection box={{ l: 11.2, t: 18.6, w: 48.6, h: 46.8 }} />
        </>,
      );
    case 2:
      return frame(
        <>
          <Shot src="/live/build-design.webp" alt="The café website in its colours, photo slots still empty" sizes="(min-width: 1024px) 760px, 92vw" eager />
          <Selection box={{ l: 11, t: 24, w: 48.6, h: 19.6 }} />
        </>,
      );
    case 3:
      return frame(
        <>
          <Shot src="/live/build-live.webp" alt="The café website with its photograph and menu highlights" sizes="(min-width: 1024px) 760px, 92vw" eager />
          <Selection box={{ l: 52, t: 7, w: 44.6, h: 70 }} />
        </>,
      );
    default:
      return frame(
        <>
          <Shot src="/live/build-live.webp" alt="The finished café website, live" sizes="(min-width: 1024px) 760px, 92vw" eager />
          <span className="absolute top-[4%] right-[3%] inline-flex items-center gap-2 rounded-full bg-board px-3 py-1.5 text-[13px] font-medium text-live shadow-md">
            <span aria-hidden className="size-2 rounded-full bg-live-dot" /> Live on your domain
          </span>
        </>,
      );
  }
}

const names = [
  "Step 1 of 5: your first message",
  "Step 2 of 5: the café's layout",
  "Step 3 of 5: the café's design",
  "Step 4 of 5: photos and words",
  "Step 5 of 5: live",
];

function Step({ index, onActive, children }: { index: number; onActive: (i: number) => void; children: ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);
  return (
    <li ref={ref} className="lg:flex lg:min-h-[62svh] lg:items-center">
      {children}
    </li>
  );
}

export function BuildStory() {
  const [active, setActive] = useState(0);

  return (
    <section aria-labelledby="build-title" className="only-2d bg-board py-28 lg:py-36">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
        <div className="max-w-[46rem]">
          <h2 id="build-title" className="text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.05] text-night">
            From one WhatsApp message to a live website
          </h2>
          <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-night-soft">
            This is how every SiteBanao site gets made, shown on a demo café we built for this page.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-16 lg:mt-8 lg:grid-cols-12 lg:gap-14">
          <ol className="space-y-16 lg:col-span-5 lg:space-y-0">
            {steps.map((s, i) => (
              <Step key={s.title} index={i} onActive={setActive}>
                <div
                  className={cn(
                    "transition-opacity duration-500 motion-reduce:transition-none",
                    i === active ? "lg:opacity-100" : "lg:opacity-40",
                  )}
                >
                  <h3 className="text-[clamp(1.6rem,2.3vw,2.1rem)] leading-tight text-night">{s.title}</h3>
                  <p className="mt-3 max-w-[48ch] text-[17px] leading-relaxed text-night-soft">{s.text}</p>
                  <div className="mt-6 lg:hidden">
                    <Artboard name={names[i]}>
                      <Visual index={i} />
                    </Artboard>
                  </div>
                </div>
              </Step>
            ))}
          </ol>

          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-[calc(50svh-15rem)]">
              <Artboard name={names[active]}>
                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={active}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Visual index={active} />
                  </m.div>
                </AnimatePresence>
              </Artboard>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
