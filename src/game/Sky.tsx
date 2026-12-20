import { Kingdom } from "./Kingdom";
import { Peaks } from "./Peaks";
import { Bay } from "./Bay";
import { Forest } from "./Forest";
import { usePreferences } from "../services/preferences";
import React from "react";
import {
  Canvas,
  Circle,
  Group,
  Image,
  ImageShader,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Shader,
  Skia,
  vec,
  type SkImage,
} from "@shopify/react-native-skia";
import {
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import type { Point } from "./level";
import type { Flight } from "./flight";
import { platform, valleyShader } from "./valley";

export const valleySheet = require("../../docs/first-bite-nomi.png");
const valley = Skia.RuntimeEffect.Make(valleyShader);
export type Artwork = { art: SkImage; clock: SharedValue<number> };

// One clock for all ambient movement. Keep it separate from simulation time.
export function useValleyClock(paused: boolean) {
  const clock = useSharedValue(0);
  const moving =
    usePreferences((p) => p.loaded && p.foreground && !p.reduced) && !paused;
  // A new frame callback on every flight update can repeatedly reset the frame delta.
  useFrameCallback(
    React.useCallback(
      ({
        timeSincePreviousFrame,
      }: {
        timeSincePreviousFrame: number | null;
      }) => {
        "worklet";
        if (moving)
          clock.set(
            clock.get() + Math.min(timeSincePreviousFrame ?? 0, 50) / 1000,
          );
      },
      [clock, moving],
    ),
  );
  return clock;
}

function Painting({ art }: { art: SkImage }) {
  return <Image image={art} x={0} y={0} width={1672} height={941} fit="fill" />;
}

function Mote({ index, clock }: { index: number; clock: SharedValue<number> }) {
  const transform = useDerivedValue(() => [
    {
      translateX:
        535 + ((index * 67) % 211) + Math.sin(clock.value * 0.59 + index) * 8,
    },
    { translateY: 324 - ((clock.value * 10 + index * 31) % 119) },
  ]);
  const alpha = useDerivedValue(
    () =>
      0.7 * Math.sin((Math.PI * ((clock.value * 10 + index * 31) % 119)) / 119),
  );
  return (
    <Group transform={transform} opacity={alpha}>
      <Circle cx={0} cy={0} r={(index % 3) * 0.42 + 0.65} color="#fff8c6" />
    </Group>
  );
}
export const Sky = React.memo(function Sky({
  width,
  height,
  s,
  left,
  top,
  mouth,
  worldIndex = 0,
  sceneryOnly,
  art,
  clock,
}: Artwork & {
  mouth: Point;
  worldIndex?: number;
  sceneryOnly?: boolean;
  width: number;
  height: number;
  s: number;
  left: number;
  top: number;
}) {
  // Use the overscan painted outside the stage without distorting scenery.
  const sceneryScale = Math.max(
    (width + 2) / 2400,
    (height + 2) / 1550,
    Math.sqrt((width * height) / (800 * 450)),
  );
  const uniforms = useDerivedValue(() => ({
    size: [width, height],
    seconds: clock.value,
  }));
  return (
    <Canvas
      style={{ position: "absolute", inset: 0, backgroundColor: "#edacd1" }}
    >
      {worldIndex > 0 ? (
        <Group
          transform={[
            { translateX: width / 2 },
            { translateY: height / 2 },
            { scale: sceneryScale },
            { translateX: -400 },
            { translateY: -225 },
          ]}
        >
          {worldIndex === 4 ? (
            <Kingdom clock={clock} />
          ) : worldIndex === 3 ? (
            <Peaks clock={clock} />
          ) : worldIndex === 2 ? (
            <Bay clock={clock} />
          ) : (
            <Forest />
          )}
        </Group>
      ) : (
        valley && (
          <Rect x={-1} y={-1} width={width + 2} height={height + 2}>
            <Shader source={valley} uniforms={uniforms}>
              <ImageShader image={art} tx="clamp" ty="clamp" />
            </Shader>
          </Rect>
        )
      )}
      {!sceneryOnly && (
        <Group
          transform={[{ translateX: left }, { translateY: top }, { scale: s }]}
        >
          <Group
            transform={[
              { translateX: mouth.x + 48 },
              { translateY: mouth.y + 73 },
              { scale: 0.423 },
              { translateX: -1340 },
              { translateY: -605 },
            ]}
          >
            <Path
              path={platform}
              transform={[{ translateY: 11 }]}
              color="#3e1b6640"
            />
            <Group clip={platform}>
              <Painting art={art} />
              <Path path={platform}>
                <LinearGradient
                  start={vec(1340, 560)}
                  end={vec(1340, 780)}
                  colors={[
                    [
                      "#fff1ac40",
                      "#bbff655e",
                      "#a0ffff55",
                      "#ffffffba",
                      "#f5baff55",
                    ][worldIndex],
                    "#ffffff00",
                    [
                      "#78238441",
                      "#194e5b77",
                      "#215caf71",
                      "#5149ac66",
                      "#44269088",
                    ][worldIndex],
                  ]}
                />
              </Path>
            </Group>
          </Group>
          {Array.from({ length: 11 }, (_, i) => (
            <Mote key={i} index={i} clock={clock} />
          ))}
        </Group>
      )}
    </Canvas>
  );
});

const star =
  "M388 352 Q394 352 397 358 L406 372 L426 377 Q439 381 432 393 L421 408 L420 428 Q419 440 407 437 L388 430 L369 437 Q356 440 355 428 L355 408 L343 393 Q336 380 351 376 L370 372 L380 356 Q383 352 388 352Z";
const glint = "M0 -13 Q1 -1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -13Z";
function Shine({
  clock,
  phase,
  x,
  y,
}: { clock: SharedValue<number>; phase: number } & Point) {
  const transform = useDerivedValue(() => [
    { translateX: x },
    { translateY: y },
    {
      scale:
        0.24 +
        0.76 * Math.pow(Math.max(0, Math.sin(clock.value * 2.4 + phase)), 8),
    },
  ]);
  return (
    <Group transform={transform}>
      <Path path={glint} color="#fffef6" />
    </Group>
  );
}
export function Gem({ x, y, art, clock }: Artwork & Point) {
  const glow = useDerivedValue(
    () => 0.74 + 0.23 * Math.sin(clock.value * 3 + x),
  );
  return (
    <Group transform={[{ translateX: x }, { translateY: y }]}>
      <Circle cx={0} cy={0} r={36} opacity={glow}>
        <RadialGradient
          c={vec(0, 0)}
          r={36}
          colors={["#fffed7", "#ffed8c99", "#ffaf2100"]}
        />
      </Circle>
      <Group
        transform={[
          { scale: 0.43 },
          { translateX: -388 },
          { translateY: -395 },
        ]}
      >
        <Path path={star} style="stroke" strokeWidth={5} color="#fffbd8" />
        <Group clip={star}>
          <Painting art={art} />
        </Group>
      </Group>
      <Shine clock={clock} phase={x} x={-6} y={-4} />
    </Group>
  );
}
export function Mint({
  f,
  clock,
  art,
  still = false,
}: Artwork & { f: Flight; still?: boolean }) {
  // Compress perpendicular to the strand at the deepest point of contact.
  const squeeze = still ? 0 : Math.min(0.14, f.dip / 195);
  const axis = squeeze && f.impact ? Math.atan2(f.impact.ny, f.impact.nx) : 0;
  return (
    <Group
      transform={[
        { translateX: f.x },
        { translateY: f.y },
        { rotate: axis },
        { scaleX: 1 - squeeze },
        { scaleY: 1 / (1 - squeeze) },
        { rotate: -axis },
      ]}
    >
      <Circle
        cx={0}
        cy={0}
        r={22}
        color="#88204844"
        transform={[{ translateY: 1.6 }]}
      />
      <Circle cx={0} cy={0} r={21} color="#a81738" />
      <Group
        transform={[
          { rotate: still ? 0 : f.age * 0.021 },
          { scale: 0.334 },
          { translateX: -389 },
          { translateY: -217 },
        ]}
      >
        <Group clip="M389 156 A61 61 0 0 1 389 278 A61 61 0 0 1 389 156Z">
          <Painting art={art} />
        </Group>
      </Group>
      <Circle
        cx={0}
        cy={0}
        r={20.5}
        color="#ffe2bc85"
        style="stroke"
        strokeWidth={1.2}
      />
      <Path
        path="M-15 -8 Q-9 -19 5 -16"
        color="#ffffff94"
        style="stroke"
        strokeWidth={2.8}
        strokeCap="round"
      />
      <Shine clock={clock} phase={0} x={-9} y={-18} />
    </Group>
  );
}
