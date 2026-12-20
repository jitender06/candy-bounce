import { initial, dt, tick } from "./flight.ts";
import { valid } from "./rope.ts";
import type { Level, Rope } from "./level.ts";
export const count = (mask: number) =>
  [1, 2, 4].filter((bit) => mask & bit).length;
export function createGame(level: Level) {
  return {
    level,
    f: initial(level),
    ropes: [] as Rope[],
    history: [] as Rope[][],
    future: [] as Rope[][],
    paused: false,
    acc: 0,
    bounces: 0,
    misses: 0,
  };
}
export type Game = ReturnType<typeof createGame>;
export type Action =
  | { type: "frame"; seconds: number }
  | { type: "edit"; rope: Rope | null; index?: number }
  | { type: "play" | "pause" | "resume" | "undo" | "redo" | "retry" | "touch" };
export function reduce(game: Game, a: Action): Game {
  const { level, f, ropes, history, future } = game;
  if (a.type === "retry")
    return {
      ...game,
      paused: false,
      acc: 0,
      misses: f.status === "won" ? 0 : game.misses,
      f: { ...initial(level), trail: f.status === "won" ? [] : f.trail },
    };
  if (a.type === "resume") return { ...game, paused: false };
  if (game.paused || f.status === "won") return game;
  if (a.type === "pause") return { ...game, paused: true };
  if (f.status === "fly") {
    if (a.type !== "frame") return game;
    const next = { ...f };
    let acc = game.acc + Math.min(0.08, a.seconds),
      bounces = game.bounces;
    while (acc >= dt && next.status === "fly") {
      tick(next, ropes, level);
      if (next.impact?.age === next.age) bounces++;
      acc -= dt;
    }
    return {
      ...game,
      f: next,
      acc,
      bounces,
      misses: game.misses + Number(next.status === "ready"),
    };
  }
  switch (a.type) {
    case "play":
      return { ...game, f: { ...initial(level), status: "fly" }, acc: 0 };
    case "touch":
      return { ...game, f: initial(level) };
    case "edit": {
      const i = a.index ?? 0;
      if (
        i < 0 ||
        i > ropes.length ||
        i >= level.ropeCount ||
        (!a.rope && !ropes[i])
      )
        return game;
      const updated = ropes.slice();
      if (a.rope) {
        if (
          !valid(
            a.rope,
            level,
            ropes.filter((_, j) => j !== i),
          )
        )
          return game;
        updated[i] = a.rope;
      } else updated.splice(i, 1);
      return {
        ...game,
        ropes: updated,
        history: [...history.slice(-99), ropes],
        future: [],
        f: initial(level),
      };
    }
    case "undo":
      return history.length
        ? {
            ...game,
            ropes: history[history.length - 1],
            history: history.slice(0, -1),
            future: [...future, ropes],
            f: initial(level),
          }
        : game;
    case "redo":
      return future.length
        ? {
            ...game,
            ropes: future[future.length - 1],
            future: future.slice(0, -1),
            history: [...history, ropes],
            f: initial(level),
          }
        : game;
    default:
      return game;
  }
}
