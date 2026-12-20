import { Launch } from "../ui/Launch";
import {
  Canvas,
  ImageShader,
  Rect,
  Shader,
  Skia,
  useImage,
} from "@shopify/react-native-skia";
import { menuShader } from "../game/menuShader";
import { menuLayout, menuLinks as links } from "../game/layout";
import { useCallback, useEffect, useState } from "react";
import {
  Image,
  Pressable,
  View,
  useWindowDimensions,
  StyleSheet,
} from "react-native";
import { router, useIsFocused } from "expo-router";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  useReducedMotion,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePreferences } from "../services/preferences";
import { Lettering } from "../ui/Controls";

const home = require("../../assets/main-menu.png");
const effect = Skia.RuntimeEffect.Make(menuShader);

export default function Home() {
  const windowSize = useWindowDimensions();
  const [bounds, measure] = useState<{ width: number; height: number }>();
  const { width, height } = bounds ?? windowSize;
  const insets = useSafeAreaInsets();
  // const side = Math.max(insets.left, insets.right);
  const { s, left, right, top, buttons } = menuLayout(width, height, insets);
  const [failed, setFailed] = useState(false);
  const art = useImage(home, () => setFailed(true));
  const [launching, setLaunching] = useState(true);
  const finishLaunch = useCallback(() => setLaunching(false), []);
  const loaded = !!art && !launching;

  const { reduced } = usePreferences();
  const focused = useIsFocused();
  const sparkle = useSharedValue(0);
  const animated = useAnimatedStyle(() => ({
    opacity: sparkle.value,
    transform: [{ scale: 0.35 + sparkle.value }],
  }));
  const still = useReducedMotion() || reduced;
  useEffect(() => {
    if (still || !focused || !loaded) {
      sparkle.set(0);
      return;
    }
    sparkle.set(withRepeat(withTiming(1, { duration: 1350 }), -1, true));
  }, [focused, still, loaded, sparkle]);

  if (failed || !effect)
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#75329c",
          justifyContent: "center",
          alignItems: "center",
          gap: 14,
        }}
      >
        <Lettering label="Candy Bounce" size={32} />
        {links.map(([label, to]) => (
          <Pressable
            accessibilityRole="button"
            key={label}
            style={{ padding: 10 }}
            onPress={() => router.navigate(to)}
          >
            <Lettering label={label} size={23} />
          </Pressable>
        ))}
      </View>
    );
  return (
    <View
      style={{ flex: 1, overflow: "hidden" }}
      onLayout={({ nativeEvent: { layout } }) => {
        if (layout.width > 0 && layout.height > 0)
          measure({ width: layout.width, height: layout.height });
      }}
    >
      {!launching && (
        <Image
          source={home}
          resizeMode="cover"
          fadeDuration={0}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View style={StyleSheet.absoluteFill}>
        {art && (
          <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Rect x={0} y={0} width={width} height={height}>
              <Shader
                source={effect}
                uniforms={{ frame: [left, right, top, s] }}
              >
                <ImageShader image={art} tx="clamp" ty="clamp" />
              </Shader>
            </Rect>
          </Canvas>
        )}
        <Animated.Text
          pointerEvents="none"
          allowFontScaling={false}
          style={[
            {
              position: "absolute",
              left: right + 915 * s,
              top: top + 484 * s,
              width: 90 * s,
              lineHeight: 110 * s,
              fontSize: 91 * s,
              textAlign: "center",
              color: "#fffee7",
              textShadowColor: "#ffcd44",
              textShadowRadius: 10,
            },
            animated,
          ]}
        >
          ✦
        </Animated.Text>
        {loaded &&
          buttons.map(({ label, to, left: x, top: y, width: w, height: h }) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={() => router.navigate(to)}
              style={({ pressed }) => ({
                position: "absolute",
                left: x,
                top: y,
                width: w,
                height: h,
                borderRadius: h / 2,
                backgroundColor: pressed ? "#fff5ca55" : "transparent",
              })}
            />
          ))}
      </View>
      {launching && (
        <Launch
          art={art}
          width={width}
          height={height}
          still={still}
          finish={finishLaunch}
        />
      )}
      {/* Temporarily hidden for screenshots. */}
      {/* __DEV__ && loaded && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open level editor"
          onPress={() => router.navigate("/editor")}
          style={{
            position: "absolute",
            bottom: Math.max(9, insets.bottom),
            right: side + 18,
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 20,
            backgroundColor: "#50215beb",
            borderWidth: 1,
            borderColor: "#ffedbf",
          }}
        >
          <Lettering label="Editor" size={15} />
        </Pressable>
      ) */}
    </View>
  );
}
