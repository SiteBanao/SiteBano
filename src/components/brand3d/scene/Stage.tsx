"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { damp, scrollState } from "../scroll";
import { CAMERA_Z } from "./common";

/**
 * Lighting and the shadow wall. The page stays clean: the only marks on the
 * background are the soft shadows the 3D objects cast onto an invisible wall
 * just behind them.
 */

/** The shadow-catching wall behind every object. Keep objects in front of it (z > WALL_Z). */
export const WALL_Z = -2.4;
const SUN = new THREE.Vector3(-3, 5, 14);

export function Stage({ mobile }: { mobile: boolean }) {
  const camera = useThree((s) => s.camera);
  const look = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const rig = useRef({ x: 0, y: 0 });

  useFrame((_, delta) => {
    // Gentle camera parallax from the mouse.
    rig.current.x = damp(rig.current.x, scrollState.pointer.x * 0.3, 2.5, delta);
    rig.current.y = damp(rig.current.y, scrollState.pointer.y * 0.18, 2.5, delta);
    camera.position.set(rig.current.x, -rig.current.y, CAMERA_Z);
    camera.lookAt(look);
  });

  return (
    <>
      <hemisphereLight args={["#ffffff", "#d9d4ea", 1.2]} />
      <directionalLight
        position={SUN.toArray()}
        intensity={2.4}
        color="#fff3e3"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={32}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
        shadow-radius={mobile ? 4 : 6}
      />
      {/* Transparent wall that only shows the objects' shadows, faintly tinted violet. */}
      <mesh position={[0, 0, WALL_Z]} receiveShadow>
        <planeGeometry args={[60, 40]} />
        <shadowMaterial color="#2b1f63" opacity={0.07} transparent depthWrite={false} />
      </mesh>
    </>
  );
}
