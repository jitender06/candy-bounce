import { useEffect } from "react";
import { StyleSheet } from "react-native";
import {
  Canvas,
  Circle,
  Group,
  Path,
  LinearGradient,
  vec,
} from "@shopify/react-native-skia";
import {
  cancelAnimation,
  Easing,
  useSharedValue,
  useDerivedValue,
  withTiming,
  withRepeat,
} from "react-native-reanimated";
import { demoRope, lesson } from "../game/feedback";
import type { Point, Rope } from "../game/level";
import { at, distance } from "../game/rope";
import { useStill } from "./useStill";

// The fingertip is the local origin, so its contact point follows the stroke.
const glove =
  "M-6 25 L-6 6 C-6 -3 6 -3 6 6 L6 19 Q12 15 16 21 Q23 18 26 25 Q35 23 35 34 Q36 46 29 54 L29 60 L5 60 Q4 54 -7 46 L-18 34 Q-23 26 -15 25 Q-12 24 -6 30 Z";
export function GestureGuide({
  step,
  rope,
  play,
  left,
  top,
  s,
}: {
  step: ReturnType<typeof lesson> | "hint";
  rope?: Rope;
  play: Point;
  left: number;
  top: number;
  s: number;
}) {
  const still = useStill();
  const time = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    time.set(
      withRepeat(
        withTiming(1, {
          duration: step === "play" || step === "hint" ? 1550 : 3100,
          easing: Easing.linear,
        }),
        -1,
        false,
      ),
    );
    return () => cancelAnimation(time);
  }, [still, step, time]);
  const tap = step === "play" || step === "hint";
  const edit = step === "adjust" && rope;
  const i =
    edit && distance(edit[0], demoRope[0]) > distance(edit[1], demoRope[1])
      ? 0
      : 1;
  const a = tap ? play : edit ? edit[i] : demoRope[0];
  const b = tap ? play : edit ? demoRope[i] : demoRope[1];
  const mid = at(demoRope, 0.5);
  const cx = edit || tap ? (a.x + b.x) / 2 : 2 * mid.x - (a.x + b.x) / 2;
  const cy = edit || tap ? (a.y + b.y) / 2 : 2 * mid.y - (a.y + b.y) / 2;
  const line = `M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y}`;
  const progress = useDerivedValue(() => {
    if (still) return 1;
    const t = Math.min(1, Math.max(0, (time.value - 0.18) / 0.52));
    return t * t * (3 - 2 * t);
  });
  const opacity = useDerivedValue(() =>
    still ? 0.82 : Math.min(1, time.value * 9, (1 - time.value) * 7),
  );
  const hand = useDerivedValue(() => {
    const t = progress.value,
      u = 1 - t;
    const x = u * u * a.x + 2 * u * t * cx + t * t * b.x;
    const y = u * u * a.y + 2 * u * t * cy + t * t * b.y;
    const lift =
      tap && !still ? 12 * (1 + Math.cos(time.value * 2 * Math.PI)) : 0;
    return [
      { translateX: x },
      { translateY: y + (step === "hint" ? -lift : lift) },
      { rotate: step === "play" || a.y > 370 ? 2.75 : -0.35 },
    ];
  });
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Group
        transform={[{ translateX: left }, { translateY: top }, { scale: s }]}
        opacity={opacity}
      >
        {!tap && (
          <>
            <Group style="stroke" strokeCap="round">
              <Path
                path={line}
                color="#54245f88"
                strokeWidth={15}
                end={progress}
              />
              <Path
                path={line}
                color="#fffbdc"
                strokeWidth={11}
                end={progress}
              />
              <Path
                path={line}
                color="#18cfcc"
                strokeWidth={6}
                end={progress}
              />
            </Group>
            <Circle cx={a.x} cy={a.y} r={10} color="#fff5cb" />
            <Circle cx={a.x} cy={a.y} r={6} color="#0baebd" />
          </>
        )}
        <Group transform={hand}>
          <Circle cx={0} cy={0} r={16} color="#fff7c988" />
          <Circle
            cx={0}
            cy={0}
            r={16}
            color="#fffbd0"
            style="stroke"
            strokeWidth={3}
          />
          <Path
            path={glove}
            style="stroke"
            strokeJoin="round"
            strokeWidth={7}
            color="#632454"
          />
          <Path path={glove}>
            <LinearGradient
              start={vec(0, 16)}
              end={vec(8, 58)}
              colors={["#fffef9", "#ffe4c3", "#f5a294"]}
            />
          </Path>
          <Path
            path="M6 19 V29 M16 21 V30 M26 25 V33"
            color="#dd927d"
            style="stroke"
            strokeCap="round"
            strokeWidth={2}
          />
          <Path
            path="M6 58 H29"
            style="stroke"
            strokeWidth={10}
            strokeCap="round"
            color="#9c3cab"
          />
        </Group>
      </Group>
    </Canvas>
  );
}
