import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { campaignLevels } from "../src/game/valleyLevels.ts";

const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const config = JSON.parse(
  execFileSync(
    process.execPath,
    ["node_modules/expo/bin/cli", "config", "--type", "introspect", "--json"],
    { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
  ),
);
assert.equal(config.version, json("package.json").version);
assert.equal(config.orientation, "landscape");
assert.ok(config.ios.bundleIdentifier && config.android.package);
assert.ok(Number(config.ios.buildNumber) > 0 && config.android.versionCode > 0);
const { ios, android } = config._internal.modResults;
assert.equal(ios.infoPlist.NSMicrophoneUsageDescription, undefined);
assert.ok(!ios.infoPlist.UIBackgroundModes?.includes("audio"));
const permissions = android.manifest.manifest["uses-permission"]
  .map((p) => p.$)
  .filter((p) => p["tools:node"] !== "remove")
  .map((p) => p["android:name"]);
for (const name of permissions)
  assert.ok(
    !/RECORD_AUDIO|CAMERA|LOCATION|SYSTEM_ALERT_WINDOW|EXTERNAL_STORAGE|FOREGROUND_SERVICE/.test(
      name,
    ),
    name,
  );
console.log(
  "Resolved app config",
  config.version,
  config.android.package,
  config.ios.bundleIdentifier,
  permissions,
);
const dir = process.argv[2] ?? ".expo/phase16";
const metadata = json(join(dir, "metadata.json"));
const required = [
  "assets/THIRD_PARTY_NOTICES.txt",
  "assets/main-menu.png",
  "docs/first-bite-nomi.png",
  "docs/mascots/nomi.png",
  ...readdirSync("assets/sfx")
    .filter((f) => f.endsWith(".wav"))
    .map((f) => "assets/sfx/" + f),
];
for (const platform of ["android", "ios"]) {
  const { bundle, assets } = metadata.fileMetadata[platform];
  const data = readFileSync(join(dir, bundle));
  for (const l of campaignLevels)
    assert.ok(data.includes(l.title), platform + " missing " + l.title);
  for (const label of [
    "Open level editor",
    "Delete obstacle",
    "Device library",
    "three-star replay",
    "First Bite copy",
  ])
    assert.ok(!data.includes(label), platform + " unexpected " + label);
  const files = assets.map((a) => join(dir, a.path.replaceAll("\\", "/")));
  for (const file of files) assert.ok(statSync(file).size > 0, file);
  for (const name of required) {
    const bytes = readFileSync(name);
    assert.ok(
      files.some(
        (f) =>
          statSync(f).size === bytes.length && readFileSync(f).equals(bytes),
      ),
      platform + " missing " + name,
    );
  }
  console.log(
    platform,
    data.length,
    "bundle bytes,",
    assets.length,
    "assets,",
    required.length,
    "game files match,",
    campaignLevels.length,
    "level titles",
  );
}
