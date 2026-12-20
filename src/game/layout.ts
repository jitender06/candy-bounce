import { viewport, type Point } from "./level.ts";

type Insets = { left: number; right: number; top: number; bottom: number };
export function screenLayout(width: number, height: number, insets: Insets) {
  const w = Math.max(1, width - insets.left - insets.right);
  const h = Math.max(1, height - insets.top - insets.bottom);
  const safe = viewport(w, h);
  const left = insets.left + safe.left,
    top = insets.top + safe.top;
  return {
    width,
    height,
    left,
    top,
    s: safe.s,
    safeWidth: w,
    safeHeight: h,
    insets,
    toWorld: (x: number, y: number) =>
      safe.toWorld(x - insets.left, y - insets.top),
    // Spread the island centers, not the circular buttons or artwork.
    distribute: ({ x, y }: Point) => ({
      x: 400 + ((x - 400) * w) / (800 * safe.s),
      y: 225 + ((y - 225) * h) / (450 * safe.s),
    }),
  };
}

export const menuLinks = [
  ["Play", "/play", 143, 490, 554, 200],
  ["Choose World", "/worlds", 164, 716, 507, 126],
  ["Settings", "/settings", 1521, 20, 126, 125],
] as const;

export function menuLayout(width: number, height: number, insets: Insets) {
  const w = Math.max(1, width - insets.left - insets.right);
  const h = Math.max(1, height - insets.top - insets.bottom);
  // Only the outer sky and clouds can bleed into the device cutouts.
  const s = Math.min(
    width / 1672,
    height / 941,
    w / 1600,
    h / 905,
    (width - insets.right) / 1650,
    (width - insets.left) / 1622,
  );
  const insetX = Math.max(0, insets.left - 50 * s);
  const end = Math.max(
    insetX,
    width - 1672 * s - Math.max(0, insets.right - 22 * s),
  );
  const spare = end - insetX;
  const left = insetX + spare * 0.08,
    right = end - spare * 0.08;
  const top = Math.max(
    insets.top - 16 * s,
    Math.min(height - insets.bottom - 921 * s, (height - 941 * s) / 2),
  );
  return {
    s,
    left,
    right,
    top,
    buttons: menuLinks.map(([label, to, x, y, w, h]) => ({
      label,
      to,
      left: (to === "/settings" ? right : left) + x * s,
      top: top + y * s,
      width: w * s,
      height: h * s,
    })),
  };
}
