import {
  firstBite,
  type Level,
  type Rope,
  type Point,
  type Obstacle,
} from "../game/level.ts";
import { distance, valid } from "../game/rope.ts";
import { initial, tick } from "../game/flight.ts";
import { count } from "../game/engine.ts";
export type Draft = { level: Level; solution: Rope[] };
export const example: Draft = {
  level: {
    ...firstBite,
    id: "draft-1",
    title: "First Bite copy",
    gravity: 850,
    elasticity: 0.98,
    obstacles: [],
  },
  solution: [[{ x: 110, y: 300 }, { x: 345, y: 348 }, 0.2]],
};
const number = (v: number, lo: number, hi: number) =>
  Number.isFinite(v) && v >= lo && v <= hi;
const point = (p: Point, r = 0) =>
  p && number(p.x, r, 800 - r) && number(p.y, r, 450 - r);
export function issue(l: Level): string {
  if (
    !l ||
    typeof l.title !== "string" ||
    !l.title.trim() ||
    l.title.length > 32
  )
    return "Enter a title (1–32 letters)";
  if (
    !point(l.start, 22) ||
    !point(l.mouth) ||
    !number(l.mouth.x, 55, 630) ||
    !number(l.mouth.y, 75, 292)
  )
    return "Move the candy or Nomi inside the stage";
  if (
    !Array.isArray(l.stars) ||
    l.stars.length !== 3 ||
    !l.stars.every((p) => point(p, 22))
  )
    return "Place three stars inside the stage";
  if (
    !Number.isInteger(l.ropeCount) ||
    !number(l.ropeCount, 1, 3) ||
    !number(l.maxLength, 60, 600) ||
    !number(l.gravity ?? 850, 100, 1800) ||
    !number(l.elasticity ?? 0.98, 0.3, 1)
  )
    return "Check rope and physics limits";
  const objects = l.obstacles ?? [];
  if (!Array.isArray(objects) || objects.length > 16)
    return "Use at most 16 obstacles";
  for (const o of objects) {
    if (!o || !number(o.radius, 18, 80) || !point(o, o.radius))
      return "Keep obstacles inside the stage";
    if (
      o.kind !== "rock" &&
      o.kind !== "spring" &&
      o.kind !== "honey" &&
      o.kind !== "bubble" &&
      o.kind !== "shell" &&
      o.kind !== "ice" &&
      o.kind !== "flake" &&
      o.kind !== "moon" &&
      o.kind !== "entry" &&
      o.kind !== "exit" &&
      (o.kind !== "fan" ||
        !["up", "down", "left", "right"].includes(o.direction) ||
        !number(o.strength, 100, 3000) ||
        !number(o.reach, 40, 500))
    )
      return "Invalid obstacle or air current";
  }
  const entries = objects.filter((o) => o.kind === "entry").length;
  if (
    entries > 1 ||
    entries !== objects.filter((o) => o.kind === "exit").length
  )
    return "Use one matching portal pair";
  const bodies = [
    { ...l.start, radius: 21 },
    { x: l.mouth.x + 48, y: l.mouth.y + 6, radius: 72 },
    ...l.stars.map((p) => ({ ...p, radius: 20 })),
    ...objects,
  ];
  if (
    bodies.some((a, i) =>
      bodies.slice(i + 1).some((b) => distance(a, b) < a.radius + b.radius),
    )
  )
    return "Separate overlapping objects";
  return "";
}
export function ropeIssue(level: Level, solution: Rope[]) {
  if (!Array.isArray(solution) || solution.length > level.ropeCount)
    return "Too many ropes";
  for (let i = 0; i < solution.length; i++) {
    const r = solution[i];
    if (
      !Array.isArray(r) ||
      r.length < 2 ||
      r.length > 3 ||
      !point(r[0]) ||
      !point(r[1]) ||
      (r.length === 3 && !number(r[2]!, -0.4, 0.4)) ||
      !valid(r, level, solution.slice(0, i))
    )
      return "Check rope " + (i + 1) + " placement";
  }
  return "";
}
export function verify({ level, solution }: Draft, trace?: Point[]) {
  const error = issue(level) || ropeIssue(level, solution);
  if (error) return { perfect: false, message: error };
  const f = initial(level);
  f.status = "fly";
  const state = () => f.status;
  let steps = 0;
  while (state() === "fly" && steps++ < 1250) {
    tick(f, solution, level);
    if (state() !== "ready" && steps % 6 === 0) trace?.push({ x: f.x, y: f.y });
  }
  const caught = state() === "won";
  return {
    perfect: caught && f.mask === 7,
    message: caught
      ? count(f.mask) + "/3 stars · " + steps + " ticks"
      : "Miss · adjust the ropes",
  };
}
export function parseDraft(text: string): Draft {
  if (text.length > 64000) throw Error("File is too large");
  const data = JSON.parse(text);
  const level = data?.level as Level;
  const error = issue(level) || ropeIssue(level, data.solution);
  if (error) throw Error(error);
  return { level: { ...level, assets: [] }, solution: data.solution };
}
export function bounded(p: Point, r: number): Point {
  return {
    x: Math.round(Math.min(800 - r, Math.max(r, p.x))),
    y: Math.round(Math.min(450 - r, Math.max(r, p.y))),
  };
}
export function moveObject(l: Level, i: number, p: Point): Level {
  if (i === 0) return { ...l, start: bounded(p, 22) };
  if (i === 1)
    return {
      ...l,
      mouth: {
        x: Math.round(Math.max(55, Math.min(630, p.x))),
        y: Math.round(Math.max(75, Math.min(292, p.y))),
      },
    };
  if (i < 5)
    return {
      ...l,
      stars: l.stars.map((q, j) => (j === i - 2 ? bounded(p, 22) : q)),
    };
  return {
    ...l,
    obstacles: l.obstacles?.map((o, j) =>
      j === i - 5 ? { ...o, ...bounded(p, o.radius) } : o,
    ),
  };
}
export function addObstacle(l: Level, kind: Obstacle["kind"]): Level {
  if (kind === "entry") {
    const objects = l.obstacles ?? [];
    if (objects.length > 14 || objects.some((o) => o.kind === "entry"))
      return l;
    const a = addObstacle(l, "rock");
    const b = addObstacle(a, "rock");
    return {
      ...b,
      obstacles: b.obstacles?.map((o, i) =>
        i < objects.length
          ? o
          : { ...o, kind: i === objects.length ? "entry" : "exit" },
      ),
    };
  }
  const pos = { x: 405, y: 320, radius: 30 };
  const item: Obstacle =
    kind !== "fan"
      ? { ...pos, kind }
      : { ...pos, kind, direction: "up", strength: 1300, reach: 175 };
  const next = { ...l, obstacles: [...(l.obstacles ?? []), item] };
  for (let y = 320; y >= 40; y -= 70)
    for (let x = 405; x < 1100; x += 70) {
      item.x = (x % 700) + 40;
      item.y = y;
      if (!issue(next)) return next;
    }
  return next;
}
