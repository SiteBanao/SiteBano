import { clamp01 } from "./scroll";

/**
 * The timing that both the HTML text and the 3D scene follow, so the words on
 * the left always describe what the 3D object is doing. No three.js in here:
 * the page's own components import this file.
 */

export const CHAPTERS = ["hero", "explode", "route", "devices", "stacks", "demos", "finale"] as const;

/** Bands of the full café capture (source pixels, 1440 wide × 2700 tall). */
export const explodeParts = [
  { label: "Header with the name and menu", from: 0, to: 100 },
  { label: "First screen: photo and headline", from: 100, to: 660 },
  { label: "Highlights", from: 660, to: 770 },
  { label: "Menu or services, with photos", from: 770, to: 1400 },
  { label: "About, with a booking button", from: 1400, to: 2060 },
  { label: "Photo gallery", from: 2060, to: 2700 },
];

/** Which teardown part is being named: -1 before the first, then 0 to 5. */
export function teardownStep(local: number) {
  if (local < 0.3) return -1;
  return Math.min(explodeParts.length - 1, Math.floor((local - 0.3) / 0.1));
}

/** Progress along the five-stop route, 0 to 1. */
export const routeProgress = (local: number) => clamp01((local - 0.06) / 0.86);

/** The stop the route has reached, 0 to 4. */
export const routeStep = (local: number) => Math.min(4, Math.round(routeProgress(local) * 4));

/** How far the demo arc has turned, measured in designs (0 = first, count - 1 = last). */
export const demoTurn = (local: number, count: number) => clamp01((local - 0.04) / 0.9) * (count - 1);
