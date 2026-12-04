"use client";

import { RoundedBox, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { demoProjects } from "@/data/portfolio";
import { chapterProgress, damp, ramp } from "../scroll";
import { WALL_Z } from "./Stage";
import {
  anchorRect,
  cursorShape,
  fit,
  paper,
  presence,
  screenMaterial,
  signal,
  worldRect,
} from "./common";

/**
 * The close. The section's violet is painted in 3D (a curtain behind the shadow wall) so
 * the pieces can cast shadows on it. Eight demo designs fly in and settle into a grid around
 * one empty page with a blinking caret: the space for the visitor's business.
 */
const slugs = demoProjects.map((d) => d.slug).slice(0, 8);
const TILE = { w: 1.6, h: 1.0, gap: 0.22 };
const curtainColor = new THREE.Color("#4f2bd8");

function seeded(n: number) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * The section's violet, painted behind the shadow wall to match the section's box exactly.
 * It has no textures, so it is ready the moment the finale scrolls into view.
 */
export function Curtain() {
  const curtain = useRef<THREE.Mesh>(null);
  const bg = useMemo(() => worldRect(), []);
  useFrame(({ size }) => {
    const c = curtain.current;
    if (!c) return;
    const ok = anchorRect("finale-bg", size, bg, WALL_Z - 0.05);
    c.visible = ok && chapterProgress("finale").visible;
    // Wider than the screen, and a little taller than the section so its edges hide under its neighbours.
    if (c.visible) {
      c.position.set(0, bg.y, bg.z);
      c.scale.set(bg.w * 3, bg.h + 1.2, 1);
    }
  });
  return (
    <mesh ref={curtain} visible={false}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial color={curtainColor} toneMapped={false} />
    </mesh>
  );
}

export function Finale() {
  const textures = useTexture(slugs.map((s) => `/live/site-${s}.webp`));
  const faces = useMemo(() => textures.map(screenMaterial), [textures]);
  const group = useRef<THREE.Group>(null);
  const tiles = useRef<THREE.Group[]>([]);
  const caret = useRef<THREE.Mesh>(null);
  const cursor = useRef<THREE.Group>(null);
  const st = useRef({ show: 0, a: 0 });
  const rect = useMemo(() => worldRect(), []);
  const cursorGeo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(cursorShape(), {
      depth: 0.08,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 2,
    });
    g.center();
    return g;
  }, []);

  // Nine slots in a 3 × 3 grid; the middle one (index 4) is the empty page.
  const slots = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const col = (i % 3) - 1;
        const row = 1 - Math.floor(i / 3);
        return {
          x: col * (TILE.w + TILE.gap),
          y: row * (TILE.h + TILE.gap),
          from: new THREE.Vector3(
            (seeded(i + 1) - 0.5) * 9,
            -4 - seeded(i + 4) * 3,
            1 + seeded(i + 7) * 2,
          ),
          spin: new THREE.Euler(
            (seeded(i + 2) - 0.5) * 2.4,
            (seeded(i + 5) - 0.5) * 2.4,
            (seeded(i + 8) - 0.5) * 1.2,
          ),
          delay: seeded(i + 3) * 0.35,
          phase: seeded(i + 6) * Math.PI * 2,
        };
      }),
    [],
  );

  useFrame(({ clock, size }, delta) => {
    const { enter, visible } = chapterProgress("finale");
    const s = st.current;
    s.show = damp(s.show, visible ? 1 : 0, 8, delta);
    s.a = damp(s.a, ramp(enter, 0.1, 0.42), 4, delta);
    const t = clock.elapsedTime;

    const g = group.current;
    if (!g) return;
    const placed = anchorRect("finale", size, rect);
    g.visible = placed && s.show > 0.01 && presence(enter) > 0.001;
    if (!g.visible) return;
    // The grid is 5.24 × 3.44 units.
    g.position.set(rect.x, rect.y, 0.4);
    g.scale.setScalar(fit(rect, 5.4, 3.6));
    g.rotation.set(
      -0.08 + Math.sin(t * 0.25) * 0.03,
      -0.16 + Math.sin(t * 0.2) * 0.05,
      0,
    );

    slots.forEach((slot, i) => {
      const tile = tiles.current[i];
      if (!tile) return;
      const k = ramp(s.a, slot.delay, slot.delay + 0.6);
      const bob = Math.sin(t * 0.9 + slot.phase) * 0.04 * k;
      tile.position.set(
        THREE.MathUtils.lerp(slot.from.x, slot.x, k),
        THREE.MathUtils.lerp(slot.from.y, slot.y, k) + bob,
        THREE.MathUtils.lerp(slot.from.z, i === 4 ? 0.35 : 0, k),
      );
      tile.rotation.set(
        slot.spin.x * (1 - k),
        slot.spin.y * (1 - k),
        slot.spin.z * (1 - k),
      );
    });

    if (caret.current) caret.current.visible = Math.floor(t / 0.55) % 2 === 0;
    if (cursor.current) {
      const phase = (t % 2.8) / 2.8;
      const press = phase > 0.6 && phase < 0.72 ? 1 : 0;
      cursor.current.position.set(0.55, -0.42, 0.75 - press * 0.1);
      cursor.current.scale.setScalar(ramp(s.a, 0.7, 1) * (1 - press * 0.1));
    }
  });

  return (
    <group ref={group}>
      {slots.map((slot, i) => (
        <group
          key={i}
          ref={(gr) => {
            if (gr) tiles.current[i] = gr;
          }}
        >
          <RoundedBox
            args={[TILE.w + 0.08, TILE.h + 0.08, 0.06]}
            radius={0.04}
            smoothness={2}
            castShadow
          >
            <meshStandardMaterial color={paper} roughness={0.6} />
          </RoundedBox>
          {i === 4 ? (
            <mesh ref={caret} position={[0, 0, 0.04]}>
              <boxGeometry args={[0.035, 0.26, 0.01]} />
              <meshBasicMaterial color={signal} toneMapped={false} />
            </mesh>
          ) : (
            <mesh position={[0, 0, 0.032]} material={faces[i < 4 ? i : i - 1]}>
              <planeGeometry args={[TILE.w, TILE.h]} />
            </mesh>
          )}
        </group>
      ))}
      <group ref={cursor} rotation={[0, 0, 0.12]}>
        <mesh geometry={cursorGeo} castShadow>
          <meshStandardMaterial color={paper} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}
