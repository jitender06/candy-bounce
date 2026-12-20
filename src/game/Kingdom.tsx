import { memo } from "react";
import {
  Circle,
  Group,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  RoundedRect,
  vec,
} from "@shopify/react-native-skia";
import { useDerivedValue, type SharedValue } from "react-native-reanimated";

function Spire({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scale: s }]}>
      <Rect x={-2} y={-126} width={4} height={54} color="#ffda80" />
      <Path
        path="M0 -124 Q18 -135 39 -121 L27 -117 L37 -106 Q16 -117 0 -108Z"
        color="#ff70b0"
      />
      <Circle cx={0} cy={-127} r={4} color="#fff1ab" />
      <RoundedRect x={-32} y={-4} width={64} height={220} r={9}>
        <LinearGradient
          start={vec(-32, 0)}
          end={vec(32, 0)}
          colors={["#7652af", "#bd8ddc", "#ffd3f3", "#a87dd3"]}
        />
      </RoundedRect>
      {[-17, 0, 17].map((cx, i) => (
        <Group
          key={cx}
          transform={[{ translateX: cx }, { translateY: i === 1 ? 16 : 24 }]}
        >
          <RoundedRect
            x={-6}
            y={0}
            width={12}
            height={28}
            r={6}
            color="#644583"
          />
          <RoundedRect
            x={-4}
            y={3}
            width={8}
            height={23}
            r={4}
            color="#ffdc86"
          />
          <Circle cx={1} cy={12} r={13}>
            <RadialGradient
              c={vec(1, 12)}
              r={13}
              colors={["#ffffc5ba", "#ffb33100"]}
            />
          </Circle>
        </Group>
      ))}
      <Path path="M-43 0 Q-12 -39 -4 -90 Q0 -101 4 -90 Q13 -37 43 0 Q0 19 -43 0">
        <LinearGradient
          start={vec(-30, -40)}
          end={vec(29, -27)}
          colors={["#372273", "#7545c2", "#f077dd", "#7131a0"]}
        />
      </Path>
      <Path path="M0 -88 Q5 -38 22 3 L11 6Z" color="#ffd0ff80" />
      <Path
        path="M-42 0 Q0 17 42 0 M-30 -19 Q0 -7 30 -19"
        color="#ffdb85"
        style="stroke"
        strokeWidth={4}
        strokeCap="round"
      />
      <Circle cx={0} cy={-94} r={6} color="#ffdf86" />
    </Group>
  );
}

function Starlight({ clock }: { clock: SharedValue<number> }) {
  const opacity = useDerivedValue(
    () => 0.63 + 0.3 * Math.sin(clock.value * 1.7),
  );
  return (
    <Group opacity={opacity}>
      {Array.from({ length: 47 }, (_, i) => (
        <Path
          key={i}
          transform={[
            { translateX: ((i * 263) % 1319) - 240 },
            { translateY: (i * 127) % 250 },
            { scale: 0.32 + 0.14 * (i % 5) },
          ]}
          path="M0 -6 Q1 -1 5 0 Q1 1 0 6 Q-1 1 -5 0 Q-1 -1 0 -6"
          color="#fff6ce"
        />
      ))}
    </Group>
  );
}

export const Kingdom = memo(function Kingdom({
  clock,
}: {
  clock: SharedValue<number>;
}) {
  return (
    <>
      <Rect x={-800} y={-700} width={2400} height={1800}>
        <LinearGradient
          start={vec(0, -5)}
          end={vec(0, 405)}
          colors={["#211754", "#51329a", "#9261c9", "#ff9ebd", "#ffc794"]}
        />
      </Rect>
      <Starlight clock={clock} />
      <Circle cx={561} cy={113} r={149}>
        <RadialGradient
          c={vec(561, 113)}
          r={149}
          colors={["#fff8c7bc", "#ffbcee59", "#ffbbee00"]}
        />
      </Circle>
      <Circle cx={561} cy={113} r={50}>
        <RadialGradient
          c={vec(574, 91)}
          r={79}
          colors={["#fffde3", "#ffedbe", "#f9a7c8"]}
        />
      </Circle>
      <Circle cx={543} cy={130} r={11} color="#de87ad40" />
      <Circle cx={560} cy={145} r={6} color="#de87ad40" />
      <Group opacity={0.38}>
        {Array.from({ length: 17 }, (_, i) => (
          <Spire
            key={i}
            x={i * 90 - 310}
            y={290 + Math.sin(i * 1.3) * 37}
            s={0.53 + 0.25 * Math.sin(i * 4)}
          />
        ))}
      </Group>
      {[false, true].map((right) => (
        <Group
          key={String(right)}
          transform={[
            { translateX: right ? 800 : 0 },
            { scaleX: right ? -1 : 1 },
          ]}
        >
          <Spire x={-92} y={188} s={1.3} />
          <Spire x={70} y={273} s={0.61} />
          <Spire x={-2} y={right ? 172 : 203} s={1.12} />
        </Group>
      ))}
      <Path path="M-690 310 Q-100 292 198 337 T853 309 L1530 300 V1100 H-690Z">
        <LinearGradient
          start={vec(0, 318)}
          end={vec(0, 447)}
          colors={["#ffbfdf", "#be97ea", "#8058cc", "#503187"]}
        />
      </Path>
      {[0, 1].map((row) => (
        <Group key={row}>
          {Array.from({ length: 20 }, (_, i) => {
            const x = i * 78 - 345 + row * 36,
              y = 425 + row * 54 + Math.sin(i * 4.3) * 25;
            return (
              <Circle key={i} cx={x} cy={y} r={72 + (i % 3) * 7}>
                <RadialGradient
                  c={vec(x + 12, y - 65)}
                  r={107}
                  colors={
                    row
                      ? ["#d194f6", "#67329a", "#3e266f"]
                      : ["#ffe4df", "#df95cd", "#8856bb"]
                  }
                />
              </Circle>
            );
          })}
        </Group>
      ))}
      {[false, true].map((right) => (
        <Group
          key={String(right)}
          transform={[
            { translateX: right ? 800 : 0 },
            { scaleX: right ? -1 : 1 },
          ]}
        >
          {[
            [-23, 400, 52],
            [38, 442, 44],
            [88, 455, 30],
          ].map(([x, y, r]) => (
            <Group
              key={x}
              transform={[
                { translateX: x },
                { translateY: y },
                { scale: r / 40 },
              ]}
            >
              <Circle cx={0} cy={0} r={40}>
                <RadialGradient
                  c={vec(9, -24)}
                  r={62}
                  colors={["#ffb7df", "#c74ab5", "#542072", "#331953"]}
                />
              </Circle>
              <Path
                path="M-3 -35 Q-32 -38 -28 -60 Q-8 -59 0 -42 Q7 -67 31 -57 Q24 -35 -3 -35"
                color="#43cbb5"
              />
              <Path
                path="M8 -27 Q21 -25 26 -14"
                color="#fff5ffac"
                style="stroke"
                strokeCap="round"
                strokeWidth={6}
              />
            </Group>
          ))}
        </Group>
      ))}
    </>
  );
});
