import {
  Circle,
  Group,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  vec,
} from "@shopify/react-native-skia";
import { memo } from "react";

// The frame extends beyond the playfield on landscape phones.
function Leaf({
  x,
  y,
  angle,
  size,
}: {
  x: number;
  y: number;
  angle: number;
  size: number;
}) {
  return (
    <Group
      transform={[
        { translateX: x },
        { translateY: y },
        { rotate: angle },
        { scale: size },
      ]}
    >
      <Path path="M0 0 Q-35 28 3 61 Q36 21 0 0" color="#115549" />
      <Path path="M0 0 Q-31 26 3 56 Q31 23 0 0">
        <LinearGradient
          start={vec(-12, 5)}
          end={vec(13, 46)}
          colors={["#248862", "#84ca46", "#ffe77e"]}
        />
      </Path>
      <Path
        path="M0 3 Q-4 23 3 51 M-1 26 L10 18 M0 34 L-11 26"
        style="stroke"
        strokeWidth={1.7}
        color="#fffaac99"
      />
    </Group>
  );
}
export const Forest = memo(function Forest() {
  return (
    <>
      <Rect x={-800} y={-600} width={2400} height={1600}>
        <LinearGradient
          start={vec(0, -15)}
          end={vec(0, 470)}
          colors={["#156567", "#70cac0", "#fff6bc", "#95df95", "#24866e"]}
        />
      </Rect>
      <Circle cx={490} cy={177} r={285}>
        <RadialGradient
          c={vec(490, 177)}
          r={285}
          colors={["#fffacc", "#fff2ac00"]}
        />
      </Circle>
      {Array.from({ length: 15 }, (_, i) => (
        <Group
          key={i}
          transform={[
            { translateX: i * 99 - 300 },
            { scale: 0.8 + (i % 3) * 0.14 },
          ]}
          opacity={i % 2 ? 0.13 : 0.21}
        >
          <Path
            path="M-27 -300 Q-21 99 0 186 L60 103 L13 216 Q22 371 57 612 L-69 612 Q-18 282 -36 127 L-99 49 L-38 94 L-81 -300Z"
            color="#146660"
          />
        </Group>
      ))}
      {[0, 1, 2].map((row) => (
        <Group key={row}>
          {Array.from({ length: 21 }, (_, i) => {
            const x = i * 72 - 320 + row * 18,
              y = 382 + row * 55 + Math.sin(i * 2.7 + row) * 29;
            return (
              <Circle key={i} cx={x} cy={y} r={72 + (i % 3) * 8}>
                <RadialGradient
                  c={vec(x - 12, y - 60)}
                  r={114}
                  colors={
                    row === 0
                      ? ["#cae88a", "#71bf88"]
                      : row === 1
                        ? ["#8bcf65", "#288b70"]
                        : ["#4dae61", "#12555b"]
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
          <Path path="M-650 -520 L103 -520 Q2 -80 6 81 Q50 32 197 13 Q84 49 4 129 Q-38 313 64 473 L-650 680Z">
            <LinearGradient
              start={vec(-92, 0)}
              end={vec(31, 0)}
              colors={["#29344b", "#673b50", "#b06649", "#f4ac57"]}
            />
          </Path>
          {[0, 1, 2, 3, 4].map((i) => (
            <Group
              key={i}
              transform={[{ translateX: 22 + i * 37 }, { translateY: -38 }]}
            >
              <Path
                path={`M0 0 Q-13 45 0 ${i === 0 ? 151 : 72}`}
                style="stroke"
                strokeWidth={3}
                color="#38764b"
              />
              <Leaf x={0} y={i === 0 ? 130 : 55} angle={-0.65} size={0.51} />
              <Leaf x={0} y={i === 0 ? 148 : 69} angle={0.48} size={0.41} />
            </Group>
          ))}
        </Group>
      ))}
      {Array.from({ length: 24 }, (_, i) => (
        <Group key={i}>
          <Circle cx={i * 65 - 325} cy={-65} r={78 + Math.sin(i * 3.7) * 18}>
            <LinearGradient
              start={vec(0, -71)}
              end={vec(0, 33)}
              colors={["#064d51", "#258659", "#9ccc4a"]}
            />
          </Circle>
          <Leaf
            x={i * 65 - 328}
            y={-23}
            angle={Math.sin(i) * 0.93}
            size={0.8}
          />
          <Leaf
            x={i * 65 - 307}
            y={427 + Math.cos(i * 4) * 23}
            angle={2.38}
            size={0.82}
          />
        </Group>
      ))}
      {Array.from({ length: 40 }, (_, i) => (
        <Circle
          key={i}
          cx={((i * 193) % 1051) - 102}
          cy={55 + ((i * 137) % 367)}
          r={(i % 4) + 1}
          color="#ffffbe89"
        />
      ))}
    </>
  );
});
