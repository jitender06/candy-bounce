export type Point = { x: number; y: number };
export type Rope = [Point, Point, number?];
export const world = { width: 800, height: 450 };
export type Obstacle = Point & { radius: number } & (
    | {
        kind:
          | "rock"
          | "spring"
          | "honey"
          | "bubble"
          | "shell"
          | "ice"
          | "flake"
          | "moon"
          | "entry"
          | "exit";
      }
    | {
        kind: "fan";
        direction: "up" | "right" | "down" | "left";
        strength: number;
        reach: number;
      }
  );
export type Level = {
  id: string;
  title: string;
  start: Point;
  mouth: Point;
  stars: Point[];
  maxLength: number;
  ropeCount: number;
  assets: number[];
  gravity?: number;
  elasticity?: number;
  obstacles?: Obstacle[];
};
export const firstBite: Level = {
  id: "first-bite",
  title: "First Bite",
  start: { x: 205, y: 64 },
  mouth: { x: 583, y: 244 },
  stars: [
    { x: 205, y: 181 },
    { x: 363, y: 238 },
    { x: 502, y: 211 },
  ],
  maxLength: 300,
  ropeCount: 1,
  assets: [],
};
export function viewport(width: number, height: number) {
  const s = Math.min(width / world.width, height / world.height);
  const left = (width - world.width * s) / 2,
    top = (height - world.height * s) / 2;
  return {
    width,
    height,
    s,
    left,
    top,
    toWorld: (x: number, y: number) => ({
      x: (x - left) / s,
      y: (y - top) / s,
    }),
  };
}
