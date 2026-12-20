import { inWind } from "../game/obstacles";
import { useScreenBounds } from "./useScreenBounds";
import { GestureGuide } from "./GestureGuide";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { screenLayout } from "../game/layout";
import { useStill } from "./useStill";
import { HintButton, HintPointer, RopeHint } from "./Hint";
import { useFocusEffect, useIsFocused, useNavigation } from "expo-router";
import { usePreferences } from "../services/preferences";
import { Button, Lettering, Counter, Stars, Result } from "./Controls";
import { useSounds, useBreeze } from "../services/useSounds";
import { lesson } from "../game/feedback";
import Storage from "@react-native-async-storage/async-storage";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useValleyArt } from "../ui/CloudReveal";
import React, { useState, useEffect } from "react";
import {
  BackHandler,
  AppState,
  View,
  Text,
  Pressable,
  GestureResponderEvent,
} from "react-native";
import * as Haptics from "expo-haptics";
import { Sky, useValleyClock } from "../game/Sky";
import { Scene } from "./Scene";
import { count } from "../game/engine";
import { useGame } from "../game/useGame";
import {
  valid,
  distance,
  grip,
  fitStroke,
  adjust,
  lengthOf,
  type Grip,
} from "../game/rope";
import { Point, Rope, Level } from "../game/level";
export function GameScreen({
  level,
  campaignIndex = 0,
  preview,
  onReady,
}: {
  onReady?: () => void;
  level: Level;
  campaignIndex?: number;
  preview?: { ropes: Rope[]; replay: boolean; exit: (ropes: Rope[]) => void };
}) {
  const { width, height, onLayout } = useScreenBounds(),
    insets = useSafeAreaInsets(),
    { left, top, s, toWorld, safeWidth } = screenLayout(width, height, insets);
  const { game, dispatch, retry, best, fps } = useGame(level, preview);
  const { f, ropes, paused } = game,
    { maxLength } = level;
  const art = useValleyArt();
  const focused = useIsFocused();
  const clock = useValleyClock(paused || !focused);
  const navigation = useNavigation();
  const still = useStill();
  const [draft, draw] = useState<Rope | null>(null);
  const [debug, toggle] = useState(false);
  function cancelDrag() {
    setDrag(null);
    draw(null);
  }
  function pause(on: boolean) {
    cancelDrag();
    dispatch({ type: on ? "pause" : "resume" });
  }
  const [hint, tutorial] = useState<boolean | null>(null),
    [showHint, setShowHint] = useState(false);
  const introductory = !preview && level.id === "first-bite";
  const sounds = useSounds(
    count(f.mask),
    game.bounces,
    f.status === "won",
    paused,
    f.contact,
    level.obstacles,
  );
  useBreeze(
    sounds.enabled &&
      focused &&
      !paused &&
      !preview &&
      f.status !== "won" &&
      !!level.obstacles?.some((o) => o.kind === "fan"),
    f.status === "fly" && !!level.obstacles?.some((o) => inWind(f, o)),
  );
  const tutorialKey = introductory ? level.id + ":tutorial" : "";
  useEffect(() => {
    if (!tutorialKey) return;
    let live = true;
    Storage.getItem(tutorialKey)
      .then((v) => {
        if (live) tutorial((old) => old ?? v !== "done");
      })
      .catch(() => {
        if (live) tutorial(true);
      });
    return () => {
      live = false;
    };
  }, [tutorialKey]);
  function dismiss() {
    tutorial(false);
    if (tutorialKey)
      void Storage.setItem(tutorialKey, "done").catch(console.warn);
  }
  useEffect(() => {
    if (tutorialKey && f.status === "won")
      void Storage.setItem(tutorialKey, "done").catch(console.warn);
  }, [f.status, tutorialKey]);
  const [finger, track] = useState<Point>();
  const [drag, setDrag] = useState<{
    p: Point;
    mode: Grip | "new";
    index: number;
    points: Point[];
    r: Rope | null;
  } | null>(null);
  const ready = f.status === "ready",
    won = f.status === "won";
  const [selected, select] = useState(0);
  const visible =
    draft && drag
      ? [...ropes.slice(0, drag.index), draft, ...ropes.slice(drag.index + 1)]
      : ropes;

  const active = Math.min(selected, ropes.length - 1);

  useEffect(() => {
    const unsubscribe = navigation.addListener("blur", () => {
      setDrag(null);
      draw(null);
      dispatch({ type: "pause" });
    });
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        cancelDrag();
        dispatch({ type: "pause" });
      }
    });
    return () => {
      unsubscribe();
      sub.remove();
    };
  }, [dispatch, navigation]);

  useFocusEffect(
    React.useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        if (preview) {
          preview.exit(ropes);
          return true;
        }
        if (won) return false;
        setDrag(null);
        draw(null);
        dispatch({ type: paused ? "resume" : "pause" });
        return true;
      });
      return () => sub.remove();
    }, [dispatch, paused, won, preview, ropes]),
  );
  function point(e: GestureResponderEvent) {
    return toWorld(e.nativeEvent.pageX, e.nativeEvent.pageY);
  }
  function begin(e: GestureResponderEvent) {
    const p = point(e);
    let index = ropes.findIndex((r) => grip(r, p) !== null);
    if (index === -1) index = ropes.length;
    if (index >= level.ropeCount) return;
    const r = ropes[index] ?? null;
    const mode = r ? grip(r, p) : "new";
    if (!mode) return;
    select(index);
    track(p);
    setDrag({ p, mode, index, r, points: [p] });
    dispatch({ type: "touch" });
  }
  function move(e: GestureResponderEvent, end = false) {
    const d = drag;
    if (!d) return;
    const p = point(e);
    track(p);
    const next =
      d.r && d.mode !== "new"
        ? adjust(d.r, d.mode, d.p, p, maxLength)
        : fitStroke(d.points, p, maxLength);
    if (
      !end &&
      Math.floor(lengthOf(next) / 55) >
        Math.floor((draft ? lengthOf(draft) : 0) / 55)
    )
      sounds.play("pluck", 0.7 + (lengthOf(next) / maxLength) * 0.7);
    if (
      lengthOf(next) >= maxLength - 0.1 &&
      (!draft || lengthOf(draft) < maxLength - 0.1)
    )
      if (usePreferences.getState().vibration)
        void Haptics.selectionAsync().catch(console.warn);
    if (end) {
      if (d.r && distance(d.p, p) < 1) {
        cancelDrag();
        return;
      }
      if (
        valid(
          next,
          level,
          ropes.filter((_, i) => i !== d.index),
        )
      ) {
        dispatch({ type: "edit", rope: next, index: d.index });
        sounds.play("pluck", 0.78 + (lengthOf(next) / maxLength) * 0.6);
      }
      cancelDrag();
    } else {
      if (!d.r && distance(d.points[d.points.length - 1], p) > 3) {
        const samples =
          d.points.length >= 160
            ? d.points.filter((_, i) => i % 2 === 0)
            : d.points;
        setDrag({ ...d, points: [...samples, p] });
      }
      draw(next);
    }
  }
  const bad =
    !!draft &&
    !valid(
      draft,
      level,
      ropes.filter((_, i) => i !== drag?.index),
    );
  const length = draft ? lengthOf(draft) : 0;

  const k = Math.min(1.45, s);
  const small = Math.max(31, 43 * k);
  const large = Math.max(39, 59 * k);
  const margin = Math.max(9, Math.min(28, safeWidth * 0.028)),
    leftEdge = insets.left + margin,
    rightEdge = insets.right + margin;
  function button(
    label: string,
    action: () => void,
    big = false,
    disabled = false,
  ) {
    return (
      <Button
        art={art!}
        label={label}
        h={big ? large : small}
        disabled={disabled}
        onPress={() => {
          sounds.play(label === "Play" ? "drop" : "tap");
          action();
        }}
      />
    );
  }
  const row = {
    position: "absolute" as const,
    flexDirection: "row" as const,
    gap: 10,
    alignItems: "center" as const,
  };
  const step = lesson(ropes.length, f.trail.length > 0);
  const available = !preview && game.misses >= 2 && ready && !paused && focused;
  const counterHeight = Math.max(28, 40 * k);
  const bulbSize = Math.max(35, 46 * k);
  const bulbRight = rightEdge + (counterHeight * 302) / 88 + 8;
  const bulbTop = insets.top + 7;
  if (!art) return null;
  return (
    <View
      onLayout={(event) => {
        onLayout(event);
        onReady?.();
      }}
      style={{ flex: 1, overflow: "hidden" }}
    >
      <Sky
        worldIndex={Math.floor(campaignIndex / 12)}
        art={art}
        clock={clock}
        mouth={level.mouth}
        {...{ width, height, s, left, top }}
      />
      <View
        style={{ position: "absolute", inset: 0 }}
        onStartShouldSetResponder={() => ready && !paused}
        onResponderGrant={begin}
        onResponderMove={move}
        onResponderRelease={(e) => move(e, true)}
        onResponderTerminate={() => {
          setDrag(null);
          draw(null);
        }}
      >
        <Scene
          world={Math.floor(campaignIndex / 12)}
          art={art}
          clock={clock}
          paused={paused || !focused}
          finger={drag ? finger : undefined}
          {...{
            f,
            ropes: visible,
            draftIndex: drag?.index ?? -1,
            bad,
            s,
            left,
            top,
            level,
          }}
        />
      </View>
      {available && showHint && (
        <RopeHint id={level.id} {...{ left, top, s }} />
      )}
      {!paused && !won && (
        <>
          <Animated.View
            entering={still ? undefined : FadeInDown.duration(230)}
            style={{ ...row, top: insets.top + 9, left: leftEdge }}
          >
            <Button
              art={art}
              label="Pause"
              h={Math.max(38, 49 * k)}
              onPress={() => {
                sounds.play("tap");
                pause(true);
              }}
            />
            <Pressable
              onLongPress={() => {
                if (__DEV__) toggle(!debug);
              }}
            >
              <Lettering
                label={level.title}
                size={
                  Math.min(27, (188 / Math.max(6, level.title.length)) * 1.48) *
                  k
                }
              />
            </Pressable>
          </Animated.View>
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: insets.top + 10,
              alignSelf: "center",
              marginLeft: insets.left - insets.right,
            }}
          >
            <Stars art={art} score={count(f.mask)} h={Math.max(25, 36 * k)} />
          </View>
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: insets.top + 10,
              right: rightEdge,
            }}
          >
            <Counter
              art={art}
              h={counterHeight}
              left={level.ropeCount - visible.length}
            />
          </View>
        </>
      )}
      {available && !drag && (
        <HintButton
          size={bulbSize}
          top={bulbTop}
          right={bulbRight}
          active={showHint}
          index={campaignIndex}
          toggle={() => {
            sounds.play("tap");
            setShowHint((v) => !v);
          }}
        />
      )}
      {available && !drag && !showHint && game.misses === 2 && (
        <HintPointer
          x={width - bulbRight - bulbSize / 2}
          y={bulbTop + bulbSize * 0.94}
          s={s}
        />
      )}
      {!available &&
        introductory &&
        hint &&
        focused &&
        ready &&
        !paused &&
        !drag && (
          <GestureGuide
            key={step}
            step={step}
            rope={ropes[0]}
            {...{ left, top, s }}
            play={{
              x: (width - rightEdge - (large * 347) / 264 - left) / s,
              y: (height - insets.bottom - 12 - large * 0.86 - top) / s,
            }}
          />
        )}
      {ready && draft && finger && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: Math.max(
              insets.left + 8,
              Math.min(width - insets.right - 158, left + finger.x * s - 75),
            ),
            top: Math.max(insets.top + 6, top + finger.y * s - 52),
            backgroundColor: "#522358ef",
            padding: 9,
            borderRadius: 16,
            width: 150,
          }}
        >
          <View
            style={{
              height: 5,

              backgroundColor: "#321542",
              borderRadius: 4,
            }}
          >
            <View
              style={{
                height: 5,
                borderRadius: 4,
                backgroundColor: bad ? "#ff7979" : "#52fce2",
                width: `${Math.max(0, 100 - (100 * length) / maxLength)}%`,
              }}
            />
          </View>
        </View>
      )}
      {ready && !paused && (
        <View style={{ ...row, left: leftEdge, bottom: insets.bottom + 14 }}>
          {button(
            "Undo",
            () => dispatch({ type: "undo" }),
            false,
            !game.history.length,
          )}
          {game.future.length > 0 &&
            button("Redo", () => dispatch({ type: "redo" }))}
          {active >= 0 &&
            button("Remove", () =>
              dispatch({ type: "edit", index: active, rope: null }),
            )}
        </View>
      )}
      {!won && !paused && (
        <View style={{ ...row, right: rightEdge, bottom: insets.bottom + 12 }}>
          {ready
            ? button(
                "Play",
                () => {
                  cancelDrag();
                  setShowHint(false);
                  dispatch({ type: "play" });
                },
                true,
              )
            : button("Retry", retry, true)}
        </View>
      )}
      {__DEV__ && debug && (
        <Text
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 54,
            left: 24,
            backgroundColor: "#fff",
          }}
        >
          {f.status} · {fps} JS fps · tick {f.age} · {width}×{height}
        </Text>
      )}
      {preview && (
        <View
          style={{ position: "absolute", right: rightEdge, top: height * 0.17 }}
        >
          <Button
            label="Edit"
            art={art}
            h={small}
            onPress={() => preview.exit(ropes)}
          />
        </View>
      )}
      {preview && (won || paused) && (
        <View
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#40124355",
            justifyContent: "center",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Lettering
            label={won ? count(f.mask) + " / 3 stars" : "Paused"}
            size={26 * k}
          />
          <View style={{ flexDirection: "row", gap: 10 }}>
            {paused && button("Resume", () => pause(false))}
            {button("Retry", retry)}
            {button("Edit", () => preview.exit(ropes))}
          </View>
        </View>
      )}
      {!preview && (won || paused) && (
        <Result
          campaignIndex={campaignIndex}
          {...{ art, width, height, won, best }}
          score={count(f.mask)}
          resume={() => pause(false)}
          retry={() => {
            if (won) dismiss();
            retry();
          }}
          sound={sounds.enabled}
          toggleSound={sounds.toggle}
          help={() => {
            tutorial(true);
            setShowHint(false);

            pause(false);
          }}
        />
      )}
    </View>
  );
}
