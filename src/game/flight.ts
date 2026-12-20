import { wind, repel } from "./obstacles.ts";
import { world, type Point, type Level, type Rope } from "./level.ts";
import { closest, distance } from "./rope.ts";
export const dt = 1 / 120;
const maxContactTicks = 13;
const radius = 25;
type Impact = {
  index: number;
  t: number;
  nx: number;
  ny: number;
  depth: number;
  duration: number;
  x: number;
  y: number;
  age: number;
};
export const initial = ({ start }: Level) => ({
  ...start,
  vx: 0,
  vy: 0,
  age: 0,
  mask: 0,
  pickups: [0, 0, 0],
  contact: null as null | { index: number; age: number },
  popped: 0,
  floatTicks: 0,
  reverseTicks: 0,
  hold: 0,
  dip: 0,
  impact: null as Impact | null,
  trail: [] as Point[],
  status: "ready" as "ready" | "fly" | "won",
});
export type Flight = ReturnType<typeof initial>;

function collide(f: Flight, r: Rope, index: number, elasticity: number) {
  // The perpendicular bend offset peaks at the midpoint. Skip distant
  // chords before running the curved strand's closest-point solver.
  const [a, b, bend = 0] = r;
  const dx = (a.y - b.y) * bend,
    dy = (b.x - a.x) * bend;
  if (
    f.x < Math.min(a.x, b.x) + Math.min(0, dx) - radius ||
    f.x > Math.max(a.x, b.x) + Math.max(0, dx) + radius ||
    f.y < Math.min(a.y, b.y) + Math.min(0, dy) - radius ||
    f.y > Math.max(a.y, b.y) + Math.max(0, dy) + radius
  )
    return;
  const p = closest(r, f),
    d = distance(p, f);
  if (d >= radius || d < 1e-6) return;
  const nx = (f.x - p.x) / d,
    ny = (f.y - p.y) / d;
  const normal = f.vx * nx + f.vy * ny;
  if (normal >= 0) return;
  f.x = p.x + radius * nx;
  f.y = p.y + radius * ny;
  // Store launch velocity until the strand returns to rest. Lose a little
  // more energy on normal compression than along the tangent.
  f.vx = 0.99 * f.vx - (0.99 + elasticity) * normal * nx;
  f.vy = 0.99 * f.vy - (0.99 + elasticity) * normal * ny;
  const compliance = Math.sqrt(4 * p.t * (1 - p.t));
  // The anchors are stiffer than the center. Glancing hits release quickly.
  const duration = Math.max(
    1,
    Math.round(maxContactTicks * compliance * Math.min(1, -normal / 240)),
  );
  const depth = Math.min(28, (-normal * dt * duration) / Math.PI) * compliance;
  f.impact = {
    index,
    t: p.t,
    nx,
    ny,
    depth,
    duration,
    x: f.x,
    y: f.y,
    age: f.age,
  };
  f.hold = duration;
}

export function tick(f: Flight, ropes: Rope[], level: Level) {
  f.age++;
  if (f.hold && f.impact) {
    // Half-period spring solution. Keep the physical center and drawing in sync.
    const hit = f.impact;
    f.hold--;
    f.dip = Math.sin((Math.PI * f.hold) / hit.duration) * hit.depth;
    f.x = hit.x - hit.nx * f.dip;
    f.y = hit.y - hit.ny * f.dip;
  } else {
    f.vy +=
      (level.gravity ?? 850) *
      dt *
      (f.reverseTicks > 0 ? -1 : f.floatTicks > 0 ? 0.18 : 1);
    if (f.reverseTicks > 0) f.reverseTicks--;
    if (f.floatTicks > 0) f.floatTicks--;
    for (const o of level.obstacles ?? []) wind(f, o, dt);
    const speed = Math.hypot(f.vx, f.vy);
    if (speed > 1600) {
      f.vx *= 1600 / speed;
      f.vy *= 1600 / speed;
    }
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    level.obstacles?.forEach((o, i) => {
      if (o.kind === "exit") return;
      if (o.kind === "entry") {
        if (!(f.popped & (1 << i)) && distance(f, o) < o.radius) {
          const target = level.obstacles!.findIndex((p) => p.kind === "exit");
          if (target >= 0) {
            const destination = level.obstacles![target];
            f.x = destination.x;
            f.y = destination.y;
            f.trail = [];
            f.contact = { index: i, age: f.age };
            f.popped |= (1 << i) | (1 << target);
          }
        }
        return;
      }
      if (o.kind === "bubble" || o.kind === "flake" || o.kind === "moon") {
        if (!(f.popped & (1 << i)) && distance(f, o) < o.radius + 21) {
          f.popped |= 1 << i;
          f.contact = { index: i, age: f.age };
          if (o.kind === "moon") {
            f.reverseTicks = 48;
            f.floatTicks = 0;
          } else if (o.kind === "flake") {
            f.reverseTicks = 0;
            f.floatTicks = 72;
            f.vy = Math.min(f.vy, 0);
          } else f.vy = Math.min(f.vy, -340);
        }
      } else if (
        repel(f, o) > 75 &&
        (f.contact?.index !== i || f.age - f.contact.age > 10)
      )
        f.contact = { index: i, age: f.age };
    });
    for (let i = 0; i < ropes.length && !f.hold; i++)
      collide(f, ropes[i], i, level.elasticity ?? 0.98);
    if (f.impact && f.age - f.impact.age > f.impact.duration + 42)
      f.impact = null;
  }
  if (f.age % 5 === 0) {
    // Keep earlier snapshots intact and allocate only on sample ticks.
    f.trail = f.trail.slice(-10);
    f.trail.push({ x: f.x, y: f.y });
  }
  level.stars.forEach((s, i) => {
    if (!(f.mask & (1 << i)) && distance(f, s) < 36) {
      f.mask |= 1 << i;
      f.pickups = f.pickups.slice();
      f.pickups[i] = f.age;
    }
  });
  if (distance(f, level.mouth) < 40) {
    f.status = "won";
    return;
  }
  if (
    f.x < -19 ||
    f.x > world.width + 19 ||
    f.y > world.height + 19 ||
    f.y < -19 ||
    f.age > 1200 ||
    (f.hold && Math.hypot(f.vx, f.vy) < 45)
  ) {
    Object.assign(f, initial(level), { trail: f.trail });
  }
}
