import {
  useSharedValue,
  useDerivedValue,
  withTiming,
  cancelAnimation,
} from "react-native-reanimated";
import { cloudEffect, useValleyArt } from "./CloudReveal";
import { useEffect, useState } from "react";
import { Animated, Easing, StyleSheet, Image } from "react-native";
import {
  Canvas,
  Circle,
  Shader,
  ImageShader,
  Rect,
  type SkImage,
} from "@shopify/react-native-skia";

const sky = "#b48af4";

export function Launch({
  art,
  width,
  height,
  still,
  finish,
}: {
  art: SkImage | null;
  width: number;
  height: number;
  still: boolean;
  finish: () => void;
}) {
  const clouds = useValleyArt();
  const lift = useSharedValue(0.44);
  const uniforms = useDerivedValue(() => ({
    size: [width, height],
    progress: lift.value,
  }));
  useEffect(() => {
    if (!clouds || still) return;
    lift.set(withTiming(0.56, { duration: 920 }));
    return () => cancelAnimation(lift);
  }, [clouds, lift, still]);
  const [opacity] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!art) return;
    if (still) {
      finish();
      return;
    }
    const fade = Animated.timing(opacity, {
      toValue: 0,
      delay: 650,
      duration: 300,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    });
    fade.start(({ finished }) => {
      if (finished) finish();
    });
    return () => fade.stop();
  }, [art, still, finish, opacity]);
  const s = Math.min(width / 1000, height / 600);
  return (
    <Animated.View
      accessibilityLabel="Candy Bounce"
      accessible
      style={[StyleSheet.absoluteFill, { backgroundColor: sky, opacity }]}
    >
      <Canvas style={StyleSheet.absoluteFill}>
        {clouds && cloudEffect && (
          <Rect x={0} y={0} width={width} height={height}>
            <Shader source={cloudEffect} uniforms={uniforms}>
              <ImageShader image={clouds} tx="clamp" ty="clamp" />
            </Shader>
          </Rect>
        )}
        {Array.from({ length: 24 }, (_, i) => (
          <Circle
            key={i}
            cx={(width * ((i * 37 + 5) % 101)) / 101}
            cy={(height * ((i * 61 + 7) % 97)) / 97}
            r={((i % 4) + 1) * s}
            color="#fff9daac"
          />
        ))}
      </Canvas>
      <Image
        source={require("../../assets/candy-bounce-logo.png")}
        resizeMode="contain"
        fadeDuration={0}
        style={{ width: "80%", height: "80%", alignSelf: "center", top: "10%" }}
      />
    </Animated.View>
  );
}
