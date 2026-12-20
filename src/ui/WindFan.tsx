import {
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Path,
  RadialGradient,
  vec,
} from "@shopify/react-native-skia";
import { memo, useEffect, useState } from "react";
import { animateFan, fanMotion, gustRange } from "../game/fanMotion";
import type { Obstacle } from "../game/level";
import { vectors } from "../game/obstacles";

type Fan = Extract<Obstacle, { kind: "fan" }>;
type Flow = { clock: number; speed: number };
function Gust({
  clock,
  speed,
  path,
  phase,
  width,
}: Flow & { path: string; phase: number; width: number }) {
  const { start, end } = gustRange(clock, speed, phase);
  return (
    <Group style="stroke" strokeCap="round">
      <Path path={path} color="#abffff75" strokeWidth={width * 0.7} />
      <Path
        path={path}
        start={start}
        end={end}
        color="#28cde558"
        strokeWidth={width * 2.3}
      />
      <Path
        path={path}
        start={start}
        end={end}
        color="#f4ffffee"
        strokeWidth={width}
      />
    </Group>
  );
}

function Drifter({
  clock,
  speed,
  index,
  r,
  h,
}: Flow & { index: number; r: number; h: number }) {
  const t = (clock * speed * (0.68 + 0.09 * (index % 4)) + index * 0.618) % 1;
  const opacity = 0.93 * Math.sin(Math.PI * t);
  const lane = ((index % 3) - 1) * 0.5;
  const transform = [
    {
      translateX: r * (lane + 0.18 * Math.sin(t * 7 + index * 2 + clock * 1.4)),
    },
    { translateY: -t * h },
    { rotate: Math.sin(t * 6 + index) * 0.65 + t * (index % 2 ? 2 : -2) },
    { scale: Math.min(1.35, r / 28) * (0.68 + 0.32 * Math.sin(t * 3.14)) },
  ];
  return (
    <Group transform={transform} opacity={opacity}>
      {index % 2 ? (
        <Path
          path="M0 -6 Q1 -1 5 0 Q1 1 0 6 Q-1 1 -5 0 Q-1 -1 0 -6"
          color="#fff5ad"
        />
      ) : (
        <Group>
          <Path path="M-3 5 Q-7 -3 4 -6 Q8 3 -3 5" color="#a3fff2" />
          <Path
            path="M-3 5 Q-1 0 3 -4"
            style="stroke"
            strokeWidth={1.5}
            color="#ffffff"
          />
        </Group>
      )}
    </Group>
  );
}

const blade =
  "M-4 -4 C-16 -13 -12 -27 3 -26 Q14 -25 12 -18 C10 -11 2 -12 3 -4 Z";
