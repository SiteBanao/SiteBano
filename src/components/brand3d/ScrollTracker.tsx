"use client";

import { useEffect } from "react";
import { scrollState, setAnchorElements } from "./scroll";

/** Keeps `scrollState` in sync with the page: scroll position, chapter rects, anchor list and pointer. */
export function ScrollTracker() {
  useEffect(() => {
    const measure = () => {
      scrollState.vh = window.innerHeight;
      scrollState.vw = window.innerWidth;
      scrollState.y = window.scrollY;
      const next: typeof scrollState.chapters = {};
      document.querySelectorAll<HTMLElement>("[data-chapter]").forEach((el) => {
        const r = el.getBoundingClientRect();
        next[el.dataset.chapter!] = { top: r.top + window.scrollY, height: r.height };
      });
      scrollState.chapters = next;
      setAnchorElements([...document.querySelectorAll<HTMLElement>("[data-anchor]")]);
    };
    const onScroll = () => {
      scrollState.y = window.scrollY;
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);
  return null;
}
