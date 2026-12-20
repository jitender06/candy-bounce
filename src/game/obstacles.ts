import type { Obstacle, Point } from "./level.ts";
export const vectors = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
type Body = Point & { vx: number; vy: number };
export function inWind(
  body: Point,
  o: Obstacle,
): o is Extract<Obstacle, { kind: "fan" }> {
  if (o.kind !== "fan") return false;
  const n = vectors[o.direction],
    dx = body.x - o.x,
    dy = body.y - o.y;
  const along = dx * n.x + dy * n.y - o.radius;
  return (
    along >= 0 && along <= o.reach && Math.abs(dx * n.y - dy * n.x) <= o.radius
  );
}
export function wind(body: Body, o: Obstacle, dt: number) {
  if (!inWind(body, o)) return;
  const n = vectors[o.direction];
  body.vx += n.x * o.strength * dt;
  body.vy += n.y * o.strength * dt;
}
export function repel(body: Body, o: Obstacle) {
  const dx = body.x - o.x,
    dy = body.y - o.y,
    d = Math.hypot(dx, dy);
  if (d >= o.radius + 21) return 0;
  const nx = d ? dx / d : 0,
    ny = d ? dy / d : -1;
  body.x = o.x + nx * (o.radius + 21);
  body.y = o.y + ny * (o.radius + 21);
  const dot = body.vx * nx + body.vy * ny;
  if (dot < 0) {
    // Skate along the ice in the incoming direction, turning fall speed into glide.
    if (o.kind === "ice" && ny < -0.65 && body.vy > 0) {
      const glide =
        Math.hypot(body.vx, body.vy) * 0.96 * (body.vx < 0 ? -1 : 1);
      body.vx = -ny * glide + nx * 55;
      body.vy = nx * glide + ny * 55;
      return -dot;
    }
    if (o.kind === "shell" && ny < -0.7 && body.vy > 0) {
      body.vx = 370;
      body.vy = -240;
      return -dot;
    }
    // Berry skins kick outward. Honey absorbs most of the normal speed.
    const impulse =
      o.kind === "spring" ? 2.25 : o.kind === "honey" ? 1.22 : 1.74;
    body.vx -= impulse * dot * nx;
    body.vy -= impulse * dot * ny;
    return -dot;
  }
  return 0;
}
