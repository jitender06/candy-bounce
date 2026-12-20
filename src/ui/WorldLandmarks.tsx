import { platform } from "../game/valley";
import { Image, type SkImage } from "@shopify/react-native-skia";
import {
  Circle,
  Group,
  LinearGradient,
  Oval,
  Path,
  RadialGradient,
  RoundedRect,
  vec,
} from "@shopify/react-native-skia";

export const inks = ["#ae296b", "#106549", "#00648c", "#4246a3", "#6f328f"];
const turf = [
  ["#fff8a4", "#b4e757", "#49a96b"],
  ["#dafa62", "#71ce3b", "#178067"],
  ["#fffad4", "#ffdf89", "#f99a5c"],
  ["#ffffff", "#c4f8ff", "#65bdf1"],
  ["#ffc5f3", "#ad73e0", "#53439d"],
];

function Jewel({
  x,
  y,
  r,
  colors,
}: {
  x: number;
  y: number;
  r: number;
  colors: string[];
}) {
  return (
    <Group>
      <Circle cx={x} cy={y} r={r}>
        <RadialGradient
          c={vec(x - r * 0.36, y - r * 0.5)}
          r={r * 1.53}
          colors={colors}
        />
      </Circle>
      <Oval
        x={x - r * 0.57}
        y={y - r * 0.71}
        width={r * 0.52}
        height={r * 0.29}
        color="#ffffff9c"
      />
    </Group>
  );
}
const leaf = ["#eeff87", "#72d62c", "#138452", "#135754"];
const berry = ["#ffe7fc", "#ff69b4", "#be228a", "#782767"];
const gold = ["#fffbc6", "#ffd545", "#ef7720", "#af3d35"];
function Tree({
  x,
  y,
  z,
  fruit = false,
}: {
  x: number;
  y: number;
  z: number;
  fruit?: boolean;
}) {
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scale: z }]}>
      <Oval x={-23} y={-5} width={49} height={9} color="#3a394e50" />
      <Path path="M-10 0 Q-4 -14 -9 -44 H7 Q3 -12 13 0Z">
        <LinearGradient
          start={vec(-8, 0)}
          end={vec(9, 0)}
          colors={["#e09350", "#974030", "#582346"]}
        />
      </Path>
      {[
        [0, -48, 23],
        [-17, -31, 16],
        [17, -34, 18],
        [0, -34, 19],
      ].map(([a, b, r], i) => (
        <Jewel key={i} x={a} y={b} r={r} colors={fruit ? berry : leaf} />
      ))}
      {[-16, 12, 3].map((a, i) => (
        <Jewel key={i} x={a} y={-34 + i * 5} r={4} colors={gold} />
      ))}
    </Group>
  );
}
function Spire({
  x,
  y,
  z,
  night = false,
}: {
  x: number;
  y: number;
  z: number;
  night?: boolean;
}) {
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scale: z }]}>
      <RoundedRect x={-15} y={-48} width={30} height={51} r={6}>
        <LinearGradient
          start={vec(-15, 0)}
          end={vec(15, 0)}
          colors={
            night
              ? ["#a180ed", "#d6adff", "#6043aa"]
              : ["#ffb378", "#fff3ce", "#ed7a78"]
          }
        />
      </RoundedRect>
      <Path
        path="M-15 -40 Q0 -33 15 -40 V-35 Q0 -29 -15 -35Z"
        color="#76336955"
      />
      <Path path="M-22 -45 Q-10 -55 0 -78 Q10 -55 22 -45 Q0 -35 -22 -45">
        <LinearGradient
          start={vec(-17, -65)}
          end={vec(17, -53)}
          colors={
            night
              ? ["#fff6bd", "#fbb961", "#dd535c", "#7e317b"]
              : ["#fffadd", "#ff899c", "#e12a64", "#981955"]
          }
        />
      </Path>
      <Path
        path="M-21 -45 Q0 -37 21 -45"
        style="stroke"
        strokeWidth={3}
        color="#ffdd66"
      />
      <Jewel x={0} y={-76} r={4} colors={gold} />
      <RoundedRect
        x={-5}
        y={-30}
        width={10}
        height={17}
        r={5}
        color="#633970"
      />
      <RoundedRect
        x={-3}
        y={-28}
        width={6}
        height={12}
        r={3}
        color={night ? "#fff69a" : "#83faff"}
      />
    </Group>
  );
}
function Palm() {
  return (
    <Group
      transform={[{ translateX: -28 }, { translateY: 5 }, { rotate: -0.17 }]}
    >
      <Path
        path="M-5 0 Q7 -35 -6 -59"
        color="#804342"
        style="stroke"
        strokeWidth={9}
      />
      <Path
        path="M-7 0 Q4 -36 -8 -59"
        color="#ffb965"
        style="stroke"
        strokeWidth={4}
      />
      {[-1, 1].map((d) => (
        <Group
          key={d}
          transform={[{ translateX: -6 }, { translateY: -53 }, { scaleX: d }]}
        >
          {[-0.6, 0.18, 0.83].map((a) => (
            <Group key={a} transform={[{ rotate: a }]}>
              <Path path="M0 0 Q20 -26 39 3 Q26 -3 22 1 L20 -4 L18 1 Q8 -1 0 0">
                <LinearGradient
                  start={vec(0, -14)}
                  end={vec(0, 2)}
                  colors={["#eff95e", "#2aba64", "#126558"]}
                />
              </Path>
            </Group>
          ))}
        </Group>
      ))}
      <Jewel x={-8} y={-48} r={6} colors={berry} />
      <Jewel x={1} y={-46} r={5} colors={berry} />
    </Group>
  );
}
function Mountains() {
  return (
    <Group>
      {[-35, 33, 0].map((x, i) => (
        <Group
          key={x}
          transform={[{ translateX: x }, { scale: [0.65, 0.78, 1][i] }]}
        >
          <Path path="M-47 3 L-15 -66 Q1 -103 12 -70 L46 3Z">
            <LinearGradient
              start={vec(-26, -48)}
              end={vec(18, 0)}
              colors={["#b0f9ff", "#46b0ed", "#6266ce"]}
            />
          </Path>
          <Path
            path="M2 -78 L11 -65 L47 3 H9 L-3 -25 L8 -34Z"
            color="#4444aeaa"
          />
          <Path path="M-27 -40 L-13 -72 Q0 -103 14 -67 L27 -38 Q19 -50 14 -43 Q7 -33 1 -52 Q-4 -63 -11 -46 Q-17 -38 -19 -48Z">
            <LinearGradient
              start={vec(0, -79)}
              end={vec(15, -40)}
              colors={["#fff8e9", "#ffffff", "#9eeaff"]}
            />
          </Path>
        </Group>
      ))}
      {[-55, -35, 28, 53].map((x, i) => (
        <Group
          key={x}
          transform={[
            { translateX: x },
            { translateY: 11 },
            { scale: 0.65 + 0.3 * (i % 2) },
          ]}
        >
          <Path
            path="M-14 0L-6 -13H-11L-4 -27H-8L0 -44L9 -27H5L12 -13H7L15 0Z"
            color="#186685"
          />
          <Path
            path="M-10 -26 L0 -45 L10 -26 L0 -30Z M-12 -11 L-4 -25 L3 -20 L12 -11 L0 -17Z"
            color="#faffff"
          />
        </Group>
      ))}
    </Group>
  );
}
function Landmark({ i }: { i: number }) {
  if (i === 0)
    return (
      <Group>
        <Tree x={-43} y={0} z={0.79} fruit />
        <Tree x={45} y={2} z={0.72} fruit />
        <Spire x={-19} y={0} z={0.81} />
        <Spire x={16} y={-6} z={1.02} />
        <RoundedRect
          x={-21}
          y={-29}
          width={44}
          height={43}
          r={10}
          color="#ffb28e"
        />
        <Path
          path="M-27 -24 Q0 -66 29 -24 Q18 -18 13 -24 Q4 -12 -4 -22 Q-16 -14 -27 -24"
          color="#fff7df"
        />
        <RoundedRect
          x={-9}
          y={-13}
          width={18}
          height={27}
          r={9}
          color="#a04663"
        />
        <Jewel x={0} y={-24} r={11} colors={berry} />
        <Path
          path="M0 -24 Q-8 -27 -4 -33 M0 -24 Q5 -31 9 -24 M0 -24 Q5 -17 -2 -15 M0 -24 Q-6 -19 -9 -25"
          color="white"
          style="stroke"
          strokeWidth={3}
        />
      </Group>
    );
  if (i === 1)
    return (
      <Group>
        <Tree x={-39} y={-3} z={0.84} />
        <Tree x={35} y={-4} z={0.95} />
        <Tree x={-9} y={1} z={1.27} />
        {[0, 1, 2, 3].map((j) => (
          <RoundedRect
            key={j}
            x={j * 3}
            y={3 - j * 10}
            width={43 - j * 6}
            height={15}
            r={7}
          >
            <LinearGradient
              start={vec(0, 2 - j * 10)}
              end={vec(0, 18 - j * 10)}
              colors={["#fff68a", "#ffb61c", "#ce5721"]}
            />
          </RoundedRect>
        ))}
        <Circle cx={22} cy={9} r={7} color="#813e35" />
      </Group>
    );
  if (i === 2)
    return (
      <Group>
        <Palm />
        <Spire x={21} y={3} z={0.85} />
        {[
          [46, -38, 11],
          [53, -60, 6],
          [-6, -63, 8],
          [1, -27, 5],
          [37, -73, 4],
        ].map(([x, y, r]) => (
          <Jewel
            key={x}
            x={x}
            y={y}
            r={r}
            colors={["#fff", "#ffaadf", "#af54dd", "#5e64cc"]}
          />
        ))}
        <Path
          path="M-15 10 Q19 -2 44 11 Q64 20 27 23 Q-7 25 -15 10"
          color="#44d7df"
        />
        <Path
          path="M-6 12 Q12 5 26 11"
          color="#edffff"
          style="stroke"
          strokeWidth={3}
        />
      </Group>
    );
  if (i === 3) return <Mountains />;
  return (
    <Group>
      <Path path="M-19 -103 C-71 -77 -21 -22 11 -63 C-15 -51 -37 -78 -19 -103">
        <LinearGradient
          start={vec(-20, -102)}
          end={vec(-15, -48)}
          colors={["#fffced", "#ffea69", "#ef8b2d"]}
        />
      </Path>
      <Spire x={-29} y={1} z={0.7} night />
      <Spire x={29} y={2} z={0.88} night />
      <Spire x={3} y={7} z={1.12} night />
      <Tree x={-50} y={7} z={0.52} fruit />
      <Tree x={51} y={5} z={0.46} fruit />
      <Path path="M-9 13V0Q2 -24 14 0V13Z" color="#ffce69" />
    </Group>
  );
}

