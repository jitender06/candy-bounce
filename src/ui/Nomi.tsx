import { usePreferences } from "../services/preferences";
import { useReducedMotion } from "react-native-reanimated";
import { useEffect, useState } from "react";
import {
  Circle,
  Group,
  Image,
  LinearGradient,
  Oval,
  Path,
  RadialGradient,
  useImage,
  vec,
  type SkImage,
} from "@shopify/react-native-skia";
import { pose, reaction, type Reaction } from "../game/nomi";
import type { Flight } from "../game/flight";
import type { Point } from "../game/level";
import { idle, happy, catching } from "./nomiParts";

export const nomiSheet = require("../../docs/mascots/nomi.png");
type Props = { f: Flight; mouth: Point; finger?: Point; paused: boolean };
export function Nomi({ f, mouth, finger, paused }: Props) {
  const sheet = useImage(nomiSheet);
  const state = reaction(f, mouth, finger);
  if (!sheet) return null;
  return (
    <Actor
      key={state}
      {...{ state, mouth, paused, sheet }}
      target={finger ?? f}
    />
  );
}

// The face is painted in sheet coordinates. Clip each iris to its eyelids.
function Eyes({ p }: { p: ReturnType<typeof pose> }) {
  return (
    <Group>
      {[
        {
          x: 288,
          y: 165,
          r: 34,
          shape: "M246 186 C281 90 365 110 310 196 Q280 183 246 186Z",
          lid: "M247 182 Q284 132 318 189",
        },
        {
          x: 452,
          y: 225,
          r: 59,
          shape: "M388 261 C388 140 563 139 504 280 Q449 247 388 261Z",
          lid: "M390 248 Q450 191 511 266",
        },
      ].map(({ x, y, r, shape, lid }) => {
        const cx = x + p.gazeX * r * 0.48,
          cy = y + p.gazeY * r * 0.46;
        return (
          <Group key={x}>
            <Path path={shape}>
              <LinearGradient
                start={vec(x, y - r)}
                end={vec(x, y + r)}
                colors={
                  p.blink
                    ? ["#ac538e", "#ee94c5"]
                    : ["#bc7776", "#fff1d5", "#fff3e7"]
                }
              />
            </Path>
            {p.blink ? (
              <Path
                path={lid}
                color="#491533"
                style="stroke"
                strokeWidth={10}
                strokeCap="round"
              />
            ) : (
              <Group clip={shape}>
                <Circle cx={cx} cy={cy} r={r * 0.89}>
                  <RadialGradient
                    c={vec(cx, cy - r * 0.32)}
                    r={r * 1.25}
                    colors={["#250b21", "#57133f", "#bb498f", "#ffb873"]}
                  />
                </Circle>
                <Circle
                  cx={cx}
                  cy={cy - r * 0.12}
                  r={r * 0.57}
                  color="#300b26"
                />
                <Circle
                  cx={cx + r * 0.28}
                  cy={cy - r * 0.35}
                  r={r * 0.2}
                  color="#fff5d8"
                />
                <Circle
                  cx={cx + r * 0.46}
                  cy={cy}
                  r={r * 0.085}
                  color="#ffd4ca"
                />
              </Group>
            )}
          </Group>
        );
      })}
      {p.sleep && (
        <Group>
          <Path path="M226 280 Q340 342 412 303 Q260 496 226 280">
            <LinearGradient
              start={vec(305, 290)}
              end={vec(310, 392)}
              colors={["#af4569", "#e98097", "#ef9e9c"]}
            />
          </Path>
          <Path
            path="M234 294 Q314 354 403 311"
            color="#803452"
            style="stroke"
            strokeWidth={8}
            strokeCap="round"
          />
        </Group>
      )}
    </Group>
  );
}

