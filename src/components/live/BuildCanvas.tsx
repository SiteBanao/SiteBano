"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Artboard, BuilderCursor, Selection, Shot, type Box } from "./Canvas";

/**
 * The hero's signature: SiteBanao's cursor builds a real demo site, stage by
 * stage. Every frame is a real screenshot of the café demo page (see
 * /portfolio/chai-and-crumbs-cafe#build-wire etc.), not a drawn mock-up.
 */

export const buildStages: Array<{ label: string; src: string; box: Box; alt: string }> = [
  {
    label: "Layout",
    src: "/live/build-wire.webp",
    box: { l: 11.2, t: 24, w: 47.6, h: 19.6 },
    alt: "Wireframe of the café website: grey blocks where the headline, text and buttons will go",
  },
  {
    label: "Design",
    src: "/live/build-design.webp",
    box: { l: 11, t: 18.6, w: 48.6, h: 46.8 },
    alt: "The café website with its colours and type in place, photo slots still empty",
  },
  {
    label: "Photos",
    src: "/live/build-live.webp",
    box: { l: 52, t: 7, w: 44.6, h: 70 },
    alt: "The café website with a photograph of chai being poured into clay cups",
  },
  {
    label: "Live",
    src: "/live/build-live.webp",
    box: { l: 11.3, t: 58.4, w: 14.2, h: 6.6 },
    alt: "The finished café website, live",
  },
];

const STEP_MS = 1500;
const START_MS = 900;

export function BuildCanvas() {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [run, setRun] = useState(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const boardRef = useRef<HTMLDivElement>(null);

  // Track the board's size so the cursor can move in pixels (transform only).
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Play the build once (and again on Replay). Reduced motion jumps to the finished site.
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (reduce) {
      timers.push(setTimeout(() => setStage(3), 0));
    } else {
      timers.push(setTimeout(() => setStage(0), 0));
      for (let i = 1; i <= 3; i++) timers.push(setTimeout(() => setStage(i), START_MS + i * STEP_MS));
    }
    return () => timers.forEach(clearTimeout);
  }, [reduce, run]);

  const current = buildStages[stage];
  const box = current.box;
  const done = stage === 3;
  // Cursor rests inside the selection, toward its lower right, like a hand about to click.
  const cx = ((box.l + box.w * (done ? 0.7 : 0.86)) / 100) * size.w;
  const cy = ((box.t + box.h * (done ? 0.6 : 0.8)) / 100) * size.h;

  return (
    <div>
      <Artboard name="Chai & Crumbs Café, home page (demo for a fictional café)">
        <div ref={boardRef} className="relative aspect-[1440/900]">
          {buildStages.slice(0, 3).map((s, i) => (
            <Shot
              key={s.src}
              src={s.src}
              alt={i === Math.min(stage, 2) ? s.alt : ""}
              sizes="(min-width: 1024px) 780px, 92vw"
              priority={i !== 1}
              className={cn(
                "transition-opacity duration-700 ease-out motion-reduce:transition-none",
                i <= Math.min(stage, 2) ? "opacity-100" : "opacity-0",
              )}
            />
          ))}

          <AnimatePresence mode="wait">
            <m.span
              key={`${run}-${stage}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0"
            >
              <Selection box={box} />
            </m.span>
          </AnimatePresence>

          {size.w > 0 ? (
            <m.div
              className="absolute top-0 left-0 z-10"
              initial={false}
              animate={{ x: cx, y: cy, scale: done ? [1, 0.82, 1] : 1 }}
              transition={{
                x: { duration: reduce ? 0 : 0.9, ease: [0.65, 0, 0.35, 1] },
                y: { duration: reduce ? 0 : 0.9, ease: [0.65, 0, 0.35, 1] },
                scale: { duration: 0.35, delay: reduce ? 0 : 0.9 },
              }}
            >
              <BuilderCursor />
            </m.div>
          ) : null}
        </div>
      </Artboard>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <ol className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm" aria-label="Build stages">
          {buildStages.map((s, i) => (
            <li
              key={s.label}
              aria-current={i === stage ? "step" : undefined}
              className={cn(
                "flex items-center gap-2 transition-colors",
                i < stage ? "text-night-soft" : i === stage ? "font-medium text-night" : "text-mist",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "size-2 rounded-full transition-colors",
                  i === 3 && done ? "bg-live-dot" : i <= stage ? "bg-signal" : "bg-night/15",
                )}
              />
              {s.label}
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          disabled={!done}
          className="inline-flex h-11 items-center gap-2 rounded-[9px] px-3 text-sm font-medium text-night-soft transition-colors hover:bg-night/5 hover:text-night focus-visible:outline-2 focus-visible:outline-signal active:bg-night/10 disabled:opacity-0"
        >
          <RotateCcw className="size-4" aria-hidden /> Replay the build
        </button>
      </div>
    </div>
  );
}
