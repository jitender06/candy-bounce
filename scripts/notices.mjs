import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import assert from "node:assert/strict";
const read = (file) =>
  readFileSync(file, "utf8")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .trim();
const packages = JSON.parse(read("package-lock.json")).packages;
const groups = new Map(),
  included = new Set();
function add(label, body) {
  assert(body.length > 100 && !body.includes("\u0000"), label);
  if (!groups.has(body)) groups.set(body, new Set());
  groups.get(body).add(label);
}
const upstream = (name) => read("legal/" + name + ".txt");
function missing(name, dir) {
  if (name === "expo-router") return read("node_modules/expo/LICENSE");
  if (name === "@react-native/debugger-frontend")
    return upstream("debugger") + "\n\n" + upstream("chromium");
  if (name.startsWith("@react-native/"))
    return read("node_modules/react-native/LICENSE");
  if (name.startsWith("metro") || name === "ob1") return upstream("metro");
  if (name.startsWith("flow-")) return upstream("flow");
  if (name.startsWith("react-native-skia-")) return upstream("skia-binaries");
  if (
    [
      "react-devtools-core",
      "client-only",
      "server-only",
      "babel-plugin-react-compiler",
    ].includes(name)
  )
    return read("node_modules/react/LICENSE");
  if (name === "bplist-parser")
    return read(dir + "/README.md")
      .split("## License")[1]
      .trim();
  const alias = {
    "fb-dotslash": "dotslash",
    "hermes-compiler": "hermes",
    "jimp-compact": "jimp",
  };
  return upstream(alias[name] ?? name);
}
for (const dir of Object.keys(packages).sort()) {
  const entry = packages[dir];
  if (!dir || entry.dev) continue;
  if (!existsSync(dir) && entry.optional) continue;
  const pkg = JSON.parse(read(dir + "/package.json"));
  assert.equal(
    pkg.version,
    entry.version,
    dir + " version differs from lockfile",
  );
  const files = readdirSync(dir)
    .filter(
      (n) =>
        /^(licen[cs]e|copying|notice|unlicense|third.party.notices)/i.test(n) &&
        statSync(dir + "/" + n).isFile(),
    )
    .sort();
  const texts = files.map((n) => read(dir + "/" + n));
  if (!files.some((n) => /^(licen[cs]e|copying|unlicense)/i.test(n)))
    texts.unshift(missing(pkg.name, dir));
  const repo =
    typeof pkg.repository === "string" ? pkg.repository : pkg.repository?.url;
  add(
    pkg.name +
      "@" +
      pkg.version +
      " (" +
      entry.license +
      ")" +
      (repo ? "  " + repo : ""),
    texts.join("\n\n"),
  );
  included.add(dir);
}
for (const name of Object.keys(packages[""].dependencies))
  assert(included.has("node_modules/" + name), name);
add("Skia graphics engine m154 (BSD-3-Clause)", upstream("skia"));
add(
  "react-helmet-async (vendored by expo-router)",
  read("node_modules/expo-router/vendor/react-helmet-async/LICENSE"),
);
const output =
  [
    "Candy Bounce — Third-party notices\n\nThis file includes open-source software used by the app and its build tools.\nIdentical notices are grouped. Each applies to the packages listed immediately above it.",
    ...[...groups].map(([body, names]) =>
      [...[...names].sort(), "", body].join("\n"),
    ),
  ].join("\n\n" + "=".repeat(72) + "\n\n") + "\n";
const dest = "assets/THIRD_PARTY_NOTICES.txt";
if (process.argv.includes("--check"))
  assert(
    read(dest) === output.trim(),
    "Run npm run notices to refresh third-party notices",
  );
else writeFileSync(dest, output);
console.log(
  included.size,
  "installed package paths,",
  groups.size,
  "notice groups,",
  Buffer.byteLength(output),
  "bytes",
);
