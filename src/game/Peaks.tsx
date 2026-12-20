import { memo } from "react";
import {
  Circle,
  Group,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  vec,
} from "@shopify/react-native-skia";
import { useDerivedValue, type SharedValue } from "react-native-reanimated";

function Mountain({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scale: s }]}>
      <Path path="M-185 210 L-99 123 L-70 87 L-54 83 L-9 6 Q0 -10 11 7 L42 59 L53 64 L115 145 L194 210Z">
        <LinearGradient
          start={vec(-84, 86)}
          end={vec(48, 190)}
          colors={["#ffe4ed", "#c7a9ee", "#928edb", "#6d79bf"]}
        />
      </Path>
      <Path
        path="M3 2 L42 59 L53 64 L115 145 L194 210 L60 210 L20 132 L34 137 L2 60 L12 71Z"
        color="#746fc0"
      />
      <Path
        path="M-70 87 L-25 52 L-89 154 L-58 129 L-131 210 L-177 210Z"
        color="#ffe7ff96"
      />
      <Path path="M-86 109 L-70 87 L-54 83 L-9 6 Q0 -10 11 7 L42 59 L53 64 L88 112 Q55 95 49 84 L43 94 L21 68 L16 88 L-4 50 L-35 96 L-36 75Z">
        <LinearGradient
          start={vec(-46, 10)}
          end={vec(43, 84)}
          colors={["#fffbd8", "#fff3fa", "#a8dafa", "#dff7ff"]}
        />
      </Path>
      <Path path="M0 6 L-36 75 L-86 109 L-70 87 L-54 83Z" color="#fff7de" />
      <Path
        path="M49 84 L29 65 L72 142 L24 100 L16 88 L21 68 L43 94Z"
        color="#d2ccff"
      />
    </Group>
  );
}

function Fir({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scale: s }]}>
      <Rect x={-6} y={-28} width={12} height={34} color="#684784" />
      {[0, 1, 2].map((i) => (
        <Group
          key={i}
          transform={[{ translateY: -16 - i * 33 }, { scale: 1 - i * 0.18 }]}
        >
          <Path path="M0 -80 Q-13 -43 -43 -8 Q-53 11 0 12 Q53 11 43 -8 Q13 -43 0 -80">
            <LinearGradient
              start={vec(-39, -39)}
              end={vec(29, -3)}
              colors={["#67d2cd", "#2879a4", "#403681"]}
            />
          </Path>
          <Path path="M-8 -77 Q0 -93 8 -77 Q21 -40 44 -16 C55 -1 28 2 21 -9 Q17 7 2 -6 Q-12 7 -23 -7 Q-59 5 -42 -18 Q-20 -44 -8 -77">
            <LinearGradient
              start={vec(-13, -55)}
              end={vec(11, -5)}
              colors={["#fffde3", "#e9fbff", "#9cd6f9"]}
            />
          </Path>
        </Group>
      ))}
    </Group>
  );
}

function Snow({ clock, layer }: { clock: SharedValue<number>; layer: number }) {
  const transform = useDerivedValue(() => [
    { translateX: 16 * Math.sin(clock.value * 0.4 + layer) },
    { translateY: (clock.value * (layer ? 27 : 14)) % 250 },
  ]);
  return (
    <Group transform={transform}>
      {Array.from({ length: 4 }, (_, row) => (
        <Group key={row} transform={[{ translateY: row * 250 - 300 }]}>
          {Array.from({ length: 24 }, (_, i) => (
            <Circle
              key={i}
              cx={((i * 239 + layer * 69) % 1249) - 215}
              cy={(i * 163 + layer * 41) % 250}
              r={layer ? 1.9 : 1.2}
              color={layer ? "#ffffffbe" : "#c9ffff8a"}
            />
          ))}
        </Group>
      ))}
    </Group>
  );
}

export const Peaks = memo(function Peaks({
  clock,
}: {
  clock: SharedValue<number>;
}) {
  return (
    <>
      <Rect x={-800} y={-700} width={2400} height={1800}>
        <LinearGradient
          start={vec(0, -5)}
          end={vec(0, 390)}
          colors={["#403585", "#6474c8", "#90cce7", "#ffd4e3", "#fff1d3"]}
        />
      </Rect>
      <Path path="M-650 -40 Q-50 180 215 20 T630 23 Q778 157 1440 -100 L1440 120 Q840 300 604 84 Q467 -28 240 114 Q-75 282 -650 155Z">
        <LinearGradient
          start={vec(0, -18)}
          end={vec(20, 153)}
          colors={["#8effff00", "#59ffdd69", "#affffdbb", "#bcfff700"]}
        />
      </Path>
      <Circle cx={536} cy={121} r={124}>
        <RadialGradient
          c={vec(536, 121)}
          r={124}
          colors={["#fffbead9", "#fcf2ff00"]}
        />
      </Circle>
      <Circle cx={536} cy={121} r={35} color="#fffce4" />
      <Group opacity={0.65}>
        {Array.from({ length: 11 }, (_, i) => (
          <Mountain
            key={i}
            x={i * 151 - 345}
            y={162 + Math.sin(i * 5) * 51}
            s={1.23}
          />
        ))}
      </Group>
      <Mountain x={37} y={84} s={1.67} />
      <Mountain x={749} y={75} s={1.75} />
      <Path path="M-700 285 Q-56 264 239 330 Q430 361 676 292 Q863 241 1550 283 V1000 H-700Z">
        <LinearGradient
          start={vec(0, 307)}
          end={vec(0, 451)}
          colors={["#f5edff", "#b2d4f3", "#8493d7"]}
        />
      </Path>
      {[false, true].map((right) => (
        <Group
          key={String(right)}
          transform={[
            { translateX: right ? 800 : 0 },
            { scaleX: right ? -1 : 1 },
          ]}
        >
          {[
            [-112, 367, 1.85],
            [-24, 402, 1.56],
            [43, 391, 0.89],
            [83, 398, 0.52],
          ].map(([x, y, s]) => (
            <Fir key={x} x={x} y={y} s={s} />
          ))}
        </Group>
      ))}
      <Path path="M-700 346 Q-23 321 251 413 Q470 482 674 386 Q864 319 1500 357 V1100 H-700Z">
        <LinearGradient
          start={vec(0, 366)}
          end={vec(0, 475)}
          colors={["#fff9f5", "#c8edff", "#9996e1"]}
        />
      </Path>
      <Snow layer={0} clock={clock} />
      <Snow layer={1} clock={clock} />
    </>
  );
});
