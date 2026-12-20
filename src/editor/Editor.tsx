import { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
  BackHandler,
  useWindowDimensions,
} from "react-native";
import { router, Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Storage from "@react-native-async-storage/async-storage";
import { useValleyArt } from "../ui/CloudReveal";
import { useValleyClock } from "../game/Sky";
import type { Level, Obstacle, Point, Rope } from "../game/level";
import { GameScreen } from "../ui/GameScreen";
import { Board } from "./Board";
import {
  example,
  addObstacle,
  issue,
  parseDraft,
  ropeIssue,
  verify,
  moveObject,
  type Draft,
} from "./model";

const key = "editor:v1";
const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 5 },
  label: { color: "#fff4d7", fontWeight: "800", fontSize: 13 },
  muted: { color: "#d8bee9", fontSize: 12 },
  group: { gap: 7, padding: 10, backgroundColor: "#39204c", borderRadius: 14 },
  input: {
    color: "white",
    padding: 8,
    backgroundColor: "#24152f",
    borderRadius: 9,
    fontSize: 14,
  },
});
function Tool({
  name,
  run,
  primary = false,
  disabled = false,
}: {
  name: string;
  run: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={run}
      style={({ pressed }) => ({
        minHeight: 34,
        paddingHorizontal: 9,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 11,
        backgroundColor: primary ? "#51e6d2" : "#623782",
        opacity: disabled ? 0.38 : pressed ? 0.65 : 1,
      })}
    >
      <Text
        allowFontScaling={false}
        style={[styles.label, primary && { color: "#271237" }]}
      >
        {name}
      </Text>
    </Pressable>
  );
}
function Step({
  label,
  value,
  step = 1,
  min,
  max,
  set,
}: {
  label: string;
  value: number;
  step?: number;
  min: number;
  max: number;
  set: (v: number) => void;
}) {
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { flex: 1 }]}>
        {label} {value}
      </Text>
      <Tool
        name="−"
        disabled={value <= min}
        run={() => set(Math.max(min, Number((value - step).toFixed(3))))}
      />
      <Tool
        name="+"
        disabled={value >= max}
        run={() => set(Math.min(max, Number((value + step).toFixed(3))))}
      />
    </View>
  );
}
function fresh(d: Draft): Draft {
  return { ...d, level: { ...d.level, id: "draft-" + Date.now() } };
}
export default function Editor({ onReady }: { onReady: () => void }) {
  const { width, height } = useWindowDimensions(),
    insets = useSafeAreaInsets();
  const panel = Math.max(202, Math.min(254, width * 0.29)),
    w = width - insets.left - insets.right - panel - 15,
    h = height - insets.top - insets.bottom - 92;
  const art = useValleyArt();
  const clock = useValleyClock(true);
  const [draft, setDraft] = useState(() => fresh(example));
  const [past, history] = useState<Draft[]>([]),
    [future, redo] = useState<Draft[]>([]);
  const [saved, setSaved] = useState<Draft[]>([]),
    [loaded, ready] = useState(false);
  const [busy, saving] = useState(false),
    [modal, open] = useState<"library" | "json" | null>(null);
  const [json, write] = useState(""),
    [status, notice] = useState("Drag an object to position it.");
  const [snap, setSnap] = useState(false),
    [trace, showTrace] = useState(false);
  const [selected, pick] = useState(0),
    [test, play] = useState<"test" | "replay" | null>(null);
  const { level: l, solution } = draft;
  const objects = l.obstacles ?? [],
    item = objects[selected - 5];
  const point = [l.start, l.mouth, ...l.stars, ...objects][selected];
  const error = issue(l),
    invalid = ropeIssue(l, solution);
  const result = useMemo(() => {
    const points: Point[] = [];
    return { ...verify(draft, points), points };
  }, [draft]);
  const dirty = !saved.some((d) => d === draft);
  useEffect(() => {
    Storage.getItem(key)
      .then((raw) => {
        if (raw) {
          const values = JSON.parse(raw);
          if (!Array.isArray(values)) throw Error("Invalid library");
          setSaved(values.map((d) => parseDraft(JSON.stringify(d))));
        }
        ready(true);
      })
      .catch(() => notice("Library unavailable. Use JSON to back up edits."));
  }, []);
  function change(next: Draft) {
    history([...past.slice(-59), draft]);
    redo([]);
    setDraft(next);
    notice("Unsaved changes");
  }
  function patch(values: Partial<Level>) {
    change({ ...draft, level: { ...l, ...values } });
  }
  function obstacle(values: Partial<Obstacle>) {
    const next = { ...item, ...values } as Obstacle;
    patch({
      obstacles: objects.map((o, i) => (i === selected - 5 ? next : o)),
    });
  }
  function add(kind: Obstacle["kind"]) {
    if (objects.length >= 16) return;
    const updated = addObstacle(l, kind);
    if (updated === l) {
      notice("Gates need two slots and only one pair is allowed.");
      return;
    }
    patch(updated);
    pick(5 + objects.length);
  }
  function load(next: Draft) {
    setDraft(next);
    history([]);
    redo([]);
    pick(0);
    open(null);
    notice("Drag an object to position it.");
  }
  async function save() {
    const library = [draft, ...saved.filter((d) => d.level.id !== l.id)];
    saving(true);
    try {
      await Storage.setItem(key, JSON.stringify(library));
      setSaved(library);
      notice("Saved on this device");
    } catch {
      notice("Could not save. Export JSON instead.");
    } finally {
      saving(false);
    }
  }
  function confirm(run: () => void) {
    if (!warn) return run();
    Alert.alert(
      "Leave unsaved edits?",
      "Save this draft first to keep your changes.",
      [{ text: "Cancel" }, { text: "Discard", onPress: run }],
    );
  }
  const warn = dirty && (past.length > 0 || future.length > 0);
  useEffect(() => {
    if (test || !warn) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      Alert.alert(
        "Discard changes?",
        "Your current edits have not been saved.",
        [
          { text: "Keep editing", style: "cancel" },
          {
            text: "Discard",
            style: "destructive",
            onPress: () => router.dismissTo("/"),
          },
        ],
      );
      return true;
    });
    return () => sub.remove();
  }, [test, warn]);
  function done(ropes: Rope[]) {
    if (JSON.stringify(ropes) !== JSON.stringify(solution))
      change({ ...draft, solution: ropes });
    play(null);
    showTrace(true);
  }
  if (!art) return null;
  if (test)
    return (
      <GameScreen
        level={l}
        preview={{
          ropes: invalid ? [] : solution,
          replay: test === "replay",
          exit: done,
        }}
      />
    );
  const props = { min: 0 };
  return (
    <View
      onLayout={onReady}
      style={{
        flex: 1,
        backgroundColor: "#20142e",
        paddingLeft: insets.left + 5,
        paddingRight: insets.right + 5,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      <Stack.Screen options={{ gestureEnabled: false }} />
      <ScrollView
        horizontal
        style={{ height: 46, flexGrow: 0 }}
        contentContainerStyle={styles.row}
        keyboardShouldPersistTaps="handled"
      >
        <Tool name="Home" run={() => confirm(() => router.dismissTo("/"))} />
        <Tool name="Library" run={() => open("library")} />
        <Tool
          name={dirty ? "Save •" : "Saved"}
          disabled={!loaded || busy || !!error || !!invalid || !dirty}
          run={save}
        />
        <Tool
          name="JSON"
          run={() => {
            write(JSON.stringify(draft));
            open("json");
          }}
        />
        <Tool
          name="Undo"
          disabled={!past.length}
          run={() => {
            setDraft(past[past.length - 1]);
            history(past.slice(0, -1));
            redo([...future, draft]);
            pick(0);
          }}
        />
        <Tool
          name="Redo"
          disabled={!future.length}
          run={() => {
            setDraft(future[future.length - 1]);
            redo(future.slice(0, -1));
            history([...past, draft]);
            pick(0);
          }}
        />
        <Tool name={snap ? "Snap 10" : "Snap off"} run={() => setSnap(!snap)} />
        <Tool
          name={trace ? "Hide path" : "Verify"}
          run={() => showTrace(!trace)}
        />
      </ScrollView>
      <View style={{ ...styles.row, height: h }}>
        <Board
          {...{ art, clock, draft, selected, pick, change, snap }}
          width={w}
          height={h}
          trace={trace ? result.points : []}
          bad={!!error}
        />
        <ScrollView
          style={{ width: panel, height: h }}
          contentContainerStyle={{ gap: 7, paddingBottom: 12 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.group}>
            <TextInput
              style={styles.input}
              value={l.title}
              placeholder="Level title"
              placeholderTextColor="#ceb7d4"
              maxLength={32}
              onChangeText={(title) => patch({ title })}
            />
            <View style={{ ...styles.row, flexWrap: "wrap" }}>
              <Tool name="+ Gates" run={() => add("entry")} />
              <Tool name="+ Moon" run={() => add("moon")} />
              <Tool name="+ Ice" run={() => add("ice")} />
              <Tool name="+ Flake" run={() => add("flake")} />
              <Tool name="+ Bubble" run={() => add("bubble")} />
              <Tool name="+ Shell" run={() => add("shell")} />
              <Tool name="+ Berry" run={() => add("spring")} />
              <Tool name="+ Honey" run={() => add("honey")} />
              <Tool name="+ Rock" run={() => add("rock")} />
              <Tool name="+ Fan" run={() => add("fan")} />
            </View>
            <View style={{ ...styles.row, flexWrap: "wrap" }}>
              {[
                "Candy",
                "Nomi",
                "★1",
                "★2",
                "★3",
                ...objects.map((o, i) => o.kind + " " + (i + 1)),
              ].map((name, i) => (
                <Tool
                  key={i}
                  name={name}
                  primary={i === selected}
                  run={() => pick(i)}
                />
              ))}
            </View>
            {point &&
              (["x", "y"] as const).map((axis) => (
                <Step
                  key={axis}
                  label={axis.toUpperCase()}
                  value={point[axis]}
                  {...props}
                  max={axis === "x" ? 800 : 450}
                  set={(n) =>
                    change({
                      ...draft,
                      level: moveObject(l, selected, { ...point, [axis]: n }),
                    })
                  }
                />
              ))}
            {item && (
              <>
                <Step
                  label="Radius"
                  min={18}
                  max={80}
                  step={2}
                  value={item.radius}
                  set={(radius) => obstacle({ radius })}
                />
                {item.kind === "fan" && (
                  <>
                    <View style={{ ...styles.row, flexWrap: "wrap" }}>
                      {(["up", "left", "right", "down"] as const).map(
                        (direction) => (
                          <Tool
                            key={direction}
                            primary={item.direction === direction}
                            name={direction}
                            run={() => obstacle({ direction })}
                          />
                        ),
                      )}
                    </View>
                    <Step
                      label="Wind"
                      min={100}
                      max={3000}
                      step={100}
                      value={item.strength}
                      set={(strength) => obstacle({ strength })}
                    />
                    <Step
                      label="Range"
                      min={40}
                      max={500}
                      step={10}
                      value={item.reach}
                      set={(reach) => obstacle({ reach })}
                    />
                  </>
                )}
                <Tool
                  name="Delete obstacle"
                  run={() => {
                    patch({
                      obstacles: objects.filter((o, i) =>
                        item.kind === "entry" || item.kind === "exit"
                          ? o.kind !== "entry" && o.kind !== "exit"
                          : i !== selected - 5,
                      ),
                    });
                    pick(0);
                  }}
                />
              </>
            )}
          </View>
          <View style={styles.group}>
            <Step
              label="Ropes"
              min={1}
              max={3}
              value={l.ropeCount}
              set={(ropeCount) => patch({ ropeCount })}
            />
            <Step
              label="Length"
              min={60}
              max={600}
              step={10}
              value={l.maxLength}
              set={(maxLength) => patch({ maxLength })}
            />
            <Step
              label="Gravity"
              min={100}
              max={1800}
              step={50}
              value={l.gravity ?? 850}
              set={(gravity) => patch({ gravity })}
            />
            <Step
              label="Elasticity"
              min={0.3}
              max={1}
              step={0.01}
              value={l.elasticity ?? 0.98}
              set={(elasticity) => patch({ elasticity })}
            />
            <Tool
              name="Clear ropes"
              disabled={!solution.length}
              run={() => change({ ...draft, solution: [] })}
            />
            <Text style={styles.muted}>
              Test to draw ropes. Tap Edit to keep the setup. Verify shows the
              flight path.
            </Text>
          </View>
        </ScrollView>
      </View>
      <View style={{ ...styles.row, height: 46 }}>
        <Text
          numberOfLines={2}
          style={[
            styles.label,
            {
              flex: 1,
              color:
                error || invalid
                  ? "#ffadb9"
                  : result.perfect
                    ? "#74fce2"
                    : "#fff4d7",
            },
          ]}
        >
          {error ||
            invalid ||
            (trace || result.perfect ? result.message + "  ·  " : "") + status}
        </Text>
        <Tool
          name="Replay"
          disabled={!!error || !!invalid}
          run={() => play("replay")}
        />
        <Tool
          name={invalid ? "Test empty" : "Test"}
          disabled={!!error}
          primary
          run={() => play("test")}
        />
      </View>
      <Modal
        visible={!!modal}
        transparent
        onRequestClose={() => open(null)}
        supportedOrientations={["landscape"]}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#1c102de8",
            paddingHorizontal: width * 0.12,
            paddingVertical: height * 0.08,
          }}
        >
          <View style={{ ...styles.row, marginBottom: 10 }}>
            <Tool name="Close" run={() => open(null)} />
            {modal === "library" ? (
              <>
                <Tool
                  name="New"
                  run={() =>
                    confirm(() =>
                      load(
                        fresh({
                          level: { ...example.level, title: "New puzzle" },
                          solution: [],
                        }),
                      ),
                    )
                  }
                />
                <Tool
                  name="Duplicate"
                  run={() =>
                    load(
                      fresh({
                        ...draft,
                        level: { ...l, title: l.title.slice(0, 26) + " copy" },
                      }),
                    )
                  }
                />
              </>
            ) : (
              <Tool
                name="Import as copy"
                run={() => {
                  try {
                    const next = fresh(parseDraft(json));
                    confirm(() => load(next));
                  } catch (e) {
                    Alert.alert("Invalid draft", String(e));
                  }
                }}
              />
            )}
          </View>
          {modal === "library" ? (
            <ScrollView contentContainerStyle={{ gap: 8 }}>
              <Text style={styles.label}>
                Device library · {saved.length} saved
              </Text>
              {saved.map((d) => (
                <Tool
                  key={d.level.id}
                  name={d.level.title + "   ·   " + verify(d).message}
                  run={() => confirm(() => load(d))}
                />
              ))}
            </ScrollView>
          ) : (
            <>
              <Text style={styles.label}>
                Select all and copy to export, or paste a draft to import.
              </Text>
              <TextInput
                multiline
                selectTextOnFocus
                autoCapitalize="none"
                autoCorrect={false}
                style={{ ...styles.input, flex: 1, textAlignVertical: "top" }}
                value={json}
                onChangeText={write}
              />
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}
