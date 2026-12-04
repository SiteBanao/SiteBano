"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { decideThree } from "./gate";
import { ScrollTracker } from "./ScrollTracker";
import { subscribeThree } from "./store";

// The 3D bundle (three.js + scene) only downloads when the gate says "on".
const Experience = dynamic(() => import("./Experience").then((m) => m.Experience), { ssr: false });

const getThree = () => {
  const d = document.documentElement;
  // Arriving by a client-side link: the inline gate script didn't run, so decide now (no loading screen).
  if (!d.dataset.three) decideThree(false);
  return d.dataset.three === "on";
};
const getServer = () => false;

/** Mounts the 3D canvas and the scroll tracker on capable devices only. */
export function ExperienceGate() {
  const on = useSyncExternalStore(subscribeThree, getThree, getServer);
  if (!on) return null;
  return (
    <>
      <ScrollTracker />
      <Experience />
    </>
  );
}
