import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState } from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  Canvas,
  Circle,
  Group,
  Image,
  LinearGradient,
  Path,
  RoundedRect,
  Skia,
  vec,
  useImage,
} from "@shopify/react-native-skia";
import { useStill } from "./useStill";
import { tips } from "../game/valleyLevels";
import { pauseLayout } from "../game/pauseLayout";

const icons = {
  resume: "M7 4 Q7 1 10 3 L25 12 Q28 14 25 16 L10 25 Q7 27 7 24Z",
  retry: "M5 6V13H12 M5 13A10 10 0 1 1 8 22",
  levels: "M3 4H11V12H3Z M16 4H24V12H16Z M3 17H11V25H3Z M16 17H24V25H16Z",
  sound: "M2 10H7L14 4V24L7 18H2Z",
  help: "M8 9C8 0 23 2 20 11C19 14 14 14 14 18 M14 23V24",
};
const colors = {
  mint: ["#abffbb", "#22d496", "#009577", "#06625e"],
  berry: ["#ffb4ca", "#ff589b", "#d7257e", "#982362"],
  grape: ["#e1b9ff", "#a16cef", "#7240cc", "#502490"],
};
type Props = {
  width: number;
  height: number;
  campaignIndex: number;
  sound: boolean;
  resume: () => void;
  retry: () => void;
  help: () => void;
  toggleSound: () => void;
  levels: () => void;
};
export function PauseCard({
  width,
  height,
  campaignIndex,
  sound,
  resume,
  retry,
  help,
  toggleSound,
  levels,
}: Props) {
  const [guide, setGuide] = useState(false);
  const still = useStill();
  const art = useImage(require("../../assets/main-menu.png"));
  const safe = useSafeAreaInsets();
  const { s, boxes } = pauseLayout(
    width - safe.left - safe.right,
    height - safe.top - safe.bottom,
  );
  function action(
    id: keyof typeof boxes,
    label: string,
    press: () => void,
    theme: keyof typeof colors,
  ) {
    const { x, y, w, h } = boxes[id];
    const palette = colors[theme],
      primary = id === "resume",
      mini = id === "help" || id === "sound";
    const glyph = primary ? 33 : mini ? 26 : 22;
    const outline = id === "retry" || id === "help";
    return (
      <Pressable
        key={id}
        accessibilityRole={id === "sound" ? "switch" : "button"}
        accessibilityState={id === "sound" ? { checked: sound } : undefined}
        accessibilityLabel={label}
        onPress={press}
        hitSlop={Math.max(mini ? 5 : 3, (44 - h * s) / 2)}
        style={({ pressed }) => ({
          position: "absolute",
          left: x * s,
          top: (guide && primary ? 220 : y) * s,
          width: w * s,
          height: h * s,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: 7 * s,
          paddingBottom: 4 * s,
          transform: [
            { scale: pressed ? 0.95 : 1 },
            { translateY: pressed ? 2 : 0 },
          ],
        })}
      >
        <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Group transform={[{ scale: s }]}>
            <RoundedRect
              x={0}
              y={4}
              width={w}
              height={h - 4}
              r={h / 2}
              color={palette[3]}
            />
            <RoundedRect
              x={0}
              y={0}
              width={w}
              height={h - 4}
              r={h / 2}
              color="#fff8df"
            />
            <RoundedRect x={2} y={2} width={w - 4} height={h - 8} r={h / 2}>
              <LinearGradient
                start={vec(0, 2)}
                end={vec(0, h - 5)}
                colors={palette.slice(0, 3)}
              />
            </RoundedRect>
            <Path
              path={`M10 ${h * 0.29} Q14 6 ${h * 0.5} 6 H${w - h * 0.52}`}
              style="stroke"
              color="#ffffff9c"
              strokeWidth={3.2}
              strokeCap="round"
            />
          </Group>
        </Canvas>
        <Canvas
          pointerEvents="none"
          style={{ width: glyph * s, height: glyph * s }}
        >
          <Group transform={[{ scale: (glyph * s) / 28 }]}>
            <Path
              path={icons[id]}
              color="#fffce6"
              style={outline ? "stroke" : "fill"}
              strokeWidth={3.5}
              strokeCap="round"
              strokeJoin="round"
            />
            {id === "sound" && (
              <Path
                path={
                  sound
                    ? "M18 9Q23 14 18 19 M22 5Q30 14 22 23"
                    : "M18 10L26 18 M26 10L18 18"
                }
                style="stroke"
                color="#fffce6"
                strokeWidth={2.6}
                strokeCap="round"
              />
            )}
          </Group>
        </Canvas>
        {!mini && (
          <Text
            allowFontScaling={false}
            style={{
              color: "#fffdf1",
              fontSize: (primary ? 27 : 18) * s,
              fontWeight: "900",
              textShadowColor: palette[3],
              textShadowRadius: 1,
              textShadowOffset: { width: 0, height: 2 * s },
            }}
          >
            {label}
          </Text>
        )}
      </Pressable>
    );
  }
  return (
    <View
      accessibilityViewIsModal
      style={{
        position: "absolute",
        inset: 0,
        paddingLeft: safe.left,
        paddingRight: safe.right,
        paddingTop: safe.top,
        paddingBottom: safe.bottom,
        backgroundColor: "#2914489e",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Animated.View
        entering={still ? undefined : FadeInDown.duration(190)}
        style={{ width: 360 * s, height: 308 * s }}
      >
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
          <Group transform={[{ scale: s }]}>
            <RoundedRect
              x={5}
              y={53}
              width={350}
              height={254}
              r={50}
              color="#622251"
            />
            <RoundedRect
              x={5}
              y={46}
              width={350}
              height={254}
              r={50}
              color="#ffb15f"
            />
            <RoundedRect
              x={7}
              y={44}
              width={346}
              height={251}
              r={49}
              color="#fffbdc"
            />
            <RoundedRect x={13} y={50} width={334} height={239} r={43}>
              <LinearGradient
                start={vec(180, 50)}
                end={vec(180, 290)}
                colors={["#fff9e9", "#ffe8db", "#ffc0d7"]}
              />
            </RoundedRect>
            <Circle cx={180} cy={53} r={51} color="#f89655" />
            <Circle cx={180} cy={50} r={50} color="#fffae6" />
            <Group clip={Skia.RRectXY(Skia.XYWHRect(135, 5, 90, 90), 45, 45)}>
              {art ? (
                <Image
                  image={art}
                  x={180 - 1220 * 0.21}
                  y={50 - 285 * 0.21}
                  width={1672 * 0.21}
                  height={941 * 0.21}
                  fit="fill"
                />
              ) : (
                <Circle cx={180} cy={50} r={45} color="#ff9bb3" />
              )}
            </Group>
            {[108, 252].map((x) => (
              <Path
                key={x}
                path="M0 -13 Q2 -2 10 0 Q2 2 0 13 Q-2 2 -10 0 Q-2 -2 0 -13"
                transform={[{ translateX: x }, { translateY: 76 }]}
                color="#ffae36"
              />
            ))}
          </Group>
        </Canvas>
        <Text
          accessibilityRole="header"
          allowFontScaling={false}
          style={{
            position: "absolute",
            top: 102 * s,
            width: "100%",
            fontSize: 29 * s,
            lineHeight: 36 * s,
            textAlign: "center",
            fontWeight: "900",
            color: "#752354",
          }}
        >
          {guide ? "How to play" : "Paused"}
        </Text>
        {guide ? (
          <>
            <Text
              adjustsFontSizeToFit
              numberOfLines={4}
              allowFontScaling={false}
              style={{
                position: "absolute",
                top: 139 * s,
                left: 30 * s,
                width: 300 * s,
                height: 80 * s,
                fontSize: 15 * s,
                lineHeight: 19 * s,
                fontWeight: "700",
                textAlign: "center",
                color: "#65254e",
              }}
            >
              Draw a rope and tap Play to feed Nomi. Drag a ring to aim or the
              dot to bend.{" "}
              {tips[campaignIndex] || "Collect stars along the way!"}
            </Text>
            {action("resume", "Got it", help, "mint")}
          </>
        ) : (
          <>
            {action("sound", "Sound", toggleSound, sound ? "grape" : "berry")}
            {action("help", "How to play", () => setGuide(true), "grape")}
            {action("resume", "Resume", resume, "mint")}
            {action("retry", "Retry", retry, "berry")}
            {action("levels", "Levels", levels, "grape")}
          </>
        )}
      </Animated.View>
    </View>
  );
}
