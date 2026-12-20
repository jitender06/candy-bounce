export const worlds = [
  "Sugarcloud Valley",
  "Honeydew Forest",
  "Bubblegum Bay",
  "Frosting Peaks",
  "Moonberry Kingdom",
];
export const levels = [
  "First Bite",
  "A Higher Perch",
  "Long Flight",
  "Double Boing",
  "Rock Hat",
  "Little Window",
  "Gentle Breeze",
  "Headwind",
  "Two Routes",
  "Triple Bounce",
  "Crooked Passage",
  "Sunset Feast",
];
export function achievements(scores: readonly number[]) {
  const valley = scores.slice(0, 12),
    forest = scores.slice(12, 24),
    bay = scores.slice(24, 36),
    peaks = scores.slice(36, 48),
    moon = scores.slice(48, 60);
  const cleared = valley.filter((n) => n >= 0).length;
  const stars = scores.reduce((sum, n) => sum + Math.max(0, n), 0);
  const perfect = valley.filter((n) => n === 3).length;
  function badge(title: string, goal: string, value: number, target: number) {
    return {
      title,
      goal,
      value: Math.min(value, target),
      target,
      earned: value >= target,
    };
  }
  return [
    badge("First Bite", "Feed Nomi", cleared, 1),
    badge("Star catcher", "Collect a star", stars, 1),
    badge("Perfect bounce", "Win with three stars", perfect, 1),
    badge("Halfway home", "Clear six islands", cleared, 6),
    badge("Starlight", "Collect 24 stars", stars, 24),
    badge("Valley hero", "Clear every Valley island", cleared, levels.length),
    badge("Sugar crown", "Perfect every Valley island", perfect, levels.length),
    ...(forest.length
      ? [
          badge(
            "Forest friend",
            "Clear every Forest island",
            forest.filter((n) => n >= 0).length,
            12,
          ),
          badge(
            "Honey crown",
            "Perfect every Forest island",
            forest.filter((n) => n === 3).length,
            12,
          ),
        ]
      : []),
    ...(bay.length
      ? [
          badge(
            "Bay explorer",
            "Clear every Bay island",
            bay.filter((n) => n >= 0).length,
            12,
          ),
          badge(
            "Pearl crown",
            "Perfect every Bay island",
            bay.filter((n) => n === 3).length,
            12,
          ),
        ]
      : []),
    ...(peaks.length
      ? [
          badge(
            "Summit club",
            "Clear every Peaks island",
            peaks.filter((n) => n >= 0).length,
            12,
          ),
          badge(
            "Frost crown",
            "Perfect every Peaks island",
            peaks.filter((n) => n === 3).length,
            12,
          ),
        ]
      : []),
    ...(moon.length
      ? [
          badge(
            "Royal guest",
            "Clear every Kingdom island",
            moon.filter((n) => n >= 0).length,
            12,
          ),
          badge(
            "Moon crown",
            "Perfect every Kingdom island",
            moon.filter((n) => n === 3).length,
            12,
          ),
        ]
      : []),
  ];
}

// Rebuild the pre-catch scores even if the save has already been published.
export function newBadges(
  scores: readonly number[],
  index: number,
  previous: number,
  score: number,
) {
  if (score <= previous) return [];
  const snapshot = [...scores];
  snapshot[index] = previous;
  const before = achievements(snapshot);
  snapshot[index] = score;
  return achievements(snapshot).filter(
    (badge, i) => badge.earned && !before[i].earned,
  );
}
export function levelPosition(index: number) {
  const row = Math.floor(index / 4),
    column = index % 4;
  return {
    x: 118 + (row === 1 ? 3 - column : column) * 186,
    y: 119 + row * 120 + Math.sin((column * Math.PI) / 1.5) * 10,
  };
}
