import { world, type Rope, type Point, type Level } from "./level.ts";
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (x: number, bound = 1) => Math.max(-bound, Math.min(bound, x));
const maxBend = 0.4;
// A signed midpoint offset as a fraction of the chord. Projection along the
// chord stays monotone, so the fitted strand cannot loop or fold over itself.
export function at([a, b, bend = 0]: Rope, t: number) {
  const x = b.x - a.x,
    y = b.y - a.y,
    k = 4 * t * (1 - t) * bend;
  return { x: a.x + t * x - k * y, y: a.y + t * y + k * x };
}
export function lengthOf([a, b, h = 0]: Rope) {
  const k = 4 * Math.abs(h);
  return (
    distance(a, b) * (k ? (Math.sqrt(1 + k * k) + Math.asinh(k) / k) / 2 : 1)
  );
}
function project(a: Point, b: Point, p: Point) {
  const x = b.x - a.x,
    y = b.y - a.y,
    l = x * x + y * y || 1;
  return {
    t: ((p.x - a.x) * x + (p.y - a.y) * y) / l,
    v: ((p.y - a.y) * x - (p.x - a.x) * y) / l,
  };
}
export function closest(r: Rope, p: Point) {
  const { t: u, v } = project(r[0], r[1], p);
  const h = 4 * (r[2] ?? 0);
  let t = Math.min(1, Math.max(0, u));
  if (h) {
    // Bracket the global minimum before refinement (both ends of a bowl can be close).
    const cost = (x: number) => (x - u) ** 2 + (h * x * (1 - x) - v) ** 2;
    for (let i = 0; i <= 16; i++) if (cost(i / 16) < cost(t)) t = i / 16;
    let l = Math.max(0, t - 1 / 16),
      b = Math.min(1, t + 1 / 16);
    for (let i = 0; i < 22; i++) {
      const x = (2 * l + b) / 3,
        y = (l + 2 * b) / 3;
      if (cost(x) < cost(y)) b = y;
      else l = x;
    }
    if (cost((l + b) / 2) < cost(t)) t = (l + b) / 2;
  }
  return { ...at(r, t), t };
}
function limited(a: Point, b: Point, h: number, max: number): Rope {
  const scale = Math.min(1, max / (lengthOf([a, b, h]) || 1));
  return [a, { x: a.x + (b.x - a.x) * scale, y: a.y + (b.y - a.y) * scale }, h];
}
export function fitStroke(points: Point[], end: Point, max: number): Rope {
  const a = points[0];
  let numerator = 0,
    denominator = 0;
  // Weight by distance travelled, not the number of touch events.
  for (let i = 1; i < points.length; i++) {
    const { t, v } = project(a, end, points[i]);
    if (t <= 0 || t >= 1) continue;
    const w =
      distance(points[i - 1], points[i]) +
      distance(points[i], points[i + 1] ?? end);
    const q = 4 * t * (1 - t);
    numerator += w * q * v;
    denominator += w * q * q;
  }
  const h = clamp(numerator / (denominator || 1), maxBend);
  return limited(a, end, Math.abs(h) * distance(a, end) < 2 ? 0 : h, max);
}
export type Grip = "start" | "end" | "bend" | "slide";
export function grip(r: Rope, p: Point): Grip | null {
  const d = [distance(p, r[0]), distance(p, r[1]), distance(p, at(r, 0.5))];
  const i = d.indexOf(Math.min(...d));
  if (d[i] < (i === 2 ? 17 : 28)) return (["start", "end", "bend"] as const)[i];
  return distance(closest(r, p), p) < 22 ? "slide" : null;
}
export function adjust(
  r: Rope,
  mode: Grip,
  from: Point,
  p: Point,
  max: number,
): Rope {
  const [a, b, h = 0] = r;
  const shift = (q: Point) => ({
    x: q.x + p.x - from.x,
    y: q.y + p.y - from.y,
  });
  if (mode === "slide") return [shift(a), shift(b), h];
  if (mode === "end") return limited(a, shift(b), h, max);
  if (mode === "start") {
    const [, moved] = limited(b, shift(a), -h, max);
    return [moved, b, h];
  }
  const wanted = clamp(project(a, b, shift(at(r, 0.5))).v, maxBend);
  if (lengthOf([a, b, wanted]) <= max) return [a, b, wanted];
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 16; i++) {
    const mid = (hi + lo) / 2;
    if (lengthOf([a, b, wanted * mid]) > max) hi = mid;
    else lo = mid;
  }
  return [a, b, wanted * lo];
}
export function valid(
  r: Rope,
  { start, mouth, maxLength, obstacles }: Level,
  others: Rope[] = [],
) {
  const center = { x: mouth.x + 49, y: mouth.y + 6 };
  if (
    obstacles?.some((o) => distance(closest(r, o), o) <= o.radius + 6) ||
    distance(r[0], r[1]) < 40 ||
    Math.abs(r[2] ?? 0) > maxBend ||
    lengthOf(r) > maxLength + 0.001 ||
    distance(closest(r, start), start) <= 26 ||
    distance(closest(r, center), center) <= 79 ||
    distance(closest(r, mouth), mouth) <= 25
  )
    return false;
  for (let i = 0; i <= 48; i++) {
    const p = at(r, i / 48);
    if (!(
      p.x >= 12 &&
      p.x <= world.width - 12 &&
      p.y >= 14 &&
      p.y <= world.height - 15
    ))
      return false;
    if (others.some((other) => distance(closest(other, p), p) < 14))
      return false;
  }
  return true;
}
