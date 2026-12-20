import { worldStop } from "../game/chart";
import { WorldChart } from "./WorldChart";
import { inks } from "./WorldLandmarks";
import { useValleyArt } from "./CloudReveal";
import { useScreenBounds } from "./useScreenBounds";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { screenLayout } from "../game/layout";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useStill } from "./useStill";
import { useState, useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import { useLocalSearchParams, useIsFocused, router } from "expo-router";
import {
  Canvas,
  Group,
  Image,
  Path,
  Circle,
  RoundedRect,
  LinearGradient,
  vec,
  type SkImage,
} from "@shopify/react-native-skia";
import { Sky, useValleyClock } from "../game/Sky";
import { firstBite } from "../game/level";
import { initial } from "../game/flight";
import { platform } from "../game/valley";
import { campaignLevels } from "../game/valleyLevels";
import { worlds, levelPosition } from "../game/campaign";
import { Nomi } from "./Nomi";
import { Button, Lettering, Stars } from "./Controls";
import { useCampaign } from "../services/progress";
export function usePage() {
  const { width, height, onLayout } = useScreenBounds();
  const box = screenLayout(width, height, useSafeAreaInsets());
  const art = useValleyArt();
  const focused = useIsFocused();
  const clock = useValleyClock(!focused);
  return { ...box, art, focused, clock, onLayout };
}
export type Page = ReturnType<typeof usePage>;
export function Background({
  page,
  worldIndex = 0,
}: {
  page: Page;
  worldIndex?: number;
}) {
  if (!page.art) return null;
  return (
    <Sky
      worldIndex={worldIndex}
      {...page}
      art={page.art}
      mouth={{ x: -1500, y: 0 }}
      sceneryOnly
    />
  );
}
export function Header({
  title,
  page,
  back,
}: {
  title: string;
  page: Page;
  back: "/" | "/worlds";
}) {
  const { s, insets, safeWidth, art } = page;
  if (!art) return null;
  return (
    <View
      style={{
        position: "absolute",
        top: insets.top + 14 * s,
        left: insets.left + 28 * s,
        width: safeWidth - 56 * s,
        height: 49 * s,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View style={{ position: "absolute", left: 0 }}>
        <Button
          art={art}
          label="Back"
          h={43 * s}
          onPress={() => router.dismissTo(back)}
        />
      </View>
      <Lettering label={title} size={32 * s} />
      {back !== "/" && (
        <View style={{ position: "absolute", right: 0 }}>
          <Button
            art={art}
            label="Home"
            h={43 * s}
            onPress={() => router.dismissTo("/")}
          />
        </View>
      )}
    </View>
  );
}

export function Island({
  x,
  y,
  art,
  scale,
}: {
  x: number;
  y: number;
  art: SkImage;
  scale: number;
}) {
  return (
    <Group
      transform={[
        { translateX: x },
        { translateY: y },
        { scale },
        { translateX: -1340 },
        { translateY: -605 },
      ]}
    >
      <Group clip={platform}>
        <Image image={art} x={0} y={0} width={1672} height={941} fit="fill" />
      </Group>
    </Group>
  );
}
const idle = initial(firstBite);
export function Atlas({
  map = false,
  onReady,
}: {
  map?: boolean;
  onReady?: () => void;
}) {
  const page = usePage(),
    { scores: all, next: cursor, loaded } = useCampaign();
  const still = useStill();
  const params = useLocalSearchParams<{ world?: string }>();
  const requested = Number(params.world) - 1;
  const worldIndex =
    map &&
    Number.isInteger(requested) &&
    requested >= 0 &&
    requested * 12 <= cursor
      ? requested
      : 0;
  const offset = worldIndex * 12;
  const levels = campaignLevels.slice(offset, offset + 12).map((l) => l.title);
  const scores = all.slice(offset, offset + 12);
  const stars = (index: number) =>
    all
      .slice(index * 12, index * 12 + 12)
      .reduce((a, n) => a + Math.max(0, n), 0);
  const total = stars(offset / 12),
    complete = scores.every((n) => n >= 0);
  const next = cursor - offset;
  const locked = (i: number) => (map ? i > next : i > Math.floor(cursor / 12));
  const { s, left, top, art, width, height, focused } = page;
  const [note, notify] = useState("");
  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => notify(""), 2100);
    return () => clearTimeout(id);
  }, [note]);
  const items = map ? levels : worlds;
  const points = items.map((_, i) =>
    page.distribute(map ? levelPosition(i) : worldStop(i)),
  );
  if (!art || !loaded) return null;
  return (
    <View
      onLayout={(event) => {
        page.onLayout(event);
        onReady?.();
      }}
      style={{ flex: 1, overflow: "hidden" }}
    >
      <Background page={page} worldIndex={worldIndex} />
      {!map ? (
        <WorldChart
          page={page}
          points={points}
          current={Math.floor(cursor / 12)}
        />
      ) : (
        <>
          <Canvas
            pointerEvents="none"
            style={{ position: "absolute", width, height }}
          >
            <Group
              transform={[
                { translateX: left },
                { translateY: top },
                { scale: s },
              ]}
            >
              {points.slice(1).map((p, i) => {
                const prev = points[i];
                return (
                  <Group key={i}>
                    {Array.from({ length: 11 }, (_, j) => {
                      const t = (j + 1) / 12;
                      return (
                        <Circle
                          key={j}
                          cx={prev.x + (p.x - prev.x) * t}
                          cy={
                            prev.y +
                            (p.y - prev.y) * t +
                            16 * Math.sin(t * Math.PI)
                          }
                          r={locked(i + 1) ? 2.2 : 3.1}
                          color={locked(i + 1) ? "#fff8da88" : "#ffe792"}
                        />
                      );
                    })}
                  </Group>
                );
              })}
              {points.map(({ x, y }, i) => (
                <Group
                  key={i}
                  transform={[{ translateX: x }, { translateY: y }]}
                >
                  <Island art={art} x={0} y={0} scale={0.197} />
                  {i === (complete ? -1 : next) ? (
                    <Group
                      transform={[
                        { scale: 0.45 },
                        { translateX: -48 },
                        { translateY: -73 },
                      ]}
                    >
                      <Nomi f={idle} mouth={{ x: 0, y: 0 }} paused={!focused} />
                    </Group>
                  ) : locked(i) ? (
                    <>
                      <Group transform={[{ translateY: -14 }]}>
                        <Circle
                          cy={-11}
                          cx={0}
                          r={10}
                          style="stroke"
                          strokeWidth={5}
                          color="#783f60"
                        />
                        <RoundedRect
                          x={-16}
                          y={-8}
                          width={32}
                          height={24}
                          r={7}
                        >
                          <LinearGradient
                            start={vec(0, -8)}
                            end={vec(0, 16)}
                            colors={["#fffaae", "#ffa31e"]}
                          />
                        </RoundedRect>
                        <Circle cx={0} cy={2} r={3.5} color="#7a3554" />
                      </Group>
                    </>
                  ) : scores[i] === 3 ? (
                    <Group transform={[{ translateY: -22 }, { scale: 1 }]}>
                      <Circle cx={0} cy={0} r={22} color="#853469" />
                      <Circle cx={0} cy={-2} r={20} color="#fffbc8" />
                      <Circle cx={0} cy={-2} r={17}>
                        <LinearGradient
                          start={vec(0, -20)}
                          end={vec(0, 15)}
                          colors={["#ef8646", "#ab296d"]}
                        />
                      </Circle>
                      <Path path="M-13 -8 L-6 -4 L0 -13 L6 -4 L13 -8 L10 6 H-10 Z">
                        <LinearGradient
                          start={vec(0, -12)}
                          end={vec(0, 6)}
                          colors={["#fffadb", "#ffcf35"]}
                        />
                      </Path>
                      <RoundedRect
                        x={-10}
                        y={7}
                        width={20}
                        height={3}
                        r={1.5}
                        color="#ffe576"
                      />
                      <Path path="M0 -5 L3 0 L0 4 L-3 0Z" color="#ef3986" />
                    </Group>
                  ) : (
                    <Group>
                      <Circle cx={0} cy={-20} r={19} color="#fff6be" />
                      <Circle cx={0} cy={-20} r={16} color="#157b72" />
                      <Path
                        path="M-8 -21L-2 -15L9 -26"
                        color="#fff6be"
                        style="stroke"
                        strokeWidth={4}
                        strokeCap="round"
                      />
                    </Group>
                  )}
                </Group>
              ))}
            </Group>
          </Canvas>
        </>
      )}
      <Header
        title={map ? worlds[offset / 12] : "Choose World"}
        page={page}
        back={map ? "/worlds" : "/"}
      />
      {points.map(({ x, y }, i) => (
        <Pressable
          key={i}
          accessibilityRole="button"
          accessibilityLabel={
            items[i] +
            (locked(i)
              ? ", locked"
              : map
                ? scores[i] < 0
                  ? ", available"
                  : ", " + scores[i] + " of 3 stars"
                : ", " + stars(i) + " of 36 stars")
          }
          onPress={() =>
            locked(i)
              ? notify(
                  map
                    ? "Clear " + levels[i - 1] + " to unlock " + items[i]
                    : i * 12 < campaignLevels.length
                      ? "Clear " +
                        campaignLevels[i * 12 - 1].title +
                        " to unlock " +
                        items[i]
                      : items[i] + " · Coming soon",
                )
              : router.navigate(
                  map
                    ? {
                        pathname: "/play",
                        params: { stage: String(offset + i + 1) },
                      }
                    : { pathname: "/levels", params: { world: String(i + 1) } },
                )
          }
          style={({ pressed }) => ({
            position: "absolute",
            left: left + (x - (map ? 74 : worldStop(i).width / 2)) * s,
            top: top + (map ? y - 48 : worldStop(i).hitTop) * s,
            width: (map ? 148 : worldStop(i).width) * s,
            height:
              (map ? 113 : worldStop(i).hitBottom - worldStop(i).hitTop) * s,
            alignItems: "center",
            transform: [{ scale: pressed ? 0.95 : 1 }],
          })}
        >
          <Animated.View
            entering={
              still ? undefined : FadeInDown.delay(25 * i).duration(230)
            }
            style={{
              marginTop: (map ? 52 : y + 42 - worldStop(i).hitTop) * s,
              alignItems: "center",
              gap: 3 * s,
            }}
          >
            <View
              style={{
                borderRadius: 22 * s,
                paddingHorizontal: map ? 6 * s : 8 * s,
                paddingVertical: 5 * s,
                backgroundColor: !map
                  ? inks[i]
                  : locked(i)
                    ? "#673776ef"
                    : ["#ad178f", "#137760", "#19769c", "#5046ad", "#6831a8"][
                        worldIndex
                      ],
                shadowColor: "#351543",
                shadowOpacity: 0.38,
                shadowRadius: 3 * s,
                shadowOffset: { width: 0, height: 3 * s },
                borderColor:
                  !map && i === Math.floor(cursor / 12) ? "#ffdb54" : "#ffedb0",
                borderWidth: 2 * s,
              }}
            >
              <Text
                allowFontScaling={false}
                numberOfLines={map ? undefined : 1}
                adjustsFontSizeToFit={!map}
                style={{
                  fontWeight: "900",
                  fontSize: (map ? 12.6 : 15) * s,
                  color: "#fff4ce",
                }}
              >
                {map
                  ? locked(i)
                    ? i + 1
                    : i + 1 + " · " + items[i]
                  : items[i]}
              </Text>
            </View>
            {map ? (
              <Stars art={art} score={Math.max(0, scores[i])} h={17 * s} />
            ) : (
              i * 12 < campaignLevels.length &&
              !locked(i) && (
                <Lettering
                  label={(stars(i) === 36 ? "♛ " : "★ ") + stars(i) + " / 36"}
                  size={17 * s}
                />
              )
            )}
          </Animated.View>
        </Pressable>
      ))}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          alignSelf: "center",
          bottom: page.insets.bottom + 12 * s,
        }}
      >
        <Lettering
          label={
            note ||
            (map
              ? "★ " +
                total +
                " / 36   ·   " +
                (complete
                  ? worlds[worldIndex].split(" ").pop() + " complete"
                  : next + " / 12 cleared")
              : "★ " + all.reduce((n, v) => n + Math.max(0, v), 0) + " / 180")
          }
          size={17 * s}
        />
      </View>
    </View>
  );
}
