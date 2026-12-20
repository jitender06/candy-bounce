import { ValleyArt } from "../ui/CloudReveal";
import { useImage } from "@shopify/react-native-skia";
import { valleySheet } from "../game/Sky";
import { audioEnabled, stopPlayer } from "../services/replay";
import { NavigationBar } from "expo-navigation-bar";
import { AppState, Pressable, Text } from "react-native";
import { useSaveWarning, retrySave } from "../services/progress";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { loadPreferences, usePreferences } from "../services/preferences";
import { useReducedMotion } from "react-native-reanimated";
export default function Layout() {
  const { music, reduced } = usePreferences();
  const audible = usePreferences(audioEnabled);
  const system = useReducedMotion();
  const art = useImage(valleySheet);
  const warning = useSaveWarning();
  useEffect(() => {
    if (!warning) return;
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void retrySave();
    });
    return () => sub.remove();
  }, [warning]);
  useEffect(() => {
    const sync = (state: string | null) =>
      usePreferences.setState({ foreground: state === "active" });
    const subscription = AppState.addEventListener("change", sync);
    sync(AppState.currentState ?? "active");
    void setAudioModeAsync({ shouldPlayInBackground: false }).catch(
      console.warn,
    );
    void loadPreferences();
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    if (!music || !audible) return;
    let player: ReturnType<typeof createAudioPlayer> | undefined;
    try {
      player = createAudioPlayer(require("../../assets/sfx/valley.wav"));
      player.loop = true;
      player.volume = 0.36;
      player.play();
    } catch (e) {
      console.warn("Music unavailable", e);
    }
    return () => {
      if (player) stopPlayer(player);
    };
  }, [music, audible]);
  return (
    <>
      <StatusBar hidden />
      <NavigationBar hidden />
      <ValleyArt.Provider value={art}>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: reduced || system ? "none" : "fade",
            contentStyle: { backgroundColor: "#b48af4" },
          }}
        >
          {["worlds", "levels", "settings", "play", "editor"].map((name) => (
            <Stack.Screen
              key={name}
              name={name}
              options={{
                presentation: "transparentModal",
                animation: "none",
                contentStyle: { backgroundColor: "transparent" },
              }}
            />
          ))}
        </Stack>
      </ValleyArt.Provider>
      {warning && (
        <Pressable
          accessibilityRole="button"
          onPress={() => void retrySave()}
          style={{
            position: "absolute",
            bottom: 8,
            alignSelf: "center",
            backgroundColor: "#532453",
            borderRadius: 16,
            padding: 10,
          }}
        >
          <Text style={{ color: "white", fontWeight: "700" }}>
            Progress may be unsaved. Tap to retry.
          </Text>
        </Pressable>
      )}
    </>
  );
}
