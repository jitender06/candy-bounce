import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { StyleSheet, View } from "react-native";
import {
  Canvas,
  ImageShader,
  Rect,
  Shader,
  Skia,
  type SkImage,
} from "@shopify/react-native-skia";
import {
  cancelAnimation,
  Easing,
  runOnJS,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { cloudShader } from "../game/cloudShader";
import { useScreenBounds } from "./useScreenBounds";
import { useStill } from "./useStill";

export const ValleyArt = createContext<SkImage | null>(null);
export const useValleyArt = () => useContext(ValleyArt);
export const cloudEffect = Skia.RuntimeEffect.Make(cloudShader);
export function CloudReveal({
  children,
  covered = false,
}: {
  children: (ready: () => void) => ReactNode;
  covered?: boolean;
}) {
  const { width, height, onLayout } = useScreenBounds();
  const art = useValleyArt();
  const [ready, setReady] = useState(false);
  const [midpoint, setMidpoint] = useState(covered);
  const still = useStill();
  const [finished, setFinished] = useState(still || !cloudEffect);
  const progress = useSharedValue(covered ? 0.5 : 0);
  const uniforms = useDerivedValue(() => ({
    size: [width, height],
    progress: progress.value,
  }));
  // Swap full-size screens under the opaque part of the cloud sweep.
  // Moving the destination independently can expose the previous route.
  const visible = ready && (finished || midpoint);
  useEffect(() => {
    if (!art || finished || midpoint) return;
    progress.set(
      withTiming(
        0.5,
        { duration: still ? 0 : 425, easing: Easing.inOut(Easing.quad) },
        (done) => {
          if (done) runOnJS(setMidpoint)(true);
        },
      ),
    );
    return () => cancelAnimation(progress);
  }, [art, finished, midpoint, progress, still]);
  useEffect(() => {
    if (!midpoint || !ready || finished) return;

    // Give the native view and the Skia canvas a full frame to commit together.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() =>
        progress.set(
          withTiming(
            1,
            {
              duration: still ? 0 : 535,
              easing: Easing.inOut(Easing.quad),
            },
            (done) => {
              if (done) runOnJS(setFinished)(true);
            },
          ),
        ),
      );
    });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimation(progress);
    };
  }, [ready, midpoint, finished, progress, still]);
  return (
    <View onLayout={onLayout} style={{ flex: 1, overflow: "hidden" }}>
      <View
        pointerEvents={finished ? "auto" : "none"}
        style={[
          StyleSheet.absoluteFill,
          { opacity: visible ? 1 : 0, backgroundColor: "#ffdfec" },
        ]}
      >
        {children(() => setReady(true))}
      </View>
      {art && !finished && cloudEffect && (
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
          <Rect x={-1} y={-1} width={width + 2} height={height + 2}>
            <Shader source={cloudEffect} uniforms={uniforms}>
              <ImageShader image={art} tx="clamp" ty="clamp" />
            </Shader>
          </Rect>
        </Canvas>
      )}
    </View>
  );
}
