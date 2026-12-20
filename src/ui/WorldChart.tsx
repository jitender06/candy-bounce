import {
  Canvas,
  Circle,
  Group,
  Path,
  RadialGradient,
  vec,
} from "@shopify/react-native-skia";
import { memo } from "react";
import { useDerivedValue, type SharedValue } from "react-native-reanimated";
import { initial } from "../game/flight";
import { firstBite, type Point } from "../game/level";

import { Nomi } from "./Nomi";
import { WorldLandmark } from "./WorldLandmarks";
import type { Page } from "./Atlas";

const idle = initial(firstBite);
const Compass = memo(function Compass() {
  return (
    <Group transform={[{ rotate: 0.22 }]}>
      <Circle cx={0} cy={0} r={28} color="#17588855" />
      {[23, 28].map((r) => (
        <Circle
          key={r}
          cx={0}
          cy={0}
          r={r}
          style="stroke"
          color="#fff4b7cc"
          strokeWidth={1.3}
        />
      ))}
      {Array.from({ length: 8 }, (_, j) => (
        <Group
          key={j}
          transform={[
            { rotate: (j * Math.PI) / 4 },
            { scale: j % 2 ? 0.53 : 1 },
          ]}
        >
          <Path path="M-6 0 L0 -36 L6 0Z" color="#fff3b7" />
          <Path path="M0 0 V-36 L6 0Z" color={j ? "#df9651" : "#e44570"} />
        </Group>
      ))}
      <Circle cx={0} cy={0} r={5} color="#883860" />
      <Circle cx={0} cy={-1} r={3} color="#ffda6e" />
    </Group>
  );
});
function Balloon({ clock }: { clock: SharedValue<number> }) {
  const drift = useDerivedValue(() => [
    { translateY: 2.4 * Math.sin(clock.value * 2) },
    { rotate: 0.08 * Math.sin(clock.value * 1.8) },
  ]);
  return (
    <Group transform={drift}>
      <Path
        path="M-9 -2 L-6 11 H6 L9 -2"
        style="stroke"
        strokeWidth={2}
        color="#71325b"
      />
      <Path path="M-9 7H9L6 18H-6Z" color="#b75533" />
      <Path path="M-9 8H9" color="#ffcd5b" strokeWidth={4} style="stroke" />
      <Path path="M-8 0 C-14 -8 -30 -19 -25 -39 C-18 -66 18 -66 25 -39 C30 -19 14 -8 8 0Z">
        <RadialGradient
          c={vec(-10, -42)}
          r={52}
          colors={["#ffc4b4", "#ff6186", "#b12165", "#622576"]}
        />
      </Path>
      <Path
        path="M-3 -1 C-22 -28 -15 -53 -3 -57 Q-11 -30 -1 -1 M3 -1 C22 -28 15 -53 3 -57 Q11 -30 1 -1"
        color="#ffe7ac"
      />
      <Path path="M-8 0H8" style="stroke" strokeWidth={4} color="#ffcb57" />
    </Group>
  );
}

export function WorldChart({
  page,
  points,
  current,
}: {
  page: Page;
  points: Point[];
  current: number;
}) {
  const { width, height, s, left, top, distribute, clock, focused } = page;
  const art = page.art;
  if (!art) return null;
  const compass = distribute({ x: 82, y: 121 }),
    balloon = distribute({ x: 715, y: 127 });
  return (
    <Canvas
      pointerEvents="none"
      style={{
        position: "absolute",
        width,
        height,
      }}
    >
      <Group
        transform={[{ translateX: left }, { translateY: top }, { scale: s }]}
      >
        <Group
          transform={[{ translateX: compass.x }, { translateY: compass.y }]}
        >
          <Compass />
        </Group>
        <Group
          transform={[{ translateX: balloon.x }, { translateY: balloon.y }]}
        >
          <Balloon clock={clock} />
        </Group>

        {points.slice(1).map((p, i) => {
          const a = points[i],
            dx = p.x - a.x,
            up = p.y < a.y;
          const count = Math.ceil(Math.hypot(dx, p.y - a.y) / 13);
          return (
            <Group key={i}>
              {Array.from({ length: count - 1 }, (_, j) => {
                const t = (j + 1) / count,
                  u = 1 - t;
                const x =
                  a.x +
                  dx *
                    (t * t * t +
                      3 *
                        t *
                        u *
                        (u * (up ? 0.69 : 0.64) + t * (up ? 0.36 : 0.31)));
                const y = a.y + (p.y - a.y) * t * t * (3 - 2 * t) - 30 * t * u;
                return (
                  <Group
                    key={j}
                    transform={[{ translateX: x }, { translateY: y }]}
                  >
                    <Circle cx={0} cy={1} r={4.8} color="#76336488" />
                    <Circle
                      cx={0}
                      cy={0}
                      r={3.5}
                      color={current > i ? "#ffcc3f" : "#fff9d7"}
                    />
                    <Circle cx={-1} cy={-1} r={1.55} color="#ffffff" />
                  </Group>
                );
              })}
            </Group>
          );
        })}
        {points.map(({ x, y }, i) => (
          <Group key={i} transform={[{ translateX: x }, { translateY: y }]}>
            <WorldLandmark
              art={art}
              index={i}
              current={current === i}
              locked={i > current}
            />
            {current === i && (
              <Group
                transform={[
                  { translateX: -47 },
                  { translateY: 23 },
                  { scale: 0.52 },
                  { translateX: -48 },
                  { translateY: -73 },
                ]}
              >
                <Nomi f={idle} mouth={{ x: 0, y: 0 }} paused={!focused} />
              </Group>
            )}
          </Group>
        ))}
      </Group>
    </Canvas>
  );
}
