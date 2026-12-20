import {
  Circle,
  Group,
  Path,
  RadialGradient,
  vec,
} from "@shopify/react-native-skia";
import type { Flight } from "../game/flight";
import type { Level, Point, Obstacle } from "../game/level";

const palettes = ["#ffafdb", "#a0f376", "#80faff", "#d2faff", "#e1acff"];
const tints: Record<Obstacle["kind"], string> = {
  spring: "#ff6baf",
  honey: "#ffc536",
  fan: "#92fbff",
  rock: "#dbadff",
  shell: "#ffad91",
  bubble: "#aafaff",
  ice: "#6ce6ff",
  flake: "#efffff",
  moon: "#ffcc55",
  entry: "#ff7ed6",
  exit: "#87ffff",
};
const rays = Array.from({ length: 7 }, (_, i) => ({
  x: Math.cos((i * 2 * Math.PI) / 7),
  y: Math.sin((i * 2 * Math.PI) / 7),
  reach: i % 2 ? 39 : 53,
}));
function Burst({
  point,
  ticks,
  tint,
  radius = 12,
}: {
  point: Point;
  ticks: number;
  tint: string;
  radius?: number;
}) {
  const t = ticks / 42;
  if (t >= 1 || t < 0) return null;
  const ease = 1 - (1 - t) ** 3;
  return (
    <Group
      transform={[{ translateX: point.x }, { translateY: point.y }]}
      opacity={1 - t * t}
    >
      <Circle
        cx={0}
        cy={0}
        r={radius + ease * 26}
        style="stroke"
        strokeWidth={3 * (1 - t)}
        color={tint}
        opacity={(1 - t) * 0.82}
      />
      {rays.map(({ x, y, reach }, i) => (
        <Path
          key={i}
          path="M0 -9 Q1 -1 6 0 Q1 1 0 9 Q-1 1 -6 0 Q-1 -1 0 -9"
          color={i % 2 ? tint : "#ffffec"}
          transform={[
            { translateX: x * (radius + reach * ease) },
            { translateY: y * (radius + reach * ease) - 13 * t + 29 * t * t },
            { rotate: t * 2 + i },
            { scale: (1 - t) * (i % 2 ? 1.25 : 0.9) },
          ]}
        />
      ))}
    </Group>
  );
}

export function FlightEffects({
  f,
  level,
  world,
}: {
  f: Flight;
  level: Level;
  world: number;
}) {
  const hit = f.contact && level.obstacles?.[f.contact.index];
  const exit =
    hit?.kind === "entry"
      ? level.obstacles?.find((o) => o.kind === "exit")
      : null;
  const tint = palettes[world] ?? palettes[0];
  return (
    <>
      {!f.reverseTicks &&
        !f.floatTicks &&
        f.trail.slice(-6).map((p, i, list) => {
          const a = (i + 1) / list.length;
          return (
            <Circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={2 + 9 * a}
              opacity={a * 0.56}
              color={tint}
            />
          );
        })}
      {f.pickups.map((age, i) =>
        age > 0 && f.age - age < 42 ? (
          <Burst
            key={i}
            ticks={f.age - age}
            point={level.stars[i]}
            tint="#ffca27"
          />
        ) : null,
      )}
      {hit && f.contact && (
        <Burst
          point={hit}
          radius={hit.radius}
          ticks={f.age - f.contact.age}
          tint={tints[hit.kind]}
        />
      )}
      {exit && f.contact && (
        <Burst
          point={exit}
          radius={exit.radius}
          ticks={f.age - f.contact.age}
          tint={tints.exit}
        />
      )}
      {f.impact && f.age - f.impact.age < 24 && (
        <Circle
          cx={f.impact.x - f.impact.nx * 23}
          cy={f.impact.y - f.impact.ny * 23}
          r={45}
          opacity={1 - (f.age - f.impact.age) / 24}
        >
          <RadialGradient
            c={vec(
              f.impact.x - f.impact.nx * 23,
              f.impact.y - f.impact.ny * 23,
            )}
            r={45}
            colors={["#fffdeb", tint + "99", tint + "00"]}
          />
        </Circle>
      )}
    </>
  );
}
