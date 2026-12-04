"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { CHAPTERS } from "./chapters";
import { turnThreeOff } from "./store";
import { chapterProgress, readAnchors, scrollState } from "./scroll";
import { DemoArc } from "./scene/DemoArc";
import { Devices } from "./scene/Devices";
import { ExplodedSite } from "./scene/ExplodedSite";
import { Curtain, Finale } from "./scene/Finale";
import { HeroLogo } from "./scene/HeroLogo";
import { PageStacks } from "./scene/PageStacks";
import { RouteLine } from "./scene/RouteLine";
import { Stage } from "./scene/Stage";
import { CAMERA_Z, FOV, useLayout } from "./scene/common";

/** Reads the anchor boxes before anything else moves in a frame. */
function Anchors() {
  useFrame(() => readAnchors(), -1);
  return null;
}

/**
 * Renders only while a 3D chapter is on screen. Once the visitor is reading the
 * price table, founders or FAQ, the GPU rests (after a short fade-out).
 */
function Governor() {
  const setFrameloop = useThree((s) => s.setFrameloop);
  useEffect(() => {
    let running = true;
    let timer = 0;
    const check = () => {
      const any = CHAPTERS.some((n) => chapterProgress(n).visible);
      if (any) {
        window.clearTimeout(timer);
        timer = 0;
        if (!running) {
          running = true;
          setFrameloop("always");
        }
      } else if (running && !timer) {
        timer = window.setTimeout(() => {
          running = false;
          timer = 0;
          setFrameloop("never");
        }, 1500);
      }
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [setFrameloop]);
  return null;
}

/** Tells the page (and the loading screen) once the first 3D frame is on screen. */
function Ready() {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(() => {
      document.documentElement.dataset.threeReady = "1";
      window.dispatchEvent(new Event("sb3d:ready"));
    });
  });
  return null;
}

/** Loads a chapter's textures only when the visitor is within about two screens of it. */
function Near({ chapter, children }: { chapter: string; children: ReactNode }) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near) return;
    const check = () => {
      const c = scrollState.chapters[chapter];
      if (c && scrollState.y + scrollState.vh * 3 > c.top && scrollState.y < c.top + c.height + scrollState.vh) setNear(true);
    };
    check();
    const id = window.setInterval(check, 400);
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      window.clearInterval(id);
      window.removeEventListener("scroll", check);
    };
  }, [chapter, near]);
  return near ? <Suspense fallback={null}>{children}</Suspense> : null;
}

function Scene() {
  const { mobile } = useLayout();
  return (
    <>
      <Anchors />
      <Governor />
      <Stage mobile={mobile} />
      <HeroLogo />
      <Ready />
      <Near chapter="explode">
        <ExplodedSite />
      </Near>
      <Near chapter="route">
        <RouteLine />
      </Near>
      <Near chapter="devices">
        <Devices />
      </Near>
      <Near chapter="stacks">
        <PageStacks />
      </Near>
      <Near chapter="demos">
        <DemoArc />
      </Near>
      <Curtain />
      <Near chapter="finale">
        <Finale />
      </Near>
    </>
  );
}

/** If WebGL fails after all, quietly fall back to the 2D page. */
class Fallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    turnThreeOff();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Experience() {
  // Leaving the homepage drops the canvas; coming back must wait for the new first frame
  // before the 3D chapters turn see-through.
  useEffect(
    () => () => {
      delete document.documentElement.dataset.threeReady;
    },
    [],
  );

  return (
    <Fallback>
      {/* Fixed behind the page. lvh keeps it from resizing while a phone's address bar slides. */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-0 h-lvh">
        <Canvas
          shadows="percentage"
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ position: [0, 0, CAMERA_Z], fov: FOV, near: 0.5, far: 40 }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", () => turnThreeOff(), { once: true });
          }}
        >
          <Scene />
        </Canvas>
      </div>
    </Fallback>
  );
}
