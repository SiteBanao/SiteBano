/** Lets the 3D code switch the page back to 2D (and tell the gate to unmount the canvas). */
const listeners = new Set<() => void>();

export function subscribeThree(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Falls back to the 2D page, for example if the WebGL context can't be created or is lost. */
export function turnThreeOff() {
  const d = document.documentElement;
  d.dataset.three = "off";
  d.dataset.preload = "off";
  delete d.dataset.threeReady;
  listeners.forEach((fn) => fn());
}
