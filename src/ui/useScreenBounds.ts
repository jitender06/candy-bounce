import { useCallback, useState } from "react";
import { useWindowDimensions, type LayoutChangeEvent } from "react-native";

// Immersive Android windows can be wider than the dimensions reported at mount.
export function useScreenBounds() {
  const initial = useWindowDimensions();
  const [bounds, setBounds] = useState<{ width: number; height: number }>();
  const onLayout = useCallback(
    ({
      nativeEvent: {
        layout: { width, height },
      },
    }: LayoutChangeEvent) => {
      if (width > 0 && height > 0)
        setBounds((old) =>
          old?.width === width && old.height === height
            ? old
            : { width, height },
        );
    },
    [],
  );
  const { width, height } = bounds ?? initial;
  return { width, height, onLayout };
}
