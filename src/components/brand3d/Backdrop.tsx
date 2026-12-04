/**
 * The studio sweep behind the 3D layer: white at the top of the screen deepening
 * to soft violet at the bottom, like a photo-studio backdrop. It is fixed behind
 * the canvas and shows wherever a 3D chapter is see-through (3D devices only;
 * the flat page's sections paint their own colours). Styles: `.backdrop` in globals.css.
 */
export function Backdrop() {
  return <div aria-hidden className="backdrop only-3d" />;
}
