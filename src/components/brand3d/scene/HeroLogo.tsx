"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { chapterProgress, damp, ramp, scrollState } from "../scroll";
import { anchorRect, cursorShape, cyan, fit, presence, signal, violet, worldRect } from "./common";

/** A bar of the </> glyph. */
function Bar({ x, y, len, angle }: { x: number; y: number; len: number; angle: number }) {
  return (
    <RoundedBox args={[len, 0.11, 0.06]} radius={0.05} smoothness={3} position={[x, y, 0.17]} rotation={[0, 0, angle]} castShadow>
      <meshStandardMaterial color={violet} roughness={0.4} />
    </RoundedBox>
  );
}

/** The orbiting swoosh: a partial torus, coloured cyan into violet along its length. */
function useSwooshGeometry() {
  return useMemo(() => {
    const geo = new THREE.TorusGeometry(2.05, 0.075, 14, 260, Math.PI * 1.55);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const angle = Math.atan2(pos.getY(i), pos.getX(i));
      const t = ((angle + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 1.55);
      c.copy(cyan).lerp(signal, Math.min(1, t));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);
}

export function HeroLogo() {
  const rect = useMemo(() => worldRect(), []);
  const root = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const swoosh = useRef<THREE.Mesh>(null);
  const cursor = useRef<THREE.Group>(null);
  const sparks = useRef<THREE.Group>(null);
  const swooshGeo = useSwooshGeometry();
  const cursorGeo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(cursorShape(), { depth: 0.08, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 });
    g.center();
    return g;
  }, []);
  const state = useRef({ show: 0, lift: 0, rx: 0, ry: 0 });

  useFrame(({ clock, size }, delta) => {
    const g = root.current;
    if (!g) return;
    const { enter, local, visible } = chapterProgress("hero");
    const placed = anchorRect("hero", size, rect);
    const s = state.current;
    s.show = damp(s.show, visible ? presence(enter) : 0, 6, delta);
    // As the visitor scrolls out of the hero, the window lifts and turns toward the next chapter.
    s.lift = damp(s.lift, ramp(local, 0.15, 1), 5, delta);
    g.visible = placed && s.show > 0.01;
    if (!g.visible) return;

    const t = clock.elapsedTime;
    // The window, swoosh and cursor together are about 4.6 × 3.6 units.
    const sc = fit(rect, 4.6, 3.6);
    g.position.set(rect.x - s.lift * rect.w * 0.12, rect.y + (Math.sin(t * 0.9) * 0.08 + s.lift * 0.5) * sc, 0.4);
    g.scale.setScalar(sc * (0.85 + 0.15 * s.show));

    // Follow the pointer a little.
    s.rx = damp(s.rx, -0.38 + scrollState.pointer.y * 0.12 + s.lift * 0.25, 4, delta);
    s.ry = damp(s.ry, -0.35 + scrollState.pointer.x * 0.25 + s.lift * 0.6, 4, delta);
    if (tilt.current) tilt.current.rotation.set(s.rx, s.ry, 0.04);

    if (swoosh.current) swoosh.current.rotation.z = -0.6 + t * 0.35;

    // The cursor clicks every 2.6 seconds; sparks pop on each click.
    const phase = (t % 2.6) / 2.6;
    const press = phase > 0.55 && phase < 0.68 ? 1 : 0;
    if (cursor.current) {
      cursor.current.position.z = 0.55 - press * 0.12;
      cursor.current.scale.setScalar(1 - press * 0.12);
    }
    if (sparks.current) {
      const p = phase > 0.6 ? Math.min(1, (phase - 0.6) / 0.15) : 0;
      const fade = phase > 0.75 ? Math.max(0, 1 - (phase - 0.75) / 0.12) : 1;
      sparks.current.scale.setScalar(p * fade);
    }
  });

  return (
    <group ref={root}>
      <group ref={tilt}>
        {/* Browser window */}
        <RoundedBox args={[3, 2.55, 0.26]} radius={0.2} smoothness={5} castShadow>
          <meshPhysicalMaterial color={violet} roughness={0.32} metalness={0.05} clearcoat={0.9} clearcoatRoughness={0.25} />
        </RoundedBox>
        {[
          ["#ff5f57", -1.18],
          ["#febc2e", -0.95],
          ["#28c840", -0.72],
        ].map(([color, x]) => (
          <mesh key={color as string} position={[x as number, 0.98, 0.14]} castShadow>
            <sphereGeometry args={[0.075, 20, 20]} />
            <meshStandardMaterial color={color as string} roughness={0.3} />
          </mesh>
        ))}
        {/* Screen */}
        <RoundedBox args={[2.56, 1.62, 0.05]} radius={0.07} smoothness={3} position={[0, -0.2, 0.13]}>
          <meshStandardMaterial color="#fdfcff" roughness={0.6} />
        </RoundedBox>
        {/* </> */}
        <Bar x={-0.47} y={-0.07} len={0.42} angle={0.66} />
        <Bar x={-0.47} y={-0.33} len={0.42} angle={-0.66} />
        <Bar x={0.47} y={-0.07} len={0.42} angle={-0.66} />
        <Bar x={0.47} y={-0.33} len={0.42} angle={0.66} />
        <Bar x={0.02} y={-0.2} len={0.66} angle={1.2} />

        {/* Swoosh */}
        <group rotation={[1.2, 0.15, 0]}>
          <mesh ref={swoosh} geometry={swooshGeo} scale={[1.05, 0.62, 1]} castShadow>
            <meshStandardMaterial vertexColors roughness={0.35} emissive={cyan} emissiveIntensity={0.12} />
          </mesh>
        </group>

        {/* Cursor with sparks */}
        <group ref={cursor} position={[1.05, -0.95, 0.55]} rotation={[0, 0, 0.12]}>
          <mesh geometry={cursorGeo} castShadow>
            <meshStandardMaterial color={violet} roughness={0.35} />
          </mesh>
          <mesh geometry={cursorGeo} scale={[1.16, 1.12, 0.6]} position={[0.01, 0.01, -0.04]}>
            <meshStandardMaterial color="#fdfcff" roughness={0.5} />
          </mesh>
          <group ref={sparks} position={[-0.4, 0.55, 0]}>
            {[0.5, 1.1, 1.75].map((a) => (
              <mesh key={a} position={[Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0]} rotation={[0, 0, a]}>
                <capsuleGeometry args={[0.025, 0.14, 4, 8]} />
                <meshStandardMaterial color={cyan} emissive={cyan} emissiveIntensity={0.5} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
