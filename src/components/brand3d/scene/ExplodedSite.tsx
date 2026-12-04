"use client";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { explodeParts, teardownStep } from "../chapters";
import { chapterProgress, damp, ramp } from "../scroll";
import { anchorRect, fit, paper, presence, screenMaterial, worldRect } from "./common";

/**
 * The café demo site, exploded into its parts like a product teardown.
 * Bands are real regions of the full-page capture (1440 × 2700 px source).
 * The part the text is naming lifts out of the stack.
 */
const SRC_H = 2700;
const W = 3.2;
const H = (W * 2250) / 1200;

export function ExplodedSite() {
  const base = useTexture("/live/cafe-full.webp");
  const group = useRef<THREE.Group>(null);
  const layers = useRef<THREE.Mesh[]>([]);
  const st = useRef({ show: 0, e: 0, tilt: 0, pop: explodeParts.map(() => 0) });
  const rect = useMemo(() => worldRect(), []);

  const parts = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({ color: paper, roughness: 0.7 });
    return explodeParts.map((p) => {
      const f0 = p.from / SRC_H;
      const f1 = p.to / SRC_H;
      const tex = base.clone();
      tex.needsUpdate = true;
      tex.repeat.set(1, f1 - f0);
      tex.offset.set(0, 1 - f1);
      const face = screenMaterial(tex);
      const h = H * (f1 - f0);
      const y = H / 2 - H * ((f0 + f1) / 2);
      // Box faces: +x, -x, +y, -y, +z (the page), -z.
      return { h, y, materials: [edge, edge, edge, edge, face, edge] };
    });
  }, [base]);

  useFrame(({ size }, delta) => {
    const g = group.current;
    if (!g) return;
    const { enter, local, visible } = chapterProgress("explode");
    const placed = anchorRect("explode", size, rect);
    const s = st.current;
    s.show = damp(s.show, visible ? presence(enter) : 0, 6, delta);
    s.tilt = damp(s.tilt, ramp(local, 0.02, 0.28), 5, delta);
    s.e = damp(s.e, ramp(local, 0.12, 0.32), 5, delta);
    g.visible = placed && s.show > 0.01;
    if (!g.visible) return;

    // Upright the page is 3.2 × 6 units; exploded and turned it needs about 4.4 × 6.
    const sc = fit(rect, 4.6, 6.1) * (0.9 + 0.1 * s.show);
    // Slide left a little as it opens, so the turned stack stays inside its box.
    g.position.set(rect.x - rect.w * 0.1 * s.e, rect.y, 0);
    g.scale.setScalar(sc);
    // From facing the visitor to lying back like a sheet on a table, turned a little.
    g.rotation.set(-0.12 - 0.8 * s.tilt, 0.1 * s.tilt, 0.2 * s.tilt);

    const active = teardownStep(local);
    layers.current.forEach((m, i) => {
      if (!m) return;
      const p = parts[i];
      s.pop[i] = damp(s.pop[i], i === active ? 1 : 0, 7, delta);
      const spread = 1 + 0.3 * s.e;
      m.position.set(0, p.y * spread, i * 0.3 * s.e + s.pop[i] * 0.5);
      m.rotation.z = (i % 2 ? 1 : -1) * 0.04 * s.e;
      m.scale.setScalar(1 + s.pop[i] * 0.05);
    });
  });

  return (
    <group ref={group}>
      {parts.map((p, i) => (
        <mesh
          key={explodeParts[i].label}
          ref={(m) => {
            if (m) layers.current[i] = m;
          }}
          material={p.materials}
          castShadow
        >
          <boxGeometry args={[W, p.h, 0.035]} />
        </mesh>
      ))}
    </group>
  );
}
