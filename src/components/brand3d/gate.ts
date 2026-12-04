/**
 * Decides whether this device gets the 3D experience.
 *
 * 3D is skipped for: reduced motion, data-saver, low memory or few CPU cores,
 * or no WebGL2. Everyone else gets it. `?3d=on` / `?3d=off` override for testing.
 * The result lands on <html data-three="on|off">; CSS shows `.only-3d` / `.only-2d`.
 * `data-preload="on"` shows the loading screen, only on the first page view of a visit.
 *
 * It must stay plain, self-contained JavaScript: it is also inlined as a script
 * (see `threeGateScript`) so the right version shows from the very first paint.
 */
export function decideThree(firstLoad: boolean) {
  const d = document.documentElement;
  try {
    const q = new URLSearchParams(location.search).get("3d");
    let on: boolean;
    if (q === "on" || q === "off") {
      on = q === "on";
    } else {
      const n = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const save = !!(n.connection && n.connection.saveData);
      const mem = n.deviceMemory || 8;
      const cores = n.hardwareConcurrency || 8;
      const gl = !!document.createElement("canvas").getContext("webgl2");
      on = !reduce && !save && mem >= 4 && cores >= 4 && gl;
    }
    d.dataset.three = on ? "on" : "off";
    let seen = false;
    try {
      seen = sessionStorage.getItem("sb3d-seen") === "1";
      sessionStorage.setItem("sb3d-seen", "1");
    } catch {}
    d.dataset.preload = on && firstLoad && !seen ? "on" : "off";
  } catch {
    d.dataset.three = "off";
    d.dataset.preload = "off";
  }
}

export const threeGateScript = `(${decideThree.toString()})(true);`;
