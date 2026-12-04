"use client";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { demoProjects } from "@/data/portfolio";
import { demoTurn } from "../chapters";
import { chapterProgress, damp, ramp } from "../scroll";
import { anchorRect, fit, paper, presence, screenMaterial, useLayout, worldRect } from "./common";

const slugs = demoProjects.map((d) => d.slug);

/** Cards sit on a curve that bends toward the visitor; the one in the middle is the design being named. */
const RADIUS = 4.2;
const STEP = 0.62;
const CARD = { w: 2.4, h: 1.5 };

export function DemoArc() {
  const { portrait } = useLayout();
  const textures = useTexture(slugs.map((s) => `/live/site-${s}.webp`));
  const faces = useMemo(() => textures.map(screenMaterial), [textures]);
  const edge = useMemo(() => new THREE.MeshStandardMaterial({ color: paper, roughness: 0.7 }), []);
  const group = useRef<THREE.Group>(null);
  const cards = useRef<THREE.Mesh[]>([]);
  const st = useRef({ show: 0, turn: 0 });
  const rect = useMemo(() => worldRect(), []);

  useFrame(({ size }, delta) => {
    const g = group.current;
    if (!g) return;
    const { enter, local, visible } = chapterProgress("demos");
    const placed = anchorRect("demos", size, rect);
    const s = st.current;
    s.show = damp(s.show, visible ? presence(enter) : 0, 6, delta);
    s.turn = damp(s.turn, demoTurn(local, slugs.length), 4, delta);
    g.visible = placed && s.show > 0.01;
    if (!g.visible) return;

    // About five cards show at once on a laptop (8.6 units wide); on phones the middle card fills the width.
    const sc = fit(rect, portrait ? 3 : 9, 2.2) * (0.9 + 0.1 * s.show);
    g.position.set(rect.x, rect.y, 0);
    g.scale.setScalar(sc);

    cards.current.forEach((m, i) => {
      if (!m) return;
      const a = (i - s.turn) * STEP;
      const far = ramp(Math.abs(a), 1.0, 1.5);
      m.visible = far < 0.999;
      if (!m.visible) return;
      const centre = 1 - ramp(Math.abs(a), 0, STEP);
      m.position.set(Math.sin(a) * RADIUS, centre * 0.08, (1 - Math.cos(a)) * RADIUS * 0.55 + centre * 0.5);
      m.rotation.set(-0.04, -a * 0.8, 0);
      m.scale.setScalar((0.9 + centre * 0.18) * (1 - far));
    });
  });

  return (
    <group ref={group}>
      {slugs.map((slug, i) => (
        <mesh
          key={slug}
          ref={(m) => {
            if (m) cards.current[i] = m;
          }}
          // Box faces: +x, -x, +y, -y, +z (the design), -z.
          material={[edge, edge, edge, edge, faces[i], edge]}
          castShadow
        >
          <boxGeometry args={[CARD.w, CARD.h, 0.04]} />
        </mesh>
      ))}
    </group>
  );
}
