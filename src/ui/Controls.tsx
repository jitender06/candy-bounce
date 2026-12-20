import { PauseCard } from "./PauseCard";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useStill } from "./useStill";
import { useCampaign } from "../services/progress";
import { levels, newBadges, worlds } from "../game/campaign";
import { router } from "expo-router";
import { memo } from "react";
import {
  Canvas,
  Group,
  Image,
  LinearGradient,
  Path,
  RoundedRect,
  vec,
  type SkImage,
} from "@shopify/react-native-skia";
import { Pressable, Text, View } from "react-native";
import Animated, { ZoomIn, FadeIn, FadeInDown } from "react-native-reanimated";
import type { Artwork } from "../game/Sky";

// The original painted buttons have fixed aspect ratios. Clip each sprite to
// its cream rim so surrounding pixels never obscure the puzzle.
const crops = {
  Pause: [23, 13, 110, 103],
  Play: [1306, 789, 347, 132],
  Undo: [22, 815, 250, 95],
  Remove: [289, 818, 232, 88],
  tray: [656, 19, 360, 77],
  counter: [1350, 18, 302, 88],
  star: [339, 350, 98, 90],
} as const;
type Sprite = keyof typeof crops;
type Art = { art: SkImage };
// The painted zero spans x=139..168, y=22..57 in the counter sprite.
// Keep the replacement strokes in those same coordinates, independent of font metrics.
const ropeDigits: Record<number, string> = {
  1: "M145 33 L154 27 L154 52 M146 52 H162",
  2: "M145 33 C146 25 162 24 162 33 C162 40 148 43 145 52 H163",
  3: "M145 30 C150 24 162 26 162 33 Q162 39 153 39 C167 39 165 56 149 52 L145 50",
};
function RopeDigit({ value }: { value: number }) {
  const path = ropeDigits[value];
  if (!path) return null;
  return (
    <Group>
      <RoundedRect x={132} y={16} width={44} height={51} r={9}>
        <LinearGradient
          start={vec(0, 16)}
          end={vec(0, 67)}
          colors={["#953990", "#8b3186"]}
        />
      </RoundedRect>
      <Group style="stroke" strokeCap="round" strokeJoin="round">
        <Path
          path={path}
          strokeWidth={14}
          color="#581448"
          transform={[{ translateY: 3 }]}
        />
        <Path path={path} strokeWidth={13} color="#751b57" />
        <Path path={path} strokeWidth={10}>
          <LinearGradient
            start={vec(0, 22)}
            end={vec(0, 57)}
            colors={["#fffef0", "#ffe8c5", "#ffcf87"]}
          />
        </Path>
      </Group>
    </Group>
  );
}
export function Stamp({
  art,
  name,
  h,
  ropesLeft,
}: { name: Sprite; h: number; ropesLeft?: number } & Art) {
  const [x, y, w, height] = crops[name],
    s = h / height,
    width = w * s;
  return (
    <Canvas style={{ width, height: h }} pointerEvents="none">
      <Group transform={[{ scale: s }, { translateX: -x }, { translateY: -y }]}>
        <Group
          clip={
            name === "star"
              ? "M388 352 Q394 352 397 358 L406 372 L426 377 Q439 381 432 393 L421 408 L420 428 Q419 440 407 437 L388 430 L369 437 Q356 440 355 428 L355 408 L343 393 Q336 380 351 376 L370 372 L380 356 Q383 352 388 352Z"
              : {
                  rect: { x, y, width: w, height },
                  rx: height / 2,
                  ry: height / 2,
                }
          }
        >
          <Image image={art} x={0} y={0} width={1672} height={941} fit="fill" />
          {name === "counter" && ropesLeft !== undefined && (
            <Group transform={[{ translateX: x }, { translateY: y }]}>
              <RopeDigit value={ropesLeft} />
            </Group>
          )}
        </Group>
      </Group>
    </Canvas>
  );
}
const cream = "#fff1d3";
export function Lettering({ label, size }: { label: string; size: number }) {
  return (
    <View pointerEvents="none">
      {[
        [0, 2],
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 0],
      ].map(([x, y], i) => (
        <Text
          key={i}
          allowFontScaling={false}
          style={{
            position: i === 4 ? "relative" : "absolute",
            left: x,
            top: y,
            color: i === 4 ? cream : "#641447",
            fontSize: size,
            fontWeight: "900",
            textShadowColor: "#601046",
            textShadowRadius: 2,
            textShadowOffset: { width: 0, height: 1 },
          }}
        >
          {label}
        </Text>
      ))}
    </View>
  );
}
type ButtonProps = Art & {
  label: string;
  onPress: () => void;
  h: number;
  disabled?: boolean;
};
export function Button({ art, label, onPress, h, disabled }: ButtonProps) {
  const painted =
    label === "Play" ||
    label === "Undo" ||
    label === "Remove" ||
    label === "Pause";
  const width = Math.max(h * 2.35, h * (0.95 + label.length * 0.235));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      hitSlop={5}
      onPress={onPress}
      style={({ pressed }) => ({
        alignItems: "center",
        justifyContent: "center",
        opacity: disabled ? 0.66 : 1,
        transform: [
          { scale: pressed ? 0.94 : 1 },
          { translateY: pressed ? 2 : 0 },
        ],
        shadowColor: "#571147",
        shadowOpacity: 0.36,
        shadowOffset: { width: 0, height: 3 },
        shadowRadius: 3,
      })}
    >
      {painted ? (
        <Stamp art={art} name={label} h={h} />
      ) : (
        <View
          style={{
            height: h,
            width,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Canvas
            pointerEvents="none"
            style={{ position: "absolute", width, height: h }}
          >
            <RoundedRect x={0} y={0} width={width} height={h} r={h / 2}>
              <LinearGradient
                start={vec(0, 0)}
                end={vec(0, h)}
                colors={["#fff9dc", "#ffcd9d", "#dd8471"]}
              />
            </RoundedRect>
            <RoundedRect
              x={3}
              y={3}
              width={width - 6}
              height={h - 8}
              r={(h - 8) / 2}
            >
              <LinearGradient
                start={vec(0, 2)}
                end={vec(0, h - 5)}
                colors={["#ff72f5", "#be15b1", "#920084", "#570456"]}
              />
            </RoundedRect>
          </Canvas>
          <Lettering label={label} size={h * 0.405} />
        </View>
      )}
    </Pressable>
  );
}
export const Stars = memo(function Stars({
  art,
  score,
  h,
  celebrate = false,
}: Art & { score: number; h: number; celebrate?: boolean }) {
  const still = useStill();
  return (
    <View
      accessible
      accessibilityLabel={score + " out of 3 stars"}
      style={{ alignItems: "center", justifyContent: "center" }}
    >
      <Stamp name="tray" h={h} art={art} />
      {[0, 1, 2].map(
        (i) =>
          i < score && (
            <Animated.View
              key={i}
              entering={
                still
                  ? undefined
                  : ZoomIn.delay(celebrate ? 160 + i * 175 : 0)
                      .springify()
                      .damping(11)
              }
              style={{ position: "absolute", left: h * (0.77 + i * 1.15) }}
            >
              <Stamp art={art} name="star" h={h * 0.78} />
            </Animated.View>
          ),
      )}
    </View>
  );
});
export const Counter = memo(function Counter({
  art,
  h,
  left,
}: Art & { h: number; left: number }) {
  return (
    <View
      accessible
      accessibilityLabel={left === 1 ? "1 rope left" : left + " ropes left"}
      style={{ justifyContent: "center" }}
    >
      <Stamp name="counter" h={h} art={art} ropesLeft={left} />
    </View>
  );
});

export function Result({
  campaignIndex,
  art,
  width,
  height,
  won,
  score,
  best,
  resume,
  retry,
  sound,
  toggleSound,
  help,
}: Pick<Artwork, "art"> & {
  width: number;
  height: number;
  won: boolean;
  campaignIndex: number;
  score: number;
  best: number;
  resume: () => void;
  retry: () => void;
  sound: boolean;
  toggleSound: () => void;
  help: () => void;
}) {
  const { scores } = useCampaign();
  const still = useStill();
  const badges = won ? newBadges(scores, campaignIndex, best, score) : [];
  const reward = badges.at(-1);
  const worldIndex = Math.floor(campaignIndex / levels.length);
  const worldEnd = (campaignIndex + 1) % levels.length === 0;
  const last = campaignIndex === scores.length - 1;
  const mapRoute = {
    pathname: "/levels" as const,
    params: { world: String(worldIndex + 1) },
  };

  const safe = useSafeAreaInsets();
  const k = Math.min(
    1.35,
    (height - safe.top - safe.bottom) / 350,
    (width - safe.left - safe.right) / 650,
  );
  if (!won)
    return (
      <PauseCard
        {...{
          width,
          height,
          campaignIndex,
          resume,
          retry,
          sound,
          toggleSound,
          help,
        }}
        levels={() => router.dismissTo(mapRoute)}
      />
    );
  const w = 324 * k,
    h = 218 * k;
  return (
    <View
      accessibilityViewIsModal
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#50134e25",
        justifyContent: "center",
        alignItems: "flex-start",
        paddingLeft: Math.max(safe.left + 6, width * 0.092),
        paddingRight: safe.right,
        paddingTop: safe.top,
        paddingBottom: safe.bottom,
      }}
    >
      <Animated.View
        entering={still ? undefined : FadeInDown.delay(180).duration(290)}
        style={{
          width: w,
          height: h,
          justifyContent: "center",
          alignItems: "center",
          gap: 9 * k,
        }}
      >
        <Canvas
          style={{ position: "absolute", width: w, height: h }}
          pointerEvents="none"
        >
          <Group transform={[{ scale: k }]}>
            <RoundedRect
              x={3}
              y={21}
              width={318}
              height={h / k - 24}
              r={53}
              color={
                ["#903479", "#23755f", "#285985", "#584696", "#652f93"][
                  worldIndex
                ]
              }
            />
            <RoundedRect x={3} y={15} width={318} height={h / k - 24} r={53}>
              <LinearGradient
                start={vec(0, 15)}
                end={vec(0, h / k)}
                colors={[
                  "#fffefa",
                  "#fff0df",
                  ["#ffb4cf", "#bde99c", "#a4e9f8", "#c6cbff", "#dfb5fb"][
                    worldIndex
                  ],
                ]}
              />
            </RoundedRect>
            {[67, 116, 162, 208, 257].map((x, i) => (
              <RoundedRect
                key={x}
                x={x - 34}
                y={i % 2 ? 8 : 2}
                width={68}
                height={66}
                r={33}
                color="#fffefa"
              />
            ))}
          </Group>
        </Canvas>
        <View style={{ marginTop: 9 * k }}>
          <Lettering
            label={
              worldEnd
                ? last
                  ? "All worlds clear!"
                  : worlds[worldIndex].split(" ").pop() + " complete!"
                : "Mmm, delicious!"
            }
            size={26 * k}
          />
        </View>

        <Stars art={art} score={score} h={44 * k} celebrate />
        <Animated.Text
          entering={still ? undefined : FadeIn.delay(440).duration(190)}
          style={{ color: "#75285e", fontWeight: "900", fontSize: 15 * k }}
        >
          {reward
            ? "★ " +
              reward.title +
              (badges.length > 1 ? " +" + (badges.length - 1) : "") +
              " earned"
            : score + "/3 · Previous best " + (best < 0 ? "—" : best + "/3")}
        </Animated.Text>
        <View style={{ flexDirection: "row", gap: 8 * k }}>
          <Button art={art} h={42 * k} label="Retry" onPress={retry} />
          <Button
            art={art}
            h={42 * k}
            label={
              last
                ? "View Islands"
                : worldEnd
                  ? (worlds[worldIndex + 1].split(" ").pop() ?? "Next World")
                  : "Next Level"
            }
            onPress={() =>
              last
                ? router.dismissTo(mapRoute)
                : router.replace({
                    pathname: "/play",
                    params: {
                      stage: String(campaignIndex + 2),
                      advance: "1",
                    },
                  })
            }
          />
        </View>
      </Animated.View>
    </View>
  );
}
