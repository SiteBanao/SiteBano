"use client";

import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState } from "../scroll";

/** The camera looks straight down -z from here, so any plane z = const is parallel to the screen. */
export const CAMERA_Z = 10;
export const FOV = 30;
const TAN = Math.tan(((FOV / 2) * Math.PI) / 180);

/** Portrait (phones) stacks text above the 3D; landscape puts the 3D beside the text. */
export function useLayout() {
  const size = useThree((s) => s.size);
  const portrait = size.width < size.height * 0.95;
  return { portrait, mobile: size.width < 768 };
}

/** A box in world units: centre (x, y) on the plane at depth z, and its width and height. */
export interface WorldRect {
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
}

export const worldRect = (): WorldRect => ({ x: 0, y: 0, w: 0, h: 0, z: 0 });

/**
 * Maps a DOM anchor box onto the 3D world at depth z, so the object drawn there
 * lines up with the page layout on every screen size. Returns false when the
 * anchor isn't on the page (for example hidden by a breakpoint).
 */
export function anchorRect(name: string, size: { width: number; height: number }, out: WorldRect, z = 0) {
  const a = scrollState.anchors[name];
  if (!a) return false;
  const upp = (2 * (CAMERA_Z - z) * TAN) / size.height;
  out.x = (a.x + a.w / 2 - size.width / 2) * upp;
  out.y = -(a.y + a.h / 2 - size.height / 2) * upp;
  out.w = a.w * upp;
  out.h = a.h * upp;
  out.z = z;
  return true;
}

/** The largest scale at which an object of nominal size w × h fits inside the rect. */
export const fit = (r: WorldRect, w: number, h: number) => Math.min(r.w / w, r.h / h);

/** Fade a chapter in as it enters and out as it leaves (enter progress 0..1). */
export function presence(enter: number) {
  const fadeIn = Math.min(1, enter / 0.14);
  const fadeOut = Math.min(1, (1 - enter) / 0.14);
  return Math.max(0, Math.min(fadeIn, fadeOut));
}

export const violet = new THREE.Color("#4f2bd8");
export const signal = new THREE.Color("#635bff");
export const cyan = new THREE.Color("#22b8f0");
export const paper = new THREE.Color("#fdfcff");

/** Real screen captures: drawn unlit and untouched by tone mapping, so their colours stay true. */
export function screenMaterial(map: THREE.Texture) {
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshBasicMaterial({ map, toneMapped: false });
}

/** The cursor from the logo mark, as a THREE.Shape (pointing up-left, about 1 unit tall). */
export function cursorShape(scale = 0.055) {
  const pts: Array<[number, number]> = [
    [0, 0],
    [0.4, 17.4],
    [4.7, 13],
    [8.3, 20.1],
    [11.6, 18.5],
    [8, 11.5],
    [14.1, 11],
  ];
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i === 0 ? s.moveTo(x * scale, -y * scale) : s.lineTo(x * scale, -y * scale)));
  s.closePath();
  return s;
}
