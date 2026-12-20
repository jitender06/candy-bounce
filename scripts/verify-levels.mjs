import { moonSolutions } from "../tests/moonSolutions.mjs";
import { peaksSolutions } from "../tests/peaksSolutions.mjs";
import { baySolutions } from "../tests/baySolutions.mjs";
import { forestSolutions } from "../tests/forestSolutions.mjs";
import { campaignLevels } from "../src/game/valleyLevels.ts";
import { solutions } from "../tests/solutions.mjs";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { parseDraft, verify } from "../src/editor/model.ts";

function check(label, draft) {
  const { perfect, message } = verify(draft);
  console.log(label, "·", draft.level.title, "·", message);
  if (!perfect) process.exitCode = 1;
}
function file(path) {
  try {
    if (statSync(path).isDirectory()) {
      const entries = readdirSync(path).filter((name) =>
        name.endsWith(".json"),
      );
      if (!entries.length) throw Error("No JSON files found");
      for (const name of entries) file(join(path, name));
    } else
      check(
        path,
        parseDraft(readFileSync(path, "utf8").replace(/^\uFEFF/, "")),
      );
  } catch (e) {
    console.error(path, e.message);
    process.exitCode = 1;
  }
}
const args = process.argv.slice(2);
if (!args.length)
  campaignLevels.forEach((level, i) =>
    check(String(i + 1), {
      level,
      solution: [
        ...solutions,
        ...forestSolutions,
        ...baySolutions,
        ...peaksSolutions,
        ...moonSolutions,
      ][i],
    }),
  );
else args.forEach(file);
