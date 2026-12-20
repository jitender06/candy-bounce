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

function Coral({ x, y, s }: { x: number; y: number; s: number }) {
  const stem =
    "M0 12 Q-5 -27 1 -85 M-2 -24 Q-33 -33 -31 -62 M-1 -47 Q22 -47 24 -71 M-23 -38 L-17 -53";
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scale: s }]}>
      <Path
        path={stem}
        color="#a43878"
        style="stroke"
        strokeWidth={17}
        strokeCap="round"
      />
      <Path path={stem} style="stroke" strokeWidth={14} strokeCap="round">
        <LinearGradient
          start={vec(0, -84)}
          end={vec(0, 4)}
          colors={["#ffc68c", "#ff6780", "#c73883"]}
        />
      </Path>
      <Path
        path={stem}
        transform={[{ translateX: -4 }]}
        color="#fff2c873"
        style="stroke"
        strokeWidth={3}
        strokeCap="round"
      />
    </Group>
  );
}

function Tide({ clock, row }: { clock: SharedValue<number>; row: number }) {
  const transform = useDerivedValue(() => [
    { translateX: Math.sin(clock.value * 0.56 + row) * 14 },
    { translateY: Math.sin(clock.value * 0.87 + row) * 3 + row * 32 },
  ]);
  return (
    <Group transform={transform}>
      {Array.from({ length: 18 }, (_, i) => (
        <Path
          key={i}
          transform={[
            { translateX: i * 83 - 280 },
            { translateY: 309 + Math.sin(i * 16 + row) * 12 },
            { scale: 0.6 + (i % 4) * 0.2 },
          ]}
          path="M-26 0 Q-11 5 0 0 Q11 -3 26 0 Q11 0 1 3 Q-11 8 -26 0"
          color="#fffde890"
        />
      ))}
    </Group>
  );
}

export const Bay = memo(function Bay({
  clock,
}: {
  clock: SharedValue<number>;
}) {
  return (
    <>
      <Rect x={-800} y={-600} width={2400} height={1650}>
        <LinearGradient
          start={vec(0, -10)}
          end={vec(0, 300)}
          colors={["#4d90d9", "#7cdaef", "#ffdfdc", "#fff4c8"]}
        />
      </Rect>
      <Circle cx={537} cy={195} r={181}>
        <RadialGradient
          c={vec(537, 195)}
          r={181}
          colors={["#fffeda", "#fff3a488", "#fff1c000"]}
        />
      </Circle>
      <Circle cx={537} cy={195} r={51} color="#fffedeac" />
      {[-180, 70, 341, 720, 970].map((x, i) => (
        <Group
          key={x}
          transform={[
            { translateX: x },
            { translateY: 67 + Math.sin(i * 12) * 40 },
            { scale: 0.65 + (i % 2) * 0.4 },
          ]}
          opacity={0.64}
        >
          <Path path="M-118 4 Q-110 -11 -72 -8 Q-57 -40 -29 -24 C-4 -99 63 -50 58 -20 Q91 -34 105 2 Q0 23 -118 4">
            <LinearGradient
              start={vec(0, -37)}
              end={vec(0, 13)}
              colors={["#fffde0", "#fff4f7", "#efb9dc"]}
            />
          </Path>
        </Group>
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <Group
          key={i}
          transform={[
            { translateX: i * 117 - 330 },
            { translateY: 302 },
            { scale: 0.7 + 0.38 * Math.cos(i * 2.6) },
          ]}
        >
          <Path path="M-115 4 Q-97 -44 -61 -35 C-40 -138 6 -105 23 -60 Q57 -83 85 -13 L124 7Z">
            <LinearGradient
              start={vec(-45, -83)}
              end={vec(21, -2)}
              colors={["#ffd7c7", "#e591c5", "#998ad4", "#719cd2"]}
            />
          </Path>
          <Path
            path="M-61 -35 Q-40 -119 -3 -92 Q-31 -88 -40 -44Z"
            color="#ffefc692"
          />
        </Group>
      ))}
      <Rect x={-800} y={294} width={2400} height={850}>
        <LinearGradient
          start={vec(0, 294)}
          end={vec(0, 457)}
          colors={["#fffbc9", "#75e5d9", "#2fc4d4", "#267bc0", "#4246a4"]}
          positions={[0, 0.04, 0.37, 0.78, 1]}
        />
      </Rect>
      {[0, 1, 2, 3].map((row) => (
        <Tide row={row} key={row} clock={clock} />
      ))}
      {[false, true].map((right) => (
        <Group
          key={String(right)}
          transform={[
            { translateX: right ? 800 : 0 },
            { scaleX: right ? -1 : 1 },
          ]}
        >
          <Path
            path="M-560 226 Q-92 211 -31 317 Q-25 334 42 344 Q-33 362 -114 356 L-560 366Z"
            color="#8e62aa"
          />
          <Coral x={-12} y={420} s={1.45} />
          <Coral x={47} y={461} s={0.88} />
          <Coral x={-107} y={427} s={1.85} />
          {Array.from({ length: 12 }, (_, i) => {
            const x = i * 34 - 245,
              y = 429 + Math.sin(i * 4) * 14 + i * 2;
            return (
              <Circle key={i} cx={x} cy={y} r={39}>
                <RadialGradient
                  c={vec(x - 8, y - 29)}
                  r={57}
                  colors={["#ffbed4", "#bc66bb", "#593281", "#322861"]}
                />
              </Circle>
            );
          })}
        </Group>
      ))}
    </>
  );
});