export function WorldLandmark({
  index: i,
  current,
  locked,
  art,
}: {
  index: number;
  current: boolean;
  locked: boolean;
  art: SkImage;
}) {
  return (
    <Group>
      {current && (
        <Circle cx={0} cy={-22} r={112}>
          <RadialGradient
            c={vec(0, -22)}
            r={112}
            colors={["#fffbd0", "#fff59490", "#ffe76400"]}
          />
        </Circle>
      )}
      <Group
        transform={[
          { translateY: 15 },
          { scale: 0.315 },
          { translateX: -1340 },
          { translateY: -605 },
        ]}
      >
        <Group clip={platform}>
          <Image image={art} x={0} y={0} width={1672} height={941} fit="fill" />
          <Path path={platform} opacity={0.4}>
            <LinearGradient
              start={vec(1300, 560)}
              end={vec(1300, 753)}
              colors={[turf[i][0], turf[i][1], inks[i]]}
            />
          </Path>
        </Group>
      </Group>
      <Oval x={-68} y={-18} width={136} height={40}>
        <RadialGradient c={vec(0, -8)} r={68} colors={turf[i]} />
      </Oval>
      <Oval x={-60} y={-12} width={120} height={30} color="#40266645" />
      <Landmark i={i} />
      {[-60, -49, -35, 38, 55, 61].map((x, j) => (
        <Jewel
          key={x}
          x={x}
          y={j % 2 ? 12 : 17}
          r={4 + (j % 3) * 2}
          colors={
            i === 3
              ? ["#fff", "#b3ebff", "#6d95ee"]
              : i === 4 || j === 2
                ? berry
                : leaf
          }
        />
      ))}
      {locked && (
        <Group transform={[{ translateX: 59 }, { translateY: 20 }]}>
          <Circle cx={0} cy={0} r={16} color="#532758" />
          <Circle
            cx={0}
            cy={-1}
            r={14}
            color="#663678"
            style="stroke"
            strokeWidth={2}
          />
          <Path
            path="M-5 -1 V-6 A5 5 0 0 1 5 -6 V-1"
            color="#fff8d9"
            style="stroke"
            strokeWidth={3}
          />
          <RoundedRect
            x={-8}
            y={-3}
            width={16}
            height={12}
            r={3}
            color="#ffc64a"
          />
          <Circle cx={0} cy={2} r={2.3} color="#743447" />
        </Group>
      )}
    </Group>
  );
}
