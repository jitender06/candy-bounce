import { campaignLevels } from "../src/game/valleyLevels.ts";
import { solutions } from "../tests/solutions.mjs";
import { forestSolutions } from "../tests/forestSolutions.mjs";
import { baySolutions } from "../tests/baySolutions.mjs";
import { peaksSolutions } from "../tests/peaksSolutions.mjs";
import { moonSolutions } from "../tests/moonSolutions.mjs";
import { verify } from "../src/editor/model.ts";
const routes = [
  ...solutions,
  ...forestSolutions,
  ...baySolutions,
  ...peaksSolutions,
  ...moonSolutions,
];
const results = campaignLevels.map((level, i) => {
  let seed = (i + 1) * 137;
  const jitter = () => ((seed = (seed * 16807) % 2147483647) % 9) - 4;
  let wins = 0,
    perfect = 0,
    invalid = 0;
  for (let trial = 0; trial < 100; trial++) {
    const solution = routes[i].map(([a, b, bend]) =>
      [a, b]
        .map(({ x, y }) => ({ x: x + jitter(), y: y + jitter() }))
        .concat(bend ?? 0),
    );
    const result = verify({ level, solution });
    if (result.perfect) perfect++;
    if (result.message.includes("/3 stars")) wins++;
    else if (!result.message.startsWith("Miss")) invalid++;
  }
  return { level: level.title, wins, perfect, invalid };
});
for (let w = 0; w < 5; w++) {
  const group = results.slice(w * 12, w * 12 + 12);
  console.log(
    "World",
    w + 1,
    group.reduce((sum, r) => sum + r.wins, 0),
    "/ 1200 catches",
    group.reduce((sum, r) => sum + r.perfect, 0),
    "perfect",
  );
}
const low = results.filter((r) => r.wins < 55 || r.invalid > 10);
console.log(
  "Total catches",
  results.reduce((sum, r) => sum + r.wins, 0),
  "of",
  results.length * 100,
);
if (low.length) console.table(low);
