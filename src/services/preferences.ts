import { AccessibilityInfo, AppState } from "react-native";
import Storage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
const keys = {
  sound: "candy-bounce:sfx",
  music: "candy-bounce:music",
  vibration: "candy-bounce:vibration",
  reduced: "candy-bounce:reduced",
};
export type Setting = keyof typeof keys;
type Preferences = Record<Setting, boolean> & {
  foreground: boolean;
  loaded: boolean;
  setSetting: (key: Setting, value: boolean) => void;
  toggle: (key: Setting) => void;
};
export const usePreferences = create<Preferences>((set, get) => ({
  sound: true,
  music: false,
  vibration: true,
  reduced: false,
  foreground: AppState.currentState === "active",
  loaded: false,
  toggle(key) {
    get().setSetting(key, !get()[key]);
  },
  setSetting(key, value) {
    if (get()[key] === value) return;
    set({ [key]: value });
    void Storage.setItem(keys[key], value ? "on" : "off").catch(console.warn);
  },
}));
export async function loadPreferences() {
  try {
    const [pairs, systemReduced] = await Promise.all([
      Storage.multiGet(Object.values(keys)),
      AccessibilityInfo.isReduceMotionEnabled().catch(() => false),
    ]);
    const values = Object.fromEntries(pairs);
    usePreferences.setState({
      sound: values[keys.sound] !== "off",
      music: values[keys.music] === "on",
      vibration: values[keys.vibration] !== "off",
      reduced:
        values[keys.reduced] == null
          ? systemReduced
          : values[keys.reduced] === "on",
    });
  } catch (e) {
    console.warn(e);
  } finally {
    usePreferences.setState({ loaded: true });
  }
}
