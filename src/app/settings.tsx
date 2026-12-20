import policy from "../game/privacy.json";
import { CloudReveal } from "../ui/CloudReveal";
import { useCampaign } from "../services/progress";
import { useState } from "react";
import { View, Text, Pressable, Switch, ScrollView } from "react-native";
import { Canvas, Group } from "@shopify/react-native-skia";
import { Header, Island, Background, usePage } from "../ui/Atlas";
import { Button, Lettering } from "../ui/Controls";
import { Nomi } from "../ui/Nomi";
import { usePreferences, type Setting } from "../services/preferences";
import { achievements } from "../game/campaign";
import { initial } from "../game/flight";
import { firstBite } from "../game/level";
const options: [Setting, string][] = [
  ["sound", "All sound"],
  ["music", "Music"],
  ["vibration", "Vibration"],
  ["reduced", "Reduce motion"],
];
const tabs = ["Settings", "Achievements", "Privacy"];
const idle = initial(firstBite);
export default function Settings() {
  return (
    <CloudReveal>
      {(onReady) => <SettingsPanel onReady={onReady} />}
    </CloudReveal>
  );
}
function SettingsPanel({ onReady }: { onReady: () => void }) {
  const page = usePage(),
    { width, height, s, left, top, art } = page;
  const spread = (page.safeWidth - 800 * s) * 0.26;
  const prefs = usePreferences(),
    { scores, total } = useCampaign();
  const [tab, show] = useState(0);
  if (!art || !prefs.loaded) return null;
  const text = {
    fontWeight: "900" as const,
    color: "#682759",
    fontSize: 20 * s,
  };
  return (
    <View
      onLayout={(event) => {
        page.onLayout(event);
        onReady();
      }}
      style={{ flex: 1 }}
    >
      <Background page={page} />
      <Canvas
        pointerEvents="none"
        style={{ width, height, position: "absolute" }}
      >
        <Group
          transform={[
            { translateX: left + 595 * s + spread },
            { translateY: top + 300 * s },
            { scale: s },
          ]}
        >
          <Island x={0} y={0} scale={0.51} art={art} />
          <Group
            transform={[
              { scale: 1.62 },
              { translateX: -48 },
              { translateY: -73 },
            ]}
          >
            <Nomi mouth={{ x: 0, y: 0 }} paused={!page.focused} f={idle} />
          </Group>
        </Group>
      </Canvas>
      <Header
        page={page}
        back="/"
        title={tab === 2 ? "Privacy Policy" : tabs[tab]}
      />
      <View
        style={{
          position: "absolute",
          left: left + 64 * s - spread,
          top: top + 89 * s,
          width: 359 * s,
          height: 263 * s,
          paddingHorizontal: 25 * s,
          paddingVertical: 12 * s,
          backgroundColor: "#fff1e5f5",
          borderColor: "#fffbd3",
          borderWidth: 4 * s,
          borderRadius: 37 * s,
          justifyContent: "space-evenly",
        }}
      >
        {tab === 0 ? (
          options.map(([key, title]) => (
            <View
              key={key}
              style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
            >
              <Pressable
                accessible={false}
                style={{
                  flex: 1,
                  alignSelf: "stretch",
                  justifyContent: "center",
                }}
                onPress={() => prefs.toggle(key)}
              >
                <Text allowFontScaling={false} style={text}>
                  {key === "music" && !prefs.sound ? "Music (muted)" : title}
                </Text>
              </Pressable>
              <Switch
                accessibilityLabel={title}
                value={prefs[key]}
                onValueChange={(value) => prefs.setSetting(key, value)}
                trackColor={{ true: "#ad239f", false: "#cdb4c8" }}
                thumbColor="#fff5d4"
              />
            </View>
          ))
        ) : tab === 2 ? (
          <ScrollView
            key="privacy"
            contentContainerStyle={{ gap: 12, paddingVertical: 6 }}
          >
            <Text accessibilityRole="header" style={text}>
              {policy.title}
            </Text>
            <Text
              selectable
              style={{ fontSize: Math.max(14, 16 * s), color: "#462239" }}
            >
              Effective {policy.effectiveDate}
              {"\n\n"}
              {policy.introduction}
            </Text>
            {policy.sections.map(([heading, body]) => (
              <View key={heading}>
                <Text
                  accessibilityRole="header"
                  style={{
                    color: "#712158",
                    fontSize: Math.max(16, 18 * s),
                    fontWeight: "900",
                  }}
                >
                  {heading}
                </Text>
                <Text
                  selectable
                  style={{ fontSize: Math.max(14, 16 * s), color: "#462239" }}
                >
                  {body}
                </Text>
              </View>
            ))}
          </ScrollView>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator
            contentContainerStyle={{ gap: 6 * s, paddingVertical: 4 * s }}
          >
            {achievements(scores).map((a) => (
              <View
                key={a.title}
                accessible
                accessibilityLabel={
                  a.title +
                  ", " +
                  a.goal +
                  ", " +
                  (a.earned ? "earned" : a.value + " of " + a.target)
                }
                style={{
                  backgroundColor: a.earned ? "#ffe4a3" : "#f4dfe8",
                  borderRadius: 15 * s,
                  paddingHorizontal: 12 * s,
                  paddingVertical: 6 * s,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ ...text, fontSize: 17 * s }}>
                    {a.earned ? "★" : "☆"} {a.title}
                  </Text>
                  <Text style={{ ...text, fontSize: 14 * s }}>
                    {a.earned ? "Earned" : a.value + " / " + a.target}
                  </Text>
                </View>
                <Text style={{ ...text, fontWeight: "600", fontSize: 14 * s }}>
                  {a.goal}
                </Text>
                <View
                  style={{
                    marginTop: 4 * s,
                    height: 4 * s,
                    backgroundColor: "#dbb8cb",
                    borderRadius: 4 * s,
                  }}
                >
                  <View
                    style={{
                      height: "100%",
                      width: `${(100 * a.value) / a.target}%`,
                      backgroundColor: a.earned ? "#c87914" : "#aa378a",
                      borderRadius: 4 * s,
                    }}
                  />
                </View>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
      <View
        style={{
          position: "absolute",
          left: left + 64 * s - spread,
          top: top + 369 * s,
          flexDirection: "row",
          width: 359 * s,
          gap: 10 * s,
          justifyContent: "center",
        }}
      >
        {tabs.map((name, i) =>
          i === tab ? null : (
            <Button
              key={name}
              art={art}
              label={name}
              h={46 * s}
              onPress={() => show(i)}
            />
          ),
        )}
      </View>
      <View
        style={{
          position: "absolute",
          top: top + 379 * s,
          left: left + 465 * s + spread,
          width: 260 * s,
          alignItems: "center",
        }}
      >
        <Lettering label={"★ " + total + " / 180"} size={22 * s} />
      </View>
    </View>
  );
}
