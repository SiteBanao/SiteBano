"use client";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { chapterProgress, damp, ramp } from "../scroll";
import { anchorRect, paper, presence, screenMaterial, worldRect } from "./common";

/**
 * Pricing as stacks of pages: Starter 1, Business up to 5, Professional up to 8.
 * Sheets drop in one by one as the pricing comes into view. On laptops each stack
 * sits over its column of the price table; on phones the three share the width.
 */
const stacks = [
  { count: 1, tex: "/live/site-freshbasket-grocers.webp" },
  { count: 5, tex: "/live/site-carewell-family-clinic.webp" },
  { count: 8, tex: "/live/site-nestora-realty.webp" },
];
/** Column centres as a fraction of the table width (first column is 31%, the rest 23% each). */
const tableCols = [0.425, 0.655, 0.885];
const phoneCols = [1 / 6, 1 / 2, 5 / 6];
const SHEET = { w: 1.6, d: 1.0, h: 0.04, gap: 0.07 };
const TILT = 1.05;

export function PageStacks() {
  const textures = useTexture(stacks.map((s) => s.tex));
  const tops = useMemo(() => textures.map(screenMaterial), [textures]);
  const edge = useMemo(() => new THREE.MeshStandardMaterial({ color: paper, roughness: 0.75 }), []);
  const group = useRef<THREE.Group>(null);
  const columns = useRef<THREE.Group[]>([]);
  const sheets = useRef<THREE.Mesh[]>([]);
  const st = useRef({ show: 0, p: 0 });
  const rect = useMemo(() => worldRect(), []);

  const all = useMemo(
    () =>
      stacks.flatMap((stack, si) =>
        Array.from({ length: stack.count }, (_, k) => ({ si, k, order: (si * 3 + k) / 18 })),
      ),
    [],
  );

  useFrame(({ size }, delta) => {
    const g = group.current;
    if (!g) return;
    const { enter, visible } = chapterProgress("stacks");
    const placed = anchorRect("stacks", size, rect);
    const s = st.current;
    s.show = damp(s.show, visible ? presence(enter) : 0, 6, delta);
    s.p = damp(s.p, ramp(enter, 0.08, 0.3), 4, delta);
    g.visible = placed && s.show > 0.01;
    if (!g.visible) return;

    const wide = size.width >= 1024;
    const cols = wide ? tableCols : phoneCols;
    const colW = rect.w * (wide ? 0.23 : 1 / 3);
    // A sheet is 1.6 wide; an eight-sheet stack, tipped toward the visitor, is about 1.5 tall.
    const sc = Math.min((colW * 0.72) / SHEET.w, (rect.h * 0.85) / 1.5);
    g.position.set(0, 0, 0);
    columns.current.forEach((c, i) => {
      if (!c) return;
      c.position.set(rect.x - rect.w / 2 + cols[i] * rect.w, rect.y - rect.h * 0.18, 0.3);
      c.scale.setScalar(sc);
      c.rotation.set(TILT, -0.25, 0);
    });

    all.forEach((sh, i) => {
      const m = sheets.current[i];
      if (!m) return;
      const landed = ramp(s.p, sh.order * 0.75, sh.order * 0.75 + 0.25);
      m.visible = landed > 0.001;
      m.position.set((1 - landed) * 0.25, SHEET.h / 2 + sh.k * SHEET.gap + (1 - landed) * 2.4, (1 - landed) * -0.3);
      m.rotation.set(0, (sh.k % 2 ? 0.05 : -0.04) + (1 - landed) * 0.6, 0);
    });
  });

  return (
    <group ref={group}>
      {stacks.map((stack, si) => (
        <group
          key={stack.tex}
          ref={(c) => {
            if (c) columns.current[si] = c;
          }}
        >
          {all.map((sh, i) =>
            sh.si === si ? (
              <mesh
                key={`${si}-${sh.k}`}
                ref={(m) => {
                  if (m) sheets.current[i] = m;
                }}
                // Box faces: +x, -x, +y (each sheet's top shows the page), -y, +z, -z.
                material={[edge, edge, tops[si], edge, edge, edge]}
                castShadow
              >
                <boxGeometry args={[SHEET.w, SHEET.h, SHEET.d]} />
              </mesh>
            ) : null,
          )}
        </group>
      ))}
    </group>
  );
}
