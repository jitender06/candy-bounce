import { FanLayer } from "./WindFan";
import { usePreferences } from "../services/preferences";
import { memo } from "react";
import { FlightEffects } from "./FlightEffects";
import { useStill } from "./useStill";
import { ObstacleArt } from "./Obstacle";
import { Nomi } from "./Nomi";
import { Canvas, Group, Circle } from "@shopify/react-native-skia";
import { Gem, Mint, type Artwork } from "../game/Sky";
import { Strand } from "./Strand";
import { type Flight } from "../game/flight";
import type { Point, Rope, Level } from "../game/level";
const StaticObstacle = memo(ObstacleArt);
const StaticGem = memo(Gem);
export function Scene({
  world = 0,
  f,
  ropes,
  draftIndex,
  bad,
  s,
  left,
  top,
  level,
  paused,
  finger,
  art,
  clock,
}: Artwork & {
  world?: number;
  f: Flight;
  ropes: Rope[];
  draftIndex: number;
  bad: boolean;
  s: number;
  left: number;
  top: number;
  level: Level;
  paused: boolean;
  finger?: Point;
}) {
  const still = useStill();
  const moving =
    usePreferences((p) => p.loaded && p.foreground && !p.reduced) && !paused;
  const special = f.floatTicks > 0 || f.reverseTicks > 0;
  const ready = f.status === "ready",
    won = f.status === "won",
    stars = level.stars;
  return (
    <>
      {level.obstacles?.map((fan, i) =>
        fan.kind === "fan" ? (
          <FanLayer key={i} {...{ fan, left, top, s, moving }} />
        ) : null,
      )}
      <Canvas style={{ flex: 1 }} pointerEvents="none">
        <Group
          transform={[{ translateX: left }, { translateY: top }, { scale: s }]}
        >
          {level.obstacles?.map((o, i) =>
            o.kind === "fan" || f.popped & (1 << i) ? null : (
              <StaticObstacle key={i} item={o} />
            ),
          )}
          <Nomi paused={paused} finger={finger} f={f} mouth={level.mouth} />
          {stars.map((p, i) =>
            f.mask & (1 << i) ? null : (
              <StaticGem art={art} clock={clock} key={i} {...p} />
            ),
          )}
          {ready &&
            f.trail.map((p, i) => (
              <Circle key={i} cx={p.x} cy={p.y} r={3} color="#ffffffaa" />
            ))}
          {ropes.map((r, i) => (
            <Strand
              key={i}
              rope={r}
              ready={ready}
              bad={bad && i === draftIndex}
              impact={f.impact?.index === i ? f.impact : null}
              age={f.impact?.index === i ? f.age : 0}
              dip={f.impact?.index === i ? f.dip : 0}
            />
          ))}
          {!still && f.status === "fly" && (
            <FlightEffects f={f} level={level} world={world} />
          )}
          {!won && special && (
            <Group
              opacity={
                still ? 1 : Math.min(1, (f.floatTicks || f.reverseTicks) / 14)
              }
            >
              <Circle
                cx={f.x}
                cy={f.y}
                r={30}
                color={f.floatTicks ? "#9affff77" : "#ffe06360"}
              />
              <Circle
                cx={f.x}
                cy={f.y}
                r={29}
                color={f.floatTicks ? "#e4ffff" : "#ffef86"}
                style="stroke"
                strokeWidth={2}
              />
              {!still &&
                f.trail.map((p, i) => (
                  <Circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r={1 + i * 0.32}
                    color={f.floatTicks ? "#ceffff" : "#fff3a9"}
                  />
                ))}
            </Group>
          )}
          {!won && <Mint still={still} art={art} clock={clock} f={f} />}
        </Group>
      </Canvas>
    </>
  );
}
