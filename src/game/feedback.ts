import type { Obstacle } from "./level.ts";
export const effects = {
  rock: "knock",
  fan: "knock",
  spring: "boing",
  honey: "syrup",
  bubble: "pop",
  shell: "shell",
  ice: "slide",
  flake: "frost",
  moon: "lunar",
  entry: "gate",
  exit: "gate",
} as const satisfies Record<Obstacle["kind"], string>;
export type Cue =
  | (typeof effects)[Obstacle["kind"]]
  | "drop"
  | "tap"
  | "pluck"
  | "bounce"
  | "star1"
  | "star2"
  | "star3"
  | "catch"
  | "perfect";
type Snapshot = {
  contact?: { age: number; index: number } | null;
  score: number;
  bounces: number;
  won: boolean;
};
export function cues(before: Snapshot, now: Snapshot, objects?: Obstacle[]) {
  const result: Cue[] = [];
  const object = now.contact && objects?.[now.contact.index];
  if (object && now.contact !== before.contact)
    result.push(effects[object.kind]);
  if (now.bounces > before.bounces) result.push("bounce");
  for (let n = before.score + 1; n <= now.score; n++)
    result.push(n === 1 ? "star1" : n === 2 ? "star2" : "star3");
  if (now.won && !before.won)
    result.push(now.score === 3 ? "perfect" : "catch");
  return result;
}
export const demoRope: import("./level").Rope = [
  { x: 80, y: 275 },
  { x: 330, y: 375 },
  0.06,
];
export function lesson(ropes: number, miss: boolean) {
  if (!ropes) return "draw";
  return miss ? "adjust" : "play";
}
