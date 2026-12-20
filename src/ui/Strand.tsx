import React from "react";
import {
  Circle,
  Group,
  Path,
  LinearGradient,
  vec,
} from "@shopify/react-native-skia";
import type { Point, Rope } from "../game/level";
import { type Flight } from "../game/flight";
import { at, distance, lengthOf } from "../game/rope";

type Props = {
  rope: Rope;
  ready: boolean;
  bad: boolean;
  impact: Flight["impact"];
  age: number;
  dip: number;
};
function shape({ rope, impact, age, dip }: Props) {
  const n = Math.max(24, Math.ceil(lengthOf(rope) / 4));
  const width = 10 - dip * 0.07;
  const samples: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      p = at(rope, t);
    if (impact && i && i < n) {
      const offset = t - impact.t;
      const time = (age - impact.age - impact.duration) / 42;
      const weight = offset < 0 ? t / impact.t : (1 - t) / (1 - impact.t);
      const wave =
        time > 0
          ? 4 *
            Math.sin(42 * (Math.abs(offset) - time)) *
            Math.exp(-100 * (Math.abs(offset) - time) ** 2) *
            (1 - time) *
            Math.sin(Math.PI * t)
          : 0;
      const displacement = dip * weight * (2 - weight) + wave;
      p.x -= impact.nx * displacement;
      p.y -= impact.ny * displacement;
    }
    samples.push(p);
  }
  // Lay seams out by arc length to keep braid spacing even on steep turns.
  let line = "",
    seams = "",
    gleams = "",
    next = 5;
  for (let i = 0; i <= n; i++) {
    const p = samples[i];
    line += (i ? "L" : "M") + p.x + " " + p.y;
    if (!i) continue;
    const a = samples[i - 1],
      len = distance(p, a);
    if (!len) continue;
    const dx = (p.x - a.x) / len,
      dy = (p.y - a.y) / len;
    while (next <= len) {
      const x = a.x + dx * next,
        y = a.y + dy * next;
      const pt = (u: number, v: number) =>
        x + u * dx - v * dy + " " + (y + u * dy + v * dx);
      seams +=
        "M" +
        pt(-3, -width * 0.46) +
        "Q" +
        pt(2, -1) +
        " " +
        pt(3, width * 0.46);
      gleams += "M" + pt(-2, -width * 0.36) + "Q" + pt(1, -2) + " " + pt(2, 0);
      next += 8;
    }
    next -= len;
  }
  return { line, seams, gleams, width };
}
function Ring({ x, y }: Point) {
  return (
    <Group transform={[{ translateX: x }, { translateY: y }]}>
      <Circle
        cx={0}
        cy={1.4}
        r={9}
        style="stroke"
        strokeWidth={6}
        color="#a15449"
      />
      <Circle cx={0} cy={0} r={9} style="stroke" strokeWidth={6}>
        <LinearGradient
          start={vec(-2, -12)}
          end={vec(3, 11)}
          colors={["#fffdf4", "#ffdbac", "#da895f", "#ffcf99"]}
        />
      </Circle>
      <Path
        path="M-9 0 Q-8 -10 1 -9"
        style="stroke"
        strokeCap="round"
        strokeWidth={1.8}
        color="#fffdf4"
      />
    </Group>
  );
}
export const Strand = React.memo(function Strand(props: Props) {
  const { rope, bad, ready } = props;
  const { line, seams, gleams, width } = shape(props);
  const mid = at(rope, 0.5);
  return (
    <Group>
      <Path
        path={line}
        style="stroke"
        strokeCap="round"
        strokeJoin="round"
        strokeWidth={width + 1.4}
        color={bad ? "#8e2855" : "#07566c"}
        transform={[{ translateY: 1 }]}
      />
      <Path
        path={line}
        style="stroke"
        strokeCap="round"
        strokeJoin="round"
        strokeWidth={width}
        color={bad ? "#fc5263" : "#0db8b9"}
      />
      <Path
        path={line}
        style="stroke"
        strokeCap="round"
        strokeJoin="round"
        strokeWidth={width * 0.65}
        color={bad ? "#ff8b83" : "#37e1d2"}
        transform={[{ translateY: -1.2 }]}
      />
      <Path
        path={line}
        style="stroke"
        strokeCap="round"
        strokeJoin="round"
        strokeWidth={1.6}
        color={bad ? "#ffcccc" : "#acfff0"}
        transform={[{ translateY: -width * 0.33 }]}
      />
      <Path
        path={seams || line}
        style="stroke"
        strokeWidth={bad ? 3 : 1.45}
        color={bad ? "#ffefda" : "#057483ba"}
      />
      <Path
        path={gleams || line}
        style="stroke"
        strokeWidth={1.5}
        color="#ffffff88"
      />
      {ready && (
        <Group>
          <Ring {...rope[0]} />
          <Ring {...rope[1]} />
          <Circle cx={mid.x} cy={mid.y} r={6} color="#04677d" />
          <Circle cx={mid.x} cy={mid.y} r={4.5} color="#fff0ce" />
        </Group>
      )}
    </Group>
  );
});
