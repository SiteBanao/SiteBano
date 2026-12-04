"use client";

import { RoundedBox, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { chapterProgress, damp, ramp } from "../scroll";
import { anchorRect, fit, presence, screenMaterial, useLayout, worldRect } from "./common";

/** The finished café site on a laptop (lid opens), a tablet and a phone: real captures on each screen. */
export function Devices() {
  const { portrait } = useLayout();
  const textures = useTexture(["/live/build-live.webp", "/live/device-tablet.webp", "/live/device-phone.webp"]);
  const [laptopScreen, tabletScreen, phoneScreen] = useMemo(() => textures.map(screenMaterial), [textures]);
  const rect = useMemo(() => worldRect(), []);

  const group = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const tablet = useRef<THREE.Group>(null);
  const phone = useRef<THREE.Group>(null);
  const st = useRef({ show: 0, open: 0, side: 0 });

  useFrame(({ clock, size }, delta) => {
    const g = group.current;
    if (!g) return;
    const { enter, local, visible } = chapterProgress("devices");
    const placed = anchorRect("devices", size, rect);
    const s = st.current;
    s.show = damp(s.show, visible ? presence(enter) : 0, 6, delta);
    s.open = damp(s.open, ramp(local, 0.02, 0.4), 5, delta);
    s.side = damp(s.side, ramp(local, 0.3, 0.75), 5, delta);
    g.visible = placed && s.show > 0.01;
    if (!g.visible) return;
    const t = clock.elapsedTime;

    // Laptop with tablet and phone beside it: about 6.8 × 3.4 units (5.2 wide on phones, where they tuck in).
    const sc = fit(rect, portrait ? 5.9 : 6.8, 3.9) * (0.9 + 0.1 * s.show);
    g.position.set(rect.x, rect.y + 0.1 * sc, 0.3);
    g.scale.setScalar(sc);
    g.rotation.set(0.3, -0.18 + Math.sin(t * 0.3) * 0.03, 0);
    const side = portrait ? 1.85 : 2.7;

    // Lid hinges open: folded shut over the keyboard (+90°) to just past upright (-12.6°).
    if (lid.current) lid.current.rotation.x = Math.PI / 2 - (Math.PI / 2 + 0.22) * s.open;
    if (tablet.current) {
      tablet.current.position.set(-side - (1 - s.side) * 2.5, -0.1 + Math.sin(t * 0.8) * 0.05, 1.1);
      tablet.current.rotation.set(-0.15, 0.45, 0.04);
      tablet.current.scale.setScalar(Math.max(0.001, s.side));
    }
    if (phone.current) {
      phone.current.position.set(side + (1 - s.side) * 2.5, -0.25 + Math.sin(t * 0.8 + 1) * 0.05, 1.4);
      phone.current.rotation.set(-0.12, -0.5, -0.04);
      phone.current.scale.setScalar(Math.max(0.001, s.side));
    }
  });

  return (
    <group ref={group}>
      {/* Laptop base */}
      <RoundedBox args={[3.4, 0.12, 2.2]} radius={0.05} smoothness={3} position={[0, -0.9, 0.9]} castShadow>
        <meshStandardMaterial color="#c9ccd3" metalness={0.55} roughness={0.35} />
      </RoundedBox>
      {/* Keyboard well and trackpad */}
      <RoundedBox args={[2.9, 0.01, 1.0]} radius={0.004} smoothness={2} position={[0, -0.836, 0.42]}>
        <meshStandardMaterial color="#9da1aa" metalness={0.4} roughness={0.55} />
      </RoundedBox>
      <RoundedBox args={[1.1, 0.01, 0.62]} radius={0.004} smoothness={2} position={[0, -0.836, 1.4]}>
        <meshStandardMaterial color="#b7bbc3" metalness={0.5} roughness={0.4} />
      </RoundedBox>
      {/* Laptop lid, hinged at the back edge of the base */}
      <group ref={lid} position={[0, -0.84, -0.2]}>
        <group position={[0, 1.08, 0]}>
          <RoundedBox args={[3.4, 2.16, 0.07]} radius={0.06} smoothness={3} castShadow>
            <meshStandardMaterial color="#16141f" roughness={0.4} metalness={0.3} />
          </RoundedBox>
          <mesh position={[0, 0.02, 0.04]} material={laptopScreen}>
            <planeGeometry args={[3.2, 2.0]} />
          </mesh>
        </group>
      </group>
      {/* Tablet */}
      <group ref={tablet}>
        <RoundedBox args={[1.42, 2.0, 0.08]} radius={0.12} smoothness={4} castShadow>
          <meshStandardMaterial color="#1b1a24" roughness={0.4} metalness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.045]} material={tabletScreen}>
          <planeGeometry args={[1.28, 1.84]} />
        </mesh>
      </group>
      {/* Phone */}
      <group ref={phone}>
        <RoundedBox args={[0.82, 1.7, 0.09]} radius={0.14} smoothness={4} castShadow>
          <meshStandardMaterial color="#8a8f98" roughness={0.3} metalness={0.7} />
        </RoundedBox>
        <mesh position={[0, 0, 0.048]} material={phoneScreen}>
          <planeGeometry args={[0.74, 1.6]} />
        </mesh>
        <mesh position={[0, 0.7, 0.05]}>
          <capsuleGeometry args={[0.04, 0.16, 4, 12]} />
          <meshBasicMaterial color="#05040a" />
        </mesh>
      </group>
    </group>
  );
}
