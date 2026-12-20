import { View, type GestureResponderEvent } from "react-native";
import { Canvas, Group, Circle, Path } from "@shopify/react-native-skia";
import { useState } from "react";
import { initial } from "../game/flight";
import { viewport, type Point } from "../game/level";
import { Sky, type Artwork } from "../game/Sky";
import { distance } from "../game/rope";
import { Scene } from "../ui/Scene";
import { moveObject, type Draft } from "./model";
const grid = Array.from(
  { length: 16 },
  (_, i) => "M" + i * 50 + " 0v450" + (i < 10 ? "M0 " + i * 50 + "h800" : ""),
).join("");
type Props = Artwork & {
  draft: Draft;
  width: number;
  height: number;
  selected: number;
  pick: (i: number) => void;
  change: (d: Draft) => void;
  trace: Point[];
  snap: boolean;
  bad: boolean;
};
export function Board({
  draft,
  width,
  height,
  selected,
  pick,
  change,
  trace,
  snap,
  bad,
  art,
  clock,
}: Props) {
  const { s, left, top, toWorld } = viewport(width, height);
  const [drag, setDrag] = useState<{
    id: number;
    dx: number;
    dy: number;
    pos: Point;
  } | null>(null);
  const level = drag ? moveObject(draft.level, drag.id, drag.pos) : draft.level;
  const points = [
    level.start,
    level.mouth,
    ...level.stars,
    ...(level.obstacles ?? []),
  ];
  const current = points[selected];
  function touch(e: GestureResponderEvent) {
    return toWorld(e.nativeEvent.locationX, e.nativeEvent.locationY);
  }
  function begin(e: GestureResponderEvent) {
    const p = touch(e);
    let id = -1,
      best = Infinity;
    points.forEach((q, i) => {
      const dist =
        i === 1 ? distance(p, { x: q.x + 47, y: q.y }) : distance(q, p);
      if (
        dist < best &&
        dist <=
          (i === 1
            ? 75
            : i < 5
              ? 36
              : (level.obstacles?.[i - 5]?.radius ?? 30) + 10)
      ) {
        best = dist;
        id = i;
      }
    });
    if (id < 0) return;
    pick(id);
    const pos = points[id];
    setDrag({ id, dx: pos.x - p.x, dy: pos.y - p.y, pos });
  }
  function move(e: GestureResponderEvent, end = false) {
    if (!drag) return;
    const p = touch(e),
      unit = snap ? 10 : 1;
    const pos = {
      x: Math.round((p.x + drag.dx) / unit) * unit,
      y: Math.round((p.y + drag.dy) / unit) * unit,
    };
    if (end) {
      if (distance(pos, draftPoint(drag.id)) > 0)
        change({ ...draft, level: moveObject(draft.level, drag.id, pos) });
      setDrag(null);
    } else setDrag({ ...drag, pos });
  }
  function draftPoint(i: number) {
    const l = draft.level;
    return [l.start, l.mouth, ...l.stars, ...(l.obstacles ?? [])][i];
  }
  return (
    <View
      style={{ width, height, overflow: "hidden", backgroundColor: "#372450" }}
    >
      <View pointerEvents="none" style={{ position: "absolute", inset: 0 }}>
        <Sky
          {...{ width, height, s, left, top, art, clock }}
          mouth={level.mouth}
        />
        <View style={{ position: "absolute", inset: 0 }}>
          <Scene
            {...{ s, left, top, level, art, clock }}
            paused
            f={initial(level)}
            ropes={draft.solution}
            draftIndex={-1}
            bad={false}
          />
        </View>
        <Canvas style={{ position: "absolute", width, height }}>
          <Group
            transform={[
              { translateX: left },
              { translateY: top },
              { scale: s },
            ]}
          >
            {snap && (
              <Path
                path={grid}
                style="stroke"
                strokeWidth={1}
                color="#ffffff55"
              />
            )}
            <Path
              path="M0 0H800V450H0Z"
              style="stroke"
              strokeWidth={3}
              color="#fffad7aa"
            />
            {!drag &&
              trace.map((p, i) => (
                <Circle key={i} cx={p.x} cy={p.y} r={3} color="#512569aa" />
              ))}
            {current && (
              <Circle
                cx={current.x}
                cy={current.y}
                r={
                  selected >= 5
                    ? (level.obstacles?.[selected - 5]?.radius ?? 30) + 5
                    : 29
                }
                style="stroke"
                strokeWidth={3}
                color={bad ? "#ea2256" : "#fffbe5"}
              />
            )}
          </Group>
        </Canvas>
      </View>
      <View
        style={{ position: "absolute", inset: 0 }}
        onStartShouldSetResponder={() => true}
        onResponderGrant={begin}
        onResponderMove={move}
        onResponderRelease={(e) => move(e, true)}
        onResponderTerminate={() => setDrag(null)}
      />
    </View>
  );
}
