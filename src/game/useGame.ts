import { usePreferences } from "../services/preferences";
import { useEffect, useReducer, useState } from "react";

import * as Haptics from "expo-haptics";
import { createGame, reduce, count } from "./engine";
import type { Level, Rope } from "./level";
import { record, readBest } from "../services/progress";
export function useGame(
  level: Level,
  preview?: { ropes: Rope[]; replay: boolean },
) {
  const sandbox = !!preview;
  const [game, dispatch] = useReducer(reduce, level, (l) => {
    const start = { ...createGame(l), ropes: preview?.ropes ?? [] };
    return preview?.replay ? reduce(start, { type: "play" }) : start;
  });
  const { f, paused, bounces } = game;
  const [best, save] = useState(-1),
    [fps, setFps] = useState(0);
  useEffect(() => {
    if (sandbox) return;
    let active = true;
    readBest(level.id)
      .then((n) => {
        if (active) save((old) => Math.max(old, n));
      })
      .catch(console.warn);
    return () => {
      active = false;
    };
  }, [level, sandbox]);
  useEffect(() => {
    if (paused || f.status !== "fly") return;
    let last = performance.now(),
      sample = last,
      frames = 0,
      id = 0;
    function loop() {
      const now = performance.now();
      dispatch({ type: "frame", seconds: (now - last) / 1000 });
      last = now;
      if (__DEV__ && ++frames && now - sample >= 500) {
        setFps(Math.round((frames * 1000) / (now - sample)));
        sample = now;
        frames = 0;
      }
      id = requestAnimationFrame(loop);
    }
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [paused, f.status]);
  useEffect(() => {
    if (bounces)
      if (usePreferences.getState().vibration)
        void Haptics.selectionAsync().catch(console.warn);
  }, [bounces]);
  useEffect(() => {
    if (f.status === "won") {
      if (usePreferences.getState().vibration)
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        ).catch(console.warn);
      if (!sandbox) void record(level.id, count(f.mask));
    }
  }, [f.status, f.mask, level, sandbox]);
  function retry() {
    if (f.status === "won") save(Math.max(best, count(f.mask)));
    dispatch({ type: "retry" });
  }
  return { game, dispatch, best, retry, fps };
}
