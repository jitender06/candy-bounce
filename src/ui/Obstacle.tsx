import {
  Circle,
  Group,
  LinearGradient,
  Path,
  RadialGradient,
  vec,
} from "@shopify/react-native-skia";
import type { Obstacle } from "../game/level";
export function ObstacleArt({
  item: o,
}: {
  item: Exclude<Obstacle, { kind: "fan" }>;
}) {
  const r = o.radius;
  if (o.kind === "moon" || o.kind === "entry" || o.kind === "exit") {
    const entry = o.kind === "entry";
    return (
      <Group
        transform={[
          { translateX: o.x },
          { translateY: o.y },
          { scale: r / 40 },
        ]}
      >
        <Circle cx={0} cy={0} r={49}>
          <RadialGradient
            c={vec(0, 0)}
            r={49}
            colors={
              o.kind === "moon"
                ? ["#f9933399", "#ffc67500"]
                : entry
                  ? ["#ff47b9", "#ff48b400"]
                  : ["#48faff", "#33e4ff00"]
            }
          />
        </Circle>
        {o.kind === "moon" ? (
          <>
            <Path
              path="M12 -36 C-53 -28 -19 68 34 19 C-4 36 -22 -20 12 -36Z"
              color="#783375"
              style="stroke"
              strokeWidth={7}
            />
            <Path path="M12 -36 C-53 -28 -19 68 34 19 C-4 36 -22 -20 12 -36Z">
              <LinearGradient
                start={vec(0, -31)}
                end={vec(9, 35)}
                colors={["#fffcce", "#ffd74a", "#ff992b", "#ffed70"]}
              />
            </Path>
            <Path
              path="M-20 9 Q-27 -13 -6 -26"
              color="#fffbd9"
              style="stroke"
              strokeWidth={4}
              strokeCap="round"
            />
            <Path
              path="M16 6 V-20 M6 -10 L16 -20 L26 -10"
              color="#652975"
              strokeWidth={9}
              style="stroke"
              strokeCap="round"
              strokeJoin="round"
            />
            <Path
              path="M16 4 V-22 M6 -12 L16 -22 L26 -12"
              color="#fff3a1"
              strokeWidth={5}
              style="stroke"
              strokeCap="round"
              strokeJoin="round"
            />
          </>
        ) : (
          <>
            <Circle cx={0} cy={0} r={40} color="#421861" />
            <Circle cx={0} cy={0} r={38}>
              <LinearGradient
                start={vec(-11, -32)}
                end={vec(9, 37)}
                colors={
                  entry
                    ? ["#fff1bb", "#ff74b2", "#d320a0", "#ffacd8"]
                    : ["#efffff", "#52f8ff", "#3471ec", "#73fff8"]
                }
              />
            </Circle>
            <Circle cx={0} cy={0} r={30}>
              <RadialGradient
                c={vec(2, 2)}
                r={31}
                colors={["#170d45", "#411969", entry ? "#ff57b7" : "#45bbff"]}
              />
            </Circle>
            {[0, 1, 2, 3].map((i) => (
              <Path
                key={i}
                transform={[{ rotate: (i * Math.PI) / 2 }]}
                path="M-5 -34 L0 -39 L5 -34 L0 -30Z"
                color="#fff6cf"
              />
            ))}
            <Path
              path={
                entry
                  ? "M-23 0 H-5 M-14 -9 L-5 0 L-14 9 M23 0 H5 M14 -9 L5 0 L14 9"
                  : "M-5 0 H-23 M-14 -9 L-23 0 L-14 9 M5 0 H23 M14 -9 L23 0 L14 9"
              }
              color="white"
              style="stroke"
              strokeWidth={4}
              strokeJoin="round"
              strokeCap="round"
            />
          </>
        )}
      </Group>
    );
  }
  if (o.kind === "ice" || o.kind === "flake")
    return (
      <Group
        transform={[
          { translateX: o.x },
          { translateY: o.y },
          { scale: r / 40 },
        ]}
      >
        {o.kind === "ice" ? (
          <>
            <Circle cx={0} cy={3} r={40} color="#323579" />
            <Circle cx={0} cy={0} r={39}>
              <LinearGradient
                start={vec(-18, -32)}
                end={vec(17, 32)}
                colors={["#f5ffff", "#65e6fc", "#3589df", "#6445bb"]}
              />
            </Circle>
            <Path
              path="M-37 -8 L-18 28 L-7 8 L16 36 L35 9 L21 -15 L12 6 L-11 -12Z"
              color="#b4ffff7d"
            />
            <Path
              path="M-34 -16 Q-4 -58 32 -21 Q-5 -31 -34 -16"
              color="#f5ffff"
            />
            <Path
              path="M-30 20 L-21 13 L-12 31 L4 32 L22 24 Q8 48 -30 20"
              color="#9bdbff88"
            />
            {[-12, 5].map((x) => (
              <Group key={x} transform={[{ translateX: x }]}>
                <Path
                  path="M-5 -12 L6 -1 L-5 10"
                  color="#3250ad"
                  style="stroke"
                  strokeWidth={9}
                  strokeJoin="round"
                  strokeCap="round"
                />
                <Path
                  path="M-5 -14 L6 -3 L-5 8"
                  color="white"
                  style="stroke"
                  strokeWidth={5}
                  strokeJoin="round"
                  strokeCap="round"
                />
              </Group>
            ))}
          </>
        ) : (
          <>
            <Circle cx={0} cy={0} r={42}>
              <RadialGradient
                c={vec(0, 0)}
                r={42}
                colors={["#6c44d3", "#805cdbcc", "#e5c3ff66", "#ffffff00"]}
              />
            </Circle>
            {Array.from({ length: 6 }, (_, i) => (
              <Group key={i} transform={[{ rotate: (i * Math.PI) / 3 }]}>
                <Path
                  path="M0 0 V-36 M-9 -29 L0 -20 L9 -29"
                  color="#6744ad"
                  strokeWidth={9}
                  strokeCap="round"
                  style="stroke"
                />
                <Path
                  path="M0 0 V-36 M-9 -29 L0 -20 L9 -29"
                  color="#eeffff"
                  strokeWidth={5}
                  strokeCap="round"
                  style="stroke"
                />
              </Group>
            ))}
            <Circle cx={0} cy={0} r={12} color="white" />
            <Circle cx={0} cy={0} r={9}>
              <RadialGradient
                c={vec(-3, -4)}
                r={12}
                colors={["#fdffff", "#69ffff", "#3965e1"]}
              />
            </Circle>
          </>
        )}
      </Group>
    );
  if (o.kind === "bubble" || o.kind === "shell")
    return (
      <Group
        transform={[
          { translateX: o.x },
          { translateY: o.y },
          { scale: r / 40 },
        ]}
      >
        {o.kind === "bubble" ? (
          <>
            <Circle cx={0} cy={0} r={40}>
              <RadialGradient
                c={vec(-7, -7)}
                r={48}
                colors={[
                  "#e7ffff66",
                  "#75ebff99",
                  "#6d88edda",
                  "#f0abff",
                  "#ffefff",
                ]}
              />
            </Circle>
            <Circle
              cx={0}
              cy={0}
              r={39}
              style="stroke"
              strokeWidth={2}
              color="#fffafa"
            />
            <Path
              path="M-29 -11 Q-24 -28 -6 -31 M6 32 Q23 29 29 15"
              color="#ffffffea"
              style="stroke"
              strokeCap="round"
              strokeWidth={5}
            />
            <Circle cx={-28} cy={1} r={3} color="white" />
            <Path
              path="M0 16 L0 -12 M-11 -2 L0 -14 L11 -2"
              color="#126ca3"
              style="stroke"
              strokeWidth={8}
              strokeCap="round"
              strokeJoin="round"
            />
            <Path
              path="M0 15 L0 -13 M-11 -3 L0 -15 L11 -3"
              color="white"
              style="stroke"
              strokeWidth={4}
              strokeCap="round"
              strokeJoin="round"
            />
          </>
        ) : (
          <>
            <Circle cx={0} cy={3} r={39} color="#823469" />
            {[-2, -1, 0, 1, 2].map((i) => (
              <Group
                key={i}
                transform={[{ translateY: 26 }, { rotate: i * 0.34 }]}
              >
                <Path
                  path="M0 10 Q-19 -31 -12 -53 C-11 -68 11 -68 12 -53 Q19 -31 0 10"
                  color="#ba366a"
                />
                <Path path="M0 9 Q-17 -30 -10 -53 C-9 -66 9 -66 10 -53 Q17 -30 0 9">
                  <LinearGradient
                    start={vec(-11, -39)}
                    end={vec(12, -35)}
                    colors={["#ed426d", "#ff9b74", "#ffe3b4", "#ff6079"]}
                  />
                </Path>
              </Group>
            ))}
            <Circle cx={0} cy={0} r={19} color="#a63466" />
            <Path
              path="M-7 7 L7 -7 M-5 -7 H7 V5"
              color="#fff7cf"
              style="stroke"
              strokeWidth={5}
              strokeCap="round"
              strokeJoin="round"
            />
            <Circle cx={0} cy={29} r={10}>
              <RadialGradient
                c={vec(-3, 25)}
                r={13}
                colors={["white", "#fffac7", "#e995c9"]}
              />
            </Circle>
          </>
        )}
      </Group>
    );
  if (o.kind === "spring" || o.kind === "honey") {
    const berry = o.kind === "spring";
    return (
      <Group
        transform={[
          { translateX: o.x },
          { translateY: o.y },
          { scale: r / 40 },
        ]}
      >
        <Circle cx={0} cy={4} r={40} color="#43234745" />
        <Circle cx={0} cy={0} r={40} color={berry ? "#78234c" : "#994327"} />
        <Circle cx={0} cy={-1} r={38}>
          <RadialGradient
            c={vec(-12, -18)}
            r={58}
            colors={
              berry
                ? ["#ffc6c3", "#ff5784", "#ca165e", "#7e174c", "#ff82ac"]
                : ["#fffdb9", "#ffda52", "#ff970e", "#e7600b", "#ffca41"]
            }
          />
        </Circle>
        <Path
          path="M-31 -12 Q-26 -29 -6 -32"
          color="#fffce8cf"
          style="stroke"
          strokeWidth={6}
          strokeCap="round"
        />
        <Path
          path="M-23 25 Q-2 44 24 22"
          color="#fff8bd88"
          style="stroke"
          strokeWidth={3}
          strokeCap="round"
        />
        {berry ? (
          <Group>
            <Path
              path="M-18 5 L0 -10 L18 5 M-14 16 L0 5 L14 16"
              style="stroke"
              strokeWidth={6}
              strokeCap="round"
              strokeJoin="round"
              color="#fff6d2"
            />
            <Path
              path="M1 -31 Q-14 -31 -18 -45 Q-2 -47 2 -37 Q7 -53 24 -47 Q16 -31 1 -31"
              color="#29784e"
            />
            <Path path="M2 -35 Q8 -50 22 -47 Q10 -44 2 -35" color="#bef16a" />
          </Group>
        ) : (
          <Group>
            <Path
              path="M0 -17 C-4 -8 -14 1 -14 8 C-14 24 14 24 14 8 Q14 1 0 -17"
              color="#b54e12"
            />
            <Path
              path="M0 -13 Q-11 3 -11 8 C-11 20 11 20 11 8 Q11 3 0 -13"
              color="#fff4a6"
            />
            <Circle cx={24} cy={-10} r={5} color="#fff6be99" />
            <Circle cx={-22} cy={12} r={3} color="#fff6be99" />
          </Group>
        )}
      </Group>
    );
  }
  return (
    <Group transform={[{ translateX: o.x }, { translateY: o.y }]}>
      <Circle cx={0} cy={0} r={r}>
        <RadialGradient
          c={vec(-r * 0.37, -r * 0.53)}
          r={r * 1.53}
          colors={["#ffcbde", "#ac74bd", "#52336f", "#341852"]}
        />
      </Circle>

      <Group transform={[{ scale: r / 32 }]}>
        <Path path="M-29 -9L-10 -28L11 -23L18 -5L-12 0Z" color="#ffd7dd77" />
        <Path path="M-12 0L18 -5L29 9L9 27Z" color="#652c7c6a" />
        <Path path="M-29 -9L-12 0L-16 18Z" color="#fff3e855" />
      </Group>
    </Group>
  );
}
