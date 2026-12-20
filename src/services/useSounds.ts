import { createEffect, stopPlayer, audioEnabled } from "./replay";
import type { Flight } from "../game/flight";
import type { Obstacle } from "../game/level";
import { createAudioPlayer } from "expo-audio";
import { usePreferences } from "./preferences";
import { useCallback, useEffect, useRef } from "react";
import { effects, cues, type Cue } from "../game/feedback";

const files: Record<Cue, number> = {
  knock: require("../../assets/sfx/knock.wav"),
  boing: require("../../assets/sfx/boing.wav"),
  syrup: require("../../assets/sfx/syrup.wav"),
  pop: require("../../assets/sfx/pop.wav"),
  shell: require("../../assets/sfx/shell.wav"),
  slide: require("../../assets/sfx/slide.wav"),
  frost: require("../../assets/sfx/frost.wav"),
  lunar: require("../../assets/sfx/lunar.wav"),
  gate: require("../../assets/sfx/gate.wav"),
  drop: require("../../assets/sfx/drop.wav"),
  tap: require("../../assets/sfx/tap.wav"),
  pluck: require("../../assets/sfx/pluck.wav"),
  bounce: require("../../assets/sfx/bounce.wav"),
  star1: require("../../assets/sfx/star1.wav"),
  star2: require("../../assets/sfx/star2.wav"),
  star3: require("../../assets/sfx/star3.wav"),
  catch: require("../../assets/sfx/catch.wav"),
  perfect: require("../../assets/sfx/perfect.wav"),
};
export function useSounds(
  score: number,
  bounces: number,
  won: boolean,
  paused: boolean,
  contact: Flight["contact"],
  objects?: Obstacle[],
) {
  const enabled = usePreferences(audioEnabled);
  const bank = useRef(new Map<Cue, ReturnType<typeof createEffect>>());
  const last = useRef({ contact, score: 0, bounces: 0, won: false });
  useEffect(() => {
    if (!enabled) return;
    const players = bank.current;
    const needed = new Set<Cue>([
      "tap",
      "pluck",
      "bounce",
      "drop",
      "star1",
      "star2",
      "star3",
      "catch",
      "perfect",
    ]);
    for (const o of objects ?? []) needed.add(effects[o.kind]);
    for (const name of needed) {
      try {
        players.set(name, createEffect(createAudioPlayer(files[name])));
      } catch (e) {
        console.warn("Sound unavailable", name, e);
      }
    }
    return () => {
      players.forEach((p) => p.remove());
      players.clear();
    };
  }, [enabled, objects]);
  const play = useCallback(
    (name: Cue, pitch = 1) => {
      if (!enabled || paused) return;
      const player = bank.current.get(name);
      void player
        ?.play(name === "pluck" ? pitch : undefined)
        .catch((e) => console.warn("Sound playback failed", name, e));
    },
    [enabled, paused],
  );
  useEffect(() => {
    const now = { contact, score, bounces, won };
    if (paused || !enabled || (last.current.won && !won))
      bank.current.forEach((p) => p.pause());
    for (const cue of cues(last.current, now, objects)) play(cue);
    last.current = now;
  }, [score, bounces, won, play, paused, enabled, contact, objects]);
  return {
    enabled,
    toggle: () => usePreferences.getState().toggle("sound"),
    play,
  };
}

// One ambient layer per level, even when several fans overlap.
export function useBreeze(active: boolean, inside: boolean) {
  const player = useRef<ReturnType<typeof createAudioPlayer> | null>(null);
  useEffect(() => {
    if (!active) return;
    try {
      const air = createAudioPlayer(require("../../assets/sfx/breeze.wav"));
      player.current = air;
      air.loop = true;
      air.volume = 0.18;
      air.play();
    } catch (error) {
      console.warn("Breeze unavailable", error);
    }
    return () => {
      if (player.current) stopPlayer(player.current);
      player.current = null;
    };
  }, [active]);
  useEffect(() => {
    const air = player.current;
    if (!active || !air) return;
    const target = inside ? 0.48 : 0.18;
    const start = air.volume;
    if (Math.abs(target - start) < 0.01) return;
    let step = 0;
    const timer = setInterval(
      () => {
        step++;
        air.volume = start + ((target - start) * step) / 6;
        if (step >= 6) clearInterval(timer);
      },
      inside ? 20 : 55,
    );
    return () => clearInterval(timer);
  }, [active, inside]);
}
