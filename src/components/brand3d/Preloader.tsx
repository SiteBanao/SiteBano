"use client";

import { useEffect, useRef } from "react";

/**
 * Loading screen for the 3D homepage, first page view of a visit only.
 * A website blueprint draws itself while the scene loads. It is in the server
 * HTML (so there's no flash) and CSS only shows it when `html[data-preload="on"]`.
 * It leaves once the first 3D frame is ready: never sooner than 0.9 s, never
 * later than 4.5 s. A CSS timer removes it even if JavaScript never runs.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const d = document.documentElement;
    const el = root.current;
    if (!el || d.dataset.preload !== "on") return;
    const start = performance.now();
    let ready = false;
    let leaving = false;
    let shown = 0;
    let raf = 0;

    const leave = () => {
      if (leaving) return;
      leaving = true;
      el.dataset.state = "done";
      window.setTimeout(() => {
        d.dataset.preload = "off";
      }, 700);
    };
    const tick = (now: number) => {
      const elapsed = now - start;
      // Eases toward 90% while loading, then runs to 100% once the scene is ready.
      const target = ready ? 100 : 90 * (1 - Math.exp(-elapsed / 900));
      shown += (target - shown) * (ready ? 0.25 : 0.12);
      if (count.current) count.current.textContent = String(Math.round(shown));
      if ((ready && shown > 99.4 && elapsed > 900) || elapsed > 4500) return leave();
      raf = requestAnimationFrame(tick);
    };
    const onReady = () => {
      ready = true;
    };
    if (d.dataset.threeReady) ready = true;
    window.addEventListener("sb3d:ready", onReady);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("sb3d:ready", onReady);
    };
  }, []);

  return (
    <div ref={root} aria-hidden className="preloader">
      <div className="w-[min(560px,84vw)]">
        <svg viewBox="0 0 560 380" className="preloader-plan w-full" fill="none">
          {/* Width dimension line */}
          <path pathLength={1} d="M20 14 H540 M20 8 V20 M540 8 V20" />
          {/* Page outline and blocks */}
          <rect pathLength={1} x="20" y="40" width="520" height="325" rx="6" />
          <path pathLength={1} d="M20 76 H540" />
          <rect pathLength={1} x="40" y="52" width="70" height="12" rx="3" />
          <path pathLength={1} d="M400 58 H430 M444 58 H474 M488 58 H518" />
          <rect pathLength={1} x="40" y="100" width="230" height="20" rx="3" />
          <rect pathLength={1} x="40" y="130" width="180" height="20" rx="3" />
          <path pathLength={1} d="M40 168 H250 M40 182 H230" />
          <rect pathLength={1} x="40" y="204" width="110" height="30" rx="6" />
          <rect pathLength={1} x="300" y="96" width="220" height="150" rx="6" />
          <path pathLength={1} d="M300 246 L520 96 M300 96 L520 246" className="preloader-faint" />
          <rect pathLength={1} x="40" y="268" width="150" height="80" rx="6" />
          <rect pathLength={1} x="205" y="268" width="150" height="80" rx="6" />
          <rect pathLength={1} x="370" y="268" width="150" height="80" rx="6" />
          {/* Height dimension line */}
          <path pathLength={1} d="M552 40 V365 M546 40 H558 M546 365 H558" />
        </svg>
        <div className="mt-3 flex items-baseline justify-between text-[13px] text-mist tabular-nums">
          <span>1440 × 900</span>
          <span className="font-clash text-[15px] font-semibold text-night">
            Building <span ref={count}>0</span>%
          </span>
        </div>
      </div>
    </div>
  );
}
