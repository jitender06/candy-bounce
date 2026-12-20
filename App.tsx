import { CloudReveal } from "./src/ui/CloudReveal";
import { useState } from "react";
import { valleySheet } from "./src/game/Sky";
import { nomiSheet } from "./src/ui/Nomi";
import { useAssets } from "expo-asset";
import { Text } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { playableIndex, campaignLevels } from "./src/game/valleyLevels";
import { useCampaign } from "./src/services/progress";
import { GameScreen } from "./src/ui/GameScreen";
export default function App() {
  const { stage, advance } = useLocalSearchParams<{
    stage?: string;
    advance?: string;
  }>();
  const { next, loaded } = useCampaign();
  const [assets, error] = useAssets([nomiSheet, valleySheet]);
  if (error) return <Text>Could not load level artwork.</Text>;
  return (
    <CloudReveal key={stage ?? "continue"} covered={advance === "1"}>
      {(onReady) =>
        assets && loaded ? (
          <Puzzle stage={stage} next={next} onReady={onReady} />
        ) : null
      }
    </CloudReveal>
  );
}
function Puzzle({
  stage,
  next,
  onReady,
}: {
  stage?: string;
  next: number;
  onReady: () => void;
}) {
  // Keep a win on screen when saving it advances the first unfinished level.
  const [index] = useState(() => playableIndex(stage, next));
  return (
    <GameScreen
      onReady={onReady}
      level={campaignLevels[index]}
      campaignIndex={index}
    />
  );
}