// Drive a small, independent canvas from the native React tree, even while the
// main puzzle canvas is idle. Only allocate the area around the fan and jet.
export const FanLayer = memo(function FanLayer({
  fan,
  moving,
  left,
  top,
  s,
}: {
  fan: Fan;
  moving: boolean;
  left: number;
  top: number;
  s: number;
}) {
  const [clock, setClock] = useState(0);
  useEffect(() => {
    if (!moving) return;
    return animateFan(
      (dt) => setClock((t) => t + dt),
      (tick) => requestAnimationFrame(() => tick(performance.now())),
      (id) => cancelAnimationFrame(id),
    );
  }, [moving]);
  const d = vectors[fan.direction];
  const pad = fan.radius + 9;
  const x = pad + Math.max(0, -d.x * fan.reach);
  const y = pad + Math.max(0, -d.y * fan.reach);
  return (
    <Canvas
      pointerEvents="none"
      style={{
        position: "absolute",
        left: left + (fan.x - x) * s,
        top: top + (fan.y - y) * s,
        width: (2 * pad + Math.abs(d.x) * fan.reach) * s,
        height: (2 * pad + Math.abs(d.y) * fan.reach) * s,
      }}
    >
      <Group transform={[{ scale: s }]}>
        <WindFan fan={fan} clock={clock} x={x} y={y} />
      </Group>
    </Canvas>
  );
});
function WindFan({
  fan,
  clock,
  x,
  y,
}: {
  fan: Fan;
  clock: number;
  x: number;
  y: number;
}) {
  const { radius: r, reach: h, strength } = fan;
  const n = vectors[fan.direction];
  const { speed, angle } = fanMotion(clock, strength);
  const spin = [{ rotate: angle }];
  const sway = [
    { skewX: 0.022 * Math.sin(clock * 2.36) * Math.min(1, (r * 4) / h) },
    { scaleX: 0.91 + 0.07 * Math.sin(clock * 3.927 + 0.8) },
  ];
  // Draw in local coordinates with the outlet facing up. Keep the wind inside the physics footprint.
  const curl = Math.min(r * 0.24, h * 0.11);
  return (
    <Group transform={[{ translateX: x }, { translateY: y }]}>
      <Group
        transform={[{ rotate: Math.atan2(n.x, -n.y) }, { translateY: -r }]}
      >
        <Group transform={sway}>
          <Path
            path={`M${-r * 0.56} 0 Q${-r} ${-h * 0.36} ${-r * 0.94} ${-h} H${r * 0.94} Q${r} ${-h * 0.36} ${r * 0.56} 0 Z`}
          >
            <LinearGradient
              start={vec(0, 0)}
              end={vec(0, -h)}
              colors={["#47ffff82", "#4adff43a", "#85faff00"]}
            />
          </Path>
          {[-1, 1].map((d, i) => (
            <Gust
              key={d}
              clock={clock}
              speed={speed}
              phase={0.18 + i * 0.53}
              width={r * 0.086}
              path={`M${d * r * 0.38} 0 C${d * r * 0.98} ${-h * 0.32} ${d * r * 0.18} ${-h * 0.54} ${d * r * 0.55} ${-h + 2 * curl} c${d * curl} ${-2 * curl} ${d * 2 * curl} ${curl} 0 0`}
            />
          ))}
          <Gust
            clock={clock}
            speed={speed * 1.13}
            phase={0.47}
            width={r * 0.11}
            path={`M0 0 C${-r * 0.35} ${-h * 0.34} ${r * 0.34} ${-h * 0.61} 0 ${-h}`}
          />
        </Group>
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <Drifter key={index} {...{ clock, speed, index, r, h }} />
        ))}
      </Group>
      <Group transform={[{ scale: r / 40 }]}>
        <Circle cx={0} cy={2} r={40} color="#4d245b" />
        <Circle cx={0} cy={0} r={40}>
          <LinearGradient
            start={vec(-8, -39)}
            end={vec(6, 40)}
            colors={["#fffce4", "#ffdb80", "#e67e43", "#ffbe60"]}
          />
        </Circle>
        <Circle cx={0} cy={0} r={35}>
          <LinearGradient
            start={vec(0, -35)}
            end={vec(0, 35)}
            colors={["#7ffdf5", "#0ba6bd", "#14548d"]}
          />
        </Circle>
        <Circle cx={0} cy={0} r={29}>
          <RadialGradient
            c={vec(0, 12)}
            r={38}
            colors={["#366699", "#201643"]}
          />
        </Circle>
        <Group transform={spin}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Group key={i} transform={[{ rotate: (i * Math.PI * 2) / 5 }]}>
              <Path path={blade}>
                <LinearGradient
                  start={vec(-7, -24)}
                  end={vec(6, -6)}
                  colors={
                    i === 0
                      ? ["#fff7c2", "#ffb659", "#ed627e", "#a63872"]
                      : ["#f2fffb", "#62f6e2", "#16a2bd", "#1c5393"]
                  }
                />
              </Path>
              <Path
                path="M-8 -18 Q-6 -25 4 -24"
                style="stroke"
                strokeCap="round"
                strokeWidth={2}
                color="#ffffffcc"
              />
            </Group>
          ))}
        </Group>
        <Circle cx={0} cy={1} r={10} color="#32194988" />
        <Circle cx={0} cy={0} r={9}>
          <RadialGradient
            c={vec(-3, -4)}
            r={13}
            colors={["#fffde8", "#ffdf65", "#ed7330", "#a54952"]}
          />
        </Circle>
        <Path
          path="M-28 -23 Q-17 -37 0 -36"
          color="#fffce1"
          style="stroke"
          strokeWidth={3}
          strokeCap="round"
        />
      </Group>
    </Group>
  );
}
