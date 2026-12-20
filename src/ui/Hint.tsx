import { useEffect, useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import Storage from "@react-native-async-storage/async-storage";
import {
  Canvas,
  Group,
  Path,
  Circle,
  RadialGradient,
  DashPathEffect,
  vec,
} from "@shopify/react-native-skia";
import { ropeHints } from "../game/ropeHints";
import { tips } from "../game/valleyLevels";
import { GestureGuide } from "./GestureGuide";

const seenKey = "candy-bounce:hint-introduced";
export function HintButton({
  size,
  right,
  top,
  index,
  active,
  toggle,
}: {
  size: number;
  right: number;
  top: number;
  index: number;
  active: boolean;
  toggle: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={active ? "Hide hint" : "Show hint"}
      accessibilityHint={
        active ? undefined : tips[index] || "Shows where to draw the rope"
      }
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      hitSlop={5}
      onPress={toggle}
      style={({ pressed }) => ({
        position: "absolute",
        top,
        right,
        width: size,
        height: size,
        transform: [{ scale: pressed ? 0.91 : 1 }],
      })}
    >
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        <Group transform={[{ scale: size / 52 }]}>
          <Circle cx={26} cy={27} r={25} color="#63215b" />
          <Circle cx={26} cy={25} r={24} color="#ffedaf" />
          <Circle cx={26} cy={25} r={21}>
            <RadialGradient
              c={vec(18, 11)}
              r={37}
              colors={
                active
                  ? ["#a5fff3", "#11bbae", "#176181"]
                  : ["#ec8cff", "#b334ad", "#73236d"]
              }
            />
          </Circle>
          <Path path="M21 32C21 28 15 27 15 20A11 11 0 1 1 37 20C37 27 31 28 31 32Z">
            <RadialGradient
              c={vec(22, 15)}
              r={19}
              colors={["#ffffff", "#fff173", "#ffab1a"]}
            />
          </Path>
          <Path
            path="M23 35H29 M24 39H28 M10 18H8 M42 18H44 M14 11L12 9 M38 11L40 9"
            style="stroke"
            strokeWidth={2.8}
            strokeCap="round"
            color="#fff9df"
          />
          <Path
            path="M25 31L22 21L26 24L30 21L27 31"
            style="stroke"
            strokeWidth={1.7}
            color="#dd781c"
          />
        </Group>
      </Canvas>
    </Pressable>
  );
}

export function HintPointer({ x, y, s }: { x: number; y: number; s: number }) {
  const [visible, show] = useState(false);
  useEffect(() => {
    let live = true;
    Storage.getItem(seenKey)
      .then((value) => {
        if (!live || value) return;
        show(true);
        void Storage.setItem(seenKey, "done").catch(console.warn);
      })
      .catch(console.warn);
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => show(false), 4500);
    return () => clearTimeout(timer);
  }, [visible]);
  return visible ? (
    <GestureGuide step="hint" play={{ x: 0, y: 0 }} left={x} top={y} s={s} />
  ) : null;
}

export function RopeHint({
  id,
  left,
  top,
  s,
}: {
  id: string;
  left: number;
  top: number;
  s: number;
}) {
  return (
    <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Group
        transform={[{ translateX: left }, { translateY: top }, { scale: s }]}
        style="stroke"
        strokeCap="round"
      >
        {ropeHints[id]?.map(([x, y, m, n, a, b], i) => {
          const path = `M${x} ${y} Q${2 * m - (x + a) / 2} ${2 * n - (y + b) / 2} ${a} ${b}`;
          return (
            <Group key={i}>
              <Path path={path} color="#57205aa8" strokeWidth={12} />
              <Path path={path} color="#fff8ae" strokeWidth={7}>
                <DashPathEffect intervals={[5, 10]} />
              </Path>
            </Group>
          );
        })}
      </Group>
    </Canvas>
  );
}
