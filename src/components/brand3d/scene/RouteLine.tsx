"use client";

import { RoundedBox, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { routeProgress } from "../chapters";
import { chapterProgress, damp, ramp } from "../scroll";
import { anchorRect, cursorShape, fit, paper, presence, screenMaterial, signal, useLayout, violet, worldRect } from "./common";

/**
 * The process as a route across a tipped floor, with five stops. The planned route
 * is drawn faintly; the SiteBanao cursor travels it as the visitor scrolls, and at
 * each stop a card rises showing that stage of the café build: the first message,
 * the wireframe, the design, the photos and words, and the live site.
 */
const idle = new THREE.Color("#cfcbe0");
const planned = new THREE.Color("#d9d4ea");
const live = new THREE.Color("#12b76a");
const TILT = 0.95;
const CARD = { w: 1.6, h: 1.0 };

function useRoute(portrait: boolean) {
  return useMemo(() => {
    // Wide zig-zag beside the text on laptops; a tighter one under the text on phones.
    const pts = portrait
      ? [
          new THREE.Vector3(-1.5, 0, 1.6),
          new THREE.Vector3(1.3, 0, 0.8),
          new THREE.Vector3(-1.3, 0, 0),
          new THREE.Vector3(1.3, 0, -0.8),
          new THREE.Vector3(-1.1, 0, -1.6),
        ]
      : [
          new THREE.Vector3(-3.6, 0, 1.1),
          new THREE.Vector3(-1.8, 0, -0.8),
          new THREE.Vector3(0, 0, 0.9),
          new THREE.Vector3(1.8, 0, -0.9),
          new THREE.Vector3(3.6, 0, 0.7),
        ];
    const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.25);
    const geometry = new THREE.TubeGeometry(curve, 320, 0.05, 10, false);
    const ghost = new THREE.TubeGeometry(curve, 320, 0.03, 8, false);
    // Arc-length position of each stop (the curve passes through stop i at parameter i/4).
    const lengths = curve.getLengths(400);
    const total = lengths[lengths.length - 1];
    const stopsAt = pts.map((_, i) => lengths[Math.round((i / (pts.length - 1)) * 400)] / total);
    return {
      curve,
      geometry,
      ghost,
      points: pts,
      stopsAt,
      cardScale: portrait ? 0.72 : 1,
      nominal: portrait ? { w: 4.4, h: 5 } : { w: 8.8, h: 4.8 },
    };
  }, [portrait]);
}

/** Stop 1's card: a little chat, since every site starts with a message. */
function ChatCard() {
  return (
    <>
      <RoundedBox args={[CARD.w + 0.06, CARD.h + 0.06, 0.05]} radius={0.04} smoothness={2} castShadow>
        <meshStandardMaterial color={paper} roughness={0.6} />
      </RoundedBox>
      <RoundedBox args={[0.78, 0.2, 0.03]} radius={0.07} smoothness={2} position={[0.2, 0.17, 0.04]}>
        <meshStandardMaterial color="#e9e6ff" roughness={0.6} />
      </RoundedBox>
      <RoundedBox args={[0.7, 0.2, 0.03]} radius={0.07} smoothness={2} position={[-0.22, -0.13, 0.04]}>
        <meshStandardMaterial color={signal} roughness={0.5} />
      </RoundedBox>
    </>
  );
}

