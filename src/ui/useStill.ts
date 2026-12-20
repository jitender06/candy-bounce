import { useReducedMotion } from "react-native-reanimated";
import { usePreferences } from "../services/preferences";
export function useStill() {
  const reduced = usePreferences((p) => p.reduced);
  return useReducedMotion() || reduced;
}
