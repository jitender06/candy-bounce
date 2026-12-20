type Storage = {
  multiGet: (
    keys: string[],
  ) => Promise<readonly (readonly [string, string | null])[]>;
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
};
type Records = Record<string, number>;
export type SaveState = { loaded: boolean; records: Records; warning: boolean };
function score(value: string | null) {
  return value !== null && /^[0-3]$/.test(value) ? Number(value) : -1;
}

// One queue for hydration, retries and writes. A failed read must never
// cause a lower score to replace a previously stored three-star win.
export function createScoreStorage(
  storage: Storage,
  keys: string[],
  publish: (s: SaveState) => void,
) {
  let records: Records = {},
    hydrated = false,
    ready = false;
  const dirty = new Set<string>();
  const emit = (warning: boolean) =>
    publish({ loaded: ready, records, warning });
  async function flush() {
    try {
      if (!hydrated) {
        const entries = await storage.multiGet(keys);
        const merged = { ...records };
        for (const [key, value] of entries) {
          const n = score(value);
          if (n >= 0 && keys.includes(key))
            merged[key] = Math.max(n, merged[key] ?? -1);
        }
        records = merged;
        hydrated = true;
      }
      for (const key of dirty) {
        const prior = score(await storage.getItem(key));
        const best = records[key];
        if (prior > best) records = { ...records, [key]: prior };
        if (prior < best) await storage.setItem(key, String(best));
        // Another win may have arrived during the write.
        if (records[key] <= Math.max(prior, best)) dirty.delete(key);
      }
      ready = true;
      emit(false);
    } catch {
      ready = true;
      emit(true);
    }
  }
  let pending = flush();
  function retry() {
    pending = pending.then(flush);
    return pending;
  }
  function record(key: string, value: number) {
    if (
      !keys.includes(key) ||
      !Number.isInteger(value) ||
      value < 0 ||
      value > 3
    )
      throw Error("Invalid campaign score");
    if (value > (records[key] ?? -1)) {
      records = { ...records, [key]: value };
      dirty.add(key);
      emit(ready && !hydrated);
    }
    return retry();
  }
  return { loaded: pending, retry, record };
}
