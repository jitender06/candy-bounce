import Storage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { progress, campaignLevels } from "../game/valleyLevels";
import { createScoreStorage, type SaveState } from "./scoreStorage";
const store = create<SaveState>(() => ({
  loaded: false,
  records: {},
  warning: false,
}));
const scores = createScoreStorage(
  Storage,
  campaignLevels.map((l) => l.id),
  (s) => store.setState(s),
);
export function useCampaign() {
  const { loaded, records } = store();
  return { loaded, ...progress(records) };
}
export function useSaveWarning() {
  return store((s) => s.warning);
}
export const retrySave = scores.retry;
export const record = scores.record;
export async function readBest(key: string) {
  await scores.loaded;
  return store.getState().records[key] ?? -1;
}
