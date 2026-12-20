import type { Flight } from "./flight.ts";
import type { Point } from "./level.ts";
export function reaction(f: Flight, m: Point, finger?: Point) {
  if (f.status === "won") return f.mask === 7 ? "perfect" : "chew";
  if (f.status === "ready")
    return finger ? "draw" : f.trail.length ? "miss" : "idle";
  const dx = f.x - m.x,
    dy = f.y - m.y;
  if (dx > 18 && f.vx > 0 && Math.abs(dy) < 94) return "startled";
  if (Math.hypot(dx, dy) < 112) return "catch";
  if (f.hold) return "brace";
  return f.vy < 0 ? "spring" : "watch";
}
export type Reaction = ReturnType<typeof reaction>;
const pulse = (t: number, d: number) =>
  t < 0 || t > d ? 0 : Math.sin((Math.PI * t) / d);
export function pose(state: Reaction, t: number, target: Point, m: Point) {
  const full = state === "perfect" || state === "chew",
    open = state === "catch";
  const quiet = state === "idle" || state === "miss";
  const sleep = quiet && t >= 18;
  const hunger = quiet && !sleep ? pulse((t % 9) - 5, 1.6) : 0;
  const sad = state === "miss" ? pulse(t, 1.25) : 0;
  const surprise = state === "startled" ? pulse(t, 0.4) : 0;
  const spring = state === "spring" ? pulse(t, 0.35) : 0;
  const hop =
    state === "perfect"
      ? pulse(t - 0.42, 0.48) + 0.55 * pulse(t - 0.95, 0.36)
      : 0;
  const chew = full ? Math.sin(21 * t) * Math.exp(-1.65 * t) : 0;
  const hiccup = full ? pulse(t - 0.32, 0.17) : 0;
  const dx = target.x - m.x - 25,
    dy = target.y - m.y + 18,
    norm = Math.max(30, Math.hypot(dx, dy));
  const blink = sleep || (!open && ((t + 1.2) % 3.6 < 0.14 || sad > 0.88));
  const flutter = full
    ? Math.sin(29 * t) * Math.exp(-t * 0.95)
    : Math.sin(4 * t) * 0.18;
  return {
    full,
    open,
    blink,
    sleep,
    chew,
    hop,
    hunger,
    gazeX: dx / norm,
    gazeY: hunger > 0.3 ? 1 : dy / norm,
    lift: open ? 0 : hop * 23 + hiccup * 6 + spring * 5 + surprise * 6,
    tilt: open
      ? 0
      : -(
          (0.13 * dy) / norm +
          sad * 0.18 +
          hunger * 0.22 +
          (sleep ? 0.24 : 0)
        ) +
        surprise * 0.23,
    wing: flutter * 0.36 + spring * 0.24 + surprise * 0.26,
    tail: Math.sin(t * 3.1) * 0.09 + flutter * 0.12,
    stretch: open
      ? 1
      : 1 +
        Math.sin(t * (sleep ? 2.3 : 3.7)) * 0.014 +
        chew * 0.05 +
        hop * 0.06 -
        sad * 0.09 -
        (state === "brace" ? 0.065 : 0),
    sparks: state === "perfect" ? pulse(t - 0.45, 1.05) : 0,
  };
}
