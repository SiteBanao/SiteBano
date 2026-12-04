/**
 * Shared scroll state for the 3D brand experience.
 *
 * The page is made of HTML "chapters" (real, accessible text) marked with
 * `data-chapter="name"`, and empty boxes marked `data-anchor="name"` that say
 * where each 3D object should sit. A tracker measures them; the 3D scene reads
 * this object every frame (no React re-renders), so scrolling stays smooth.
 */

export interface ChapterRect {
  top: number;
  height: number;
}

/** An anchor box, in viewport pixels, read fresh every frame. */
export interface AnchorRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const scrollState = {
  y: 0,
  vh: 1,
  vw: 1,
  chapters: {} as Record<string, ChapterRect>,
  anchors: {} as Record<string, AnchorRect>,
  /** Pointer position, -1..1 on both axes (0,0 = centre). */
  pointer: { x: 0, y: 0 },
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * `enter`: 0 when the chapter's top reaches the bottom of the screen, 1 when its bottom leaves the top.
 * `local`: 0 when the chapter's top hits the top of the screen, 1 when its bottom hits the bottom
 *          (the progress through a sticky chapter).
 */
export function chapterProgress(name: string) {
  const c = scrollState.chapters[name];
  if (!c) return { enter: 0, local: 0, visible: false };
  const { y, vh } = scrollState;
  const enter = clamp01((y + vh - c.top) / (c.height + vh));
  const span = Math.max(1, c.height - vh);
  const local = clamp01((y - c.top) / span);
  return { enter, local, visible: enter > 0 && enter < 1 };
}

let anchorEls: HTMLElement[] = [];

export function setAnchorElements(els: HTMLElement[]) {
  anchorEls = els;
}

/** Reads every anchor's box. Sticky anchors move with scroll, so this runs once per rendered frame. */
export function readAnchors() {
  for (const el of anchorEls) {
    const name = el.dataset.anchor!;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) {
      delete scrollState.anchors[name];
      continue;
    }
    const a = (scrollState.anchors[name] ??= { x: 0, y: 0, w: 0, h: 0 });
    a.x = r.left;
    a.y = r.top;
    a.w = r.width;
    a.h = r.height;
  }
}

/** Smoothstep remap of v from [a, b] into [0, 1]. */
export function ramp(v: number, a: number, b: number) {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/** Frame-rate independent damping toward a target. */
export function damp(current: number, target: number, lambda: number, delta: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * delta));
}