function Actor({
  state,
  mouth,
  paused,
  sheet,
  target,
}: {
  state: Reaction;
  mouth: Point;
  paused: boolean;
  sheet: SkImage;
  target: Point;
}) {
  const quiet = usePreferences((p) => p.reduced);
  const still = useReducedMotion() || quiet;
  const [t, time] = useState(0);
  useEffect(() => {
    if (paused || still) return;
    let last = performance.now(),
      id = 0;
    function step() {
      const now = performance.now(),
        elapsed = now - last;
      if (elapsed >= 31) {
        last = now;
        time((prev) => prev + Math.min(0.08, elapsed / 1000));
      }
      id = requestAnimationFrame(step);
    }
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [paused, still]);
  const p = pose(state, t, target, mouth);
  const art = (
    <Image image={sheet} x={0} y={0} width={1536} height={1024} fit="fill" />
  );
  function part(path: string, x = 0, y = 0, angle = 0) {
    return (
      <Group origin={vec(x, y)} transform={[{ rotate: angle }]}>
        <Group clip={path}>{art}</Group>
      </Group>
    );
  }
  const feet = mouth.y + 73;
  const cx = mouth.x + 48;
  const size = p.open ? 73 / 250 : p.full ? 0.272 : 0.16;
  const anchor = p.open
    ? vec(1050, 418)
    : p.full
      ? vec(1170, 945)
      : vec(382, 840);
  return (
    <Group>
      <Oval
        x={cx - 53}
        y={feet - 6}
        width={106}
        height={13}
        color="#43144755"
        opacity={1 - p.hop * 0.68}
      />
      <Group
        transform={[
          { translateX: p.open ? mouth.x : cx },
          { translateY: feet - p.lift },
          { scaleX: size * (1 + p.hunger * 0.035 * Math.sin(t * 30)) },
          { scaleY: size * p.stretch },
          { translateX: -anchor.x },
          { translateY: -anchor.y },
        ]}
      >
        {p.open ? (
          <Group>
            {part(catching.tail, 1300, 354, p.tail)}
            {part(catching.wing, 1250, 255, p.wing)}
            {part(catching.body)}
          </Group>
        ) : p.full ? (
          <Group>
            {part(happy.tail, 1290, 884, p.tail)}
            {part(happy.left, 1072, 716, -p.wing)}
            {part(happy.right, 1250, 747, p.wing)}
            {part(happy.body)}
            <Group
              origin={vec(1160, 660)}
              transform={[
                { scaleX: 1 + p.chew * 0.085 },
                { scaleY: 1 - p.chew * 0.04 },
                { rotate: p.chew * 0.08 },
              ]}
            >
              {part(happy.head)}
            </Group>
          </Group>
        ) : (
          <Group>
            {part(idle.tail, 670, 725, p.tail)}
            {part(idle.left, 231, 496, -p.wing)}
            {part(idle.right, 529, 526, p.wing)}
            {part(idle.body)}
            <Group origin={vec(383, 414)} transform={[{ rotate: p.tilt }]}>
              {part(idle.head)}
              <Eyes p={p} />
            </Group>
          </Group>
        )}
      </Group>
      {p.sleep &&
        [0, 1, 2].map((i) => {
          const a = (t * 0.45 + i / 3) % 1;
          return (
            <Circle
              key={i}
              cx={cx - 55 - 12 * a}
              cy={feet - 73 - 43 * a}
              r={2 + 6 * a}
              color="#fff4ff"
              opacity={Math.sin(Math.PI * a)}
              style="stroke"
              strokeWidth={1.3}
            />
          );
        })}
      {p.sparks > 0 &&
        [-1, 0, 1].map((i) => (
          <Group
            key={i}
            transform={[
              { translateX: cx + i * 64 * p.sparks },
              { translateY: feet - 116 - p.sparks * (i ? 33 : 63) },
              { scale: p.sparks },
            ]}
          >
            <Path
              path="M0 -13 Q2 -2 10 0 Q2 2 0 13 Q-2 2 -10 0 Q-2 -2 0 -13"
              color="#ffbf16"
            />
            <Circle cx={0} cy={0} r={3} color="#fffbd7" />
          </Group>
        ))}
    </Group>
  );
}