export function RouteLine() {
  const { portrait } = useLayout();
  const { curve, geometry, ghost, points, stopsAt, cardScale, nominal } = useRoute(portrait);
  const textures = useTexture(["/live/build-wire.webp", "/live/build-design.webp", "/live/build-live.webp"]);
  const [wire, design, built] = useMemo(() => textures.map(screenMaterial), [textures]);
  const group = useRef<THREE.Group>(null);
  const traveller = useRef<THREE.Group>(null);
  const stops = useRef<THREE.Mesh[]>([]);
  const cards = useRef<THREE.Group[]>([]);
  const st = useRef({ show: 0, p: 0, rise: points.map(() => 0) });
  const rect = useMemo(() => worldRect(), []);
  const pt = useMemo(() => new THREE.Vector3(), []);
  const cursorGeo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(cursorShape(0.04), { depth: 0.06, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
    g.center();
    return g;
  }, []);

  useFrame(({ clock, size }, delta) => {
    const g = group.current;
    if (!g) return;
    const { enter, local, visible } = chapterProgress("route");
    const placed = anchorRect("route", size, rect);
    const s = st.current;
    s.show = damp(s.show, visible ? presence(enter) : 0, 6, delta);
    g.visible = placed && s.show > 0.01;
    if (!g.visible) return;
    const t = clock.elapsedTime;

    // Progress counted in stops (0 to 4): the cursor reaches stop i exactly when the text shows step i.
    s.p = damp(s.p, routeProgress(local) * (points.length - 1), 5, delta);
    const k = Math.min(points.length - 2, Math.floor(s.p));
    const arc = THREE.MathUtils.lerp(stopsAt[k], stopsAt[k + 1], s.p - k);

    g.position.set(rect.x, rect.y - rect.h * 0.12, 0.2);
    g.scale.setScalar(fit(rect, nominal.w, nominal.h) * (0.9 + 0.1 * s.show));
    // Tip the floor toward the visitor so the route reads from above.
    g.rotation.set(TILT, portrait ? 0 : -0.1, 0);

    // The tube is built along arc length, so drawing a fraction of it reaches exactly `arc`.
    geometry.setDrawRange(0, Math.floor(geometry.index!.count * arc));

    curve.getPointAt(Math.max(0, Math.min(1, arc)), pt);
    if (traveller.current) {
      // Undo the floor's tilt so the cursor faces the visitor, then hover it over the line's head.
      traveller.current.position.copy(pt);
      traveller.current.rotation.set(-TILT + 0.15, 0, 0.12);
      traveller.current.translateY(0.32 + Math.sin(t * 2.4) * 0.04);
      traveller.current.translateX(0.12);
    }
    points.forEach((_, i) => {
      const reached = s.p >= i - 0.02;
      const m = stops.current[i];
      if (m) {
        m.scale.setScalar(damp(m.scale.x || 0.6, reached ? 1 : 0.6, 8, delta));
        (m.material as THREE.MeshStandardMaterial).color.copy(reached ? (i === points.length - 1 ? live : signal) : idle);
      }
      s.rise[i] = damp(s.rise[i], reached ? 1 : 0, 6, delta);
      const c = cards.current[i];
      if (c) {
        const r = ramp(s.rise[i], 0, 1);
        c.visible = r > 0.01;
        c.position.set(points[i].x, 0, points[i].z);
        c.rotation.set(-TILT + 0.08, portrait ? 0 : 0.1, 0);
        c.translateY(0.16 + r * (CARD.h * cardScale * 0.5 + 0.18) + Math.sin(t * 1.1 + i) * 0.02);
        c.scale.setScalar(cardScale * (0.3 + 0.7 * r));
      }
    });
  });

  const cardFaces = [null, wire, design, built, built];

  return (
    <group ref={group}>
      <mesh geometry={ghost}>
        <meshStandardMaterial color={planned} roughness={0.6} />
      </mesh>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial color={signal} emissive={signal} emissiveIntensity={0.25} roughness={0.4} />
      </mesh>
      {points.map((p, i) => (
        <mesh
          key={`stop-${portrait}-${i}`}
          ref={(m) => {
            if (m) stops.current[i] = m;
          }}
          position={[p.x, 0.04, p.z]}
          castShadow
        >
          <cylinderGeometry args={[0.2, 0.2, 0.08, 32]} />
          <meshStandardMaterial color={idle} roughness={0.4} />
        </mesh>
      ))}
      {cardFaces.map((face, i) => (
        <group
          key={`card-${i}`}
          ref={(c) => {
            if (c) cards.current[i] = c;
          }}
          visible={false}
        >
          {face ? (
            <>
              <RoundedBox args={[CARD.w + 0.06, CARD.h + 0.06, 0.05]} radius={0.04} smoothness={2} castShadow>
                <meshStandardMaterial color={paper} roughness={0.6} />
              </RoundedBox>
              <mesh position={[0, 0, 0.028]} material={face}>
                <planeGeometry args={[CARD.w, CARD.h]} />
              </mesh>
              {i === cardFaces.length - 1 ? (
                <mesh position={[CARD.w / 2 - 0.08, CARD.h / 2 - 0.08, 0.06]}>
                  <sphereGeometry args={[0.05, 16, 16]} />
                  <meshBasicMaterial color={live} toneMapped={false} />
                </mesh>
              ) : null}
            </>
          ) : (
            <ChatCard />
          )}
        </group>
      ))}
      <group ref={traveller}>
        <mesh geometry={cursorGeo} castShadow>
          <meshPhysicalMaterial color={violet} roughness={0.35} clearcoat={0.8} />
        </mesh>
      </group>
    </group>
  );
}
