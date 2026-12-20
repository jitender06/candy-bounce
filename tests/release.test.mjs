import test from "node:test";
import assert from "node:assert/strict";
import { createScoreStorage } from "../src/services/scoreStorage.ts";
import {
  campaignLevels,
  progress,
  playableIndex,
  tips,
} from "../src/game/valleyLevels.ts";
import { worlds, achievements } from "../src/game/campaign.ts";
import { createGame, reduce } from "../src/game/engine.ts";
import { solutions } from "./solutions.mjs";
import { forestSolutions } from "./forestSolutions.mjs";
import { baySolutions } from "./baySolutions.mjs";
import { peaksSolutions } from "./peaksSolutions.mjs";
import { moonSolutions } from "./moonSolutions.mjs";
const routes = [
  ...solutions,
  ...forestSolutions,
  ...baySolutions,
  ...peaksSolutions,
  ...moonSolutions,
];
const ids = campaignLevels.map((l) => l.id);
function memory() {
  const data = new Map();
  return {
    data,
    async multiGet(keys) {
      return keys.map((k) => [k, data.get(k) ?? null]);
    },
    async getItem(k) {
      return data.get(k) ?? null;
    },
    async setItem(k, v) {
      data.set(k, v);
    },
  };
}
function open(db) {
  let state;
  const saves = createScoreStorage(db, ids, (s) => (state = s));
  return { ...saves, get: () => state };
}
test("a fresh install can finish all five worlds through pauses, retries and cold starts", async () => {
  const db = memory();
  assert.equal(worlds.length, 5);
  assert.equal(tips.length, 60);
  assert.equal(routes.length, 60);
  for (const [i, level] of campaignLevels.entries()) {
    const saves = open(db);
    await saves.loaded;
    const p = progress(saves.get().records);
    assert.equal(p.next, i);
    assert.equal(p.total, i * 3);
    assert.equal(playableIndex("60", p.next), i);
    let g = createGame(level);
    for (const [index, rope] of routes[i].entries())
      g = reduce(g, { type: "edit", index, rope });
    g = reduce(g, { type: "play" });
    for (let n = 0; n < 1600 && g.f.status === "fly"; n++) {
      if (n === 4) {
        g = reduce(g, { type: "retry" });
        assert.deepEqual(g.ropes, routes[i]);
        g = reduce(g, { type: "play" });
      }
      if (n === 12) {
        g = reduce(g, { type: "pause" });
        assert.equal(reduce(g, { type: "frame", seconds: 60 }), g);
        g = reduce(g, { type: "resume" });
      }
      g = reduce(g, {
        type: "frame",
        seconds: [1 / 144, 1 / 25, 1 / 90, 1 / 60, 0.12][n % 5],
      });
    }
    assert.equal(g.f.status, "won", level.title);
    assert.equal(g.f.mask, 7, level.title);
    await saves.record(level.id, 3);
    await saves.record(level.id, 0);
  }
  const end = open(db);
  await end.loaded;
  const result = progress(end.get().records);
  assert.equal(result.total, 180);
  assert.equal(result.complete, true);
  assert.equal(result.next, 59);
  assert.equal(achievements(result.scores).filter((a) => a.earned).length, 15);
});
test("failed startup reads and writes recover without overwriting a better save", async () => {
  const db = memory();
  db.data.set(ids[0], "3");
  const read = db.multiGet,
    write = db.setItem;
  db.multiGet = async () => {
    throw Error("unavailable");
  };
  const s = open(db);
  await s.loaded;
  assert.ok(s.get().loaded && s.get().warning);
  await s.record(ids[0], 1);
  db.multiGet = read;
  db.setItem = async () => {
    throw Error("full");
  };
  await s.record(ids[1], 0);
  assert.equal(s.get().records[ids[0]], 3);
  assert.equal(s.get().warning, true);
  db.setItem = write;
  await s.retry();
  assert.equal(s.get().warning, false);
  assert.equal(db.data.get(ids[0]), "3");
  assert.equal(db.data.get(ids[1]), "0");
});
test("a second win during a delayed write persists the higher score", async () => {
  const db = memory(),
    s = open(db);
  await s.loaded;
  let finish, start;
  const started = new Promise((r) => (start = r));
  const wait = new Promise((r) => (finish = r));
  db.setItem = async (k, v) => {
    start();
    await wait;
    db.data.set(k, v);
  };
  const first = s.record(ids[0], 1);
  await started;
  const improved = s.record(ids[0], 3);
  finish();
  await Promise.all([first, improved]);
  assert.equal(db.data.get(ids[0]), "3");
});
test("invalid saves, draft scores and malformed stage requests cannot unlock islands", async () => {
  const db = memory();
  for (const [i, n] of ["-1", "4", "3.0", " ", "2x", "NaN"].entries())
    db.data.set(ids[i], n);
  const saves = open(db);
  await saves.loaded;
  assert.deepEqual(saves.get().records, {});
  assert.throws(() => saves.record("draft", 3));
  assert.throws(() => saves.record(ids[0], 3.2));
  for (const raw of ["-1", "0", "1.2", "1e5", "NaN", "99", undefined])
    assert.equal(playableIndex(raw, 3), 3);
});
import { screenLayout, menuLayout } from "../src/game/layout.ts";
import { levelPosition } from "../src/game/campaign.ts";
for (const [width, height, left, right, top, bottom] of [
  [568, 320, 0, 0, 0, 0],
  [640, 360, 0, 0, 0, 0],
  [740, 360, 36, 0, 0, 0],
  [812, 375, 44, 44, 0, 21],
  [852, 393, 59, 59, 0, 21],
  [915, 412, 0, 42, 0, 24],
  [960, 400, 42, 0, 0, 12],
  [2400, 1080, 84, 0, 0, 0],
  [1024, 768, 0, 0, 24, 20],
  [1280, 800, 0, 0, 0, 0],
  [926, 428, 0, 64, 0, 0],
  [768, 650, 0, 0, 0, 16],
]) {
  test("full screen layout " + width + "x" + height, () => {
    const insets = { left, right, top, bottom };
    const layout = screenLayout(width, height, insets);
    const menu = menuLayout(width, height, insets);
    const inside = (x, y) =>
      assert.ok(
        x >= left - 0.001 &&
          x <= width - right + 0.001 &&
          y >= top - 0.001 &&
          y <= height - bottom + 0.001,
        JSON.stringify({ x, y, insets }),
      );
    for (const b of menu.buttons) {
      inside(b.left, b.top);
      inside(b.left + b.width, b.top + b.height);
    }
    assert.ok(menu.left <= menu.right);
    const { s } = layout;
    for (let i = 0; i < 12; i++) {
      const p = layout.distribute(levelPosition(i));
      inside(layout.left + (p.x - 74) * s, layout.top + (p.y - 48) * s);
      inside(layout.left + (p.x + 74) * s, layout.top + (p.y + 65) * s);
    }
    for (const [i, l] of campaignLevels.entries()) {
      for (const p of [
        l.start,
        l.mouth,
        ...l.stars,
        ...routes[i].flat().filter((p) => typeof p === "object"),
      ]) {
        const x = layout.left + p.x * s,
          y = layout.top + p.y * s;
        inside(x, y);
        const restored = layout.toWorld(x, y);
        assert.ok(Math.hypot(restored.x - p.x, restored.y - p.y) < 1e-6);
      }
    }
  });
}

import CanvasKitInit from "canvaskit-wasm";
import { menuShader } from "../src/game/menuShader.ts";
import { readFileSync } from "node:fs";

import { valleyShader } from "../src/game/valley.ts";
for (const [name, program, file] of [
  ["menu", menuShader, "../assets/main-menu.png"],
  ["level", valleyShader, "../docs/first-bite-nomi.png"],
]) {
  test(
    name + " paints both edges from top to bottom on wide phones and tablets",
    async () => {
      const C = await CanvasKitInit();
      const art = C.MakeImageFromEncoded(
        readFileSync(new URL(file, import.meta.url)),
      );
      const source = art.makeShaderOptions(
        C.TileMode.Clamp,
        C.TileMode.Clamp,
        C.FilterMode.Linear,
        C.MipmapMode.None,
      );
      const effect = C.RuntimeEffect.Make(program, console.error);
      assert.ok(effect);
      for (const [width, height, left, right, bottom] of [
        [400, 180, 21, 0, 9],
        [420, 180, 0, 24, 0],
        [320, 180, 0, 0, 0],
        [240, 180, 0, 0, 6],
      ]) {
        const layout = menuLayout(width, height, {
          left,
          right,
          top: 0,
          bottom,
        });
        const surface = C.MakeSurface(width, height);
        const paint = new C.Paint();
        const shader = effect.makeShaderWithChildren(
          name === "level"
            ? [width, height, 1.2]
            : [layout.left, layout.right, layout.top, layout.s],
          [source],
        );
        paint.setShader(shader);
        const canvas = surface.getCanvas();
        canvas.clear(C.TRANSPARENT);
        canvas.drawPaint(paint);
        const pixels = canvas.readPixels(0, 0, {
          width,
          height,
          alphaType: C.AlphaType.Unpremul,
          colorType: C.ColorType.RGBA_8888,
          colorSpace: C.ColorSpace.SRGB,
        });
        for (const x of [0, 1, width - 2, width - 1]) {
          const colors = new Set();
          for (let y = 0; y < height; y++) {
            const p = 4 * (y * width + x);
            assert.equal(pixels[p + 3], 255);
            colors.add(pixels[p]);
          }
          assert.ok(colors.size > 15, "edge should contain sky detail");
        }
        paint.delete();
        shader.delete();
        surface.delete();
      }
      source.delete();
      art.delete();
      effect.delete();
    },
  );
}

import { cloudShader } from "../src/game/cloudShader.ts";
test("Choose World clouds sweep up, cover the route change and fully clear the map", async () => {
  const C = await CanvasKitInit();
  const art = C.MakeImageFromEncoded(
    readFileSync(new URL("../docs/first-bite-nomi.png", import.meta.url)),
  );
  const source = art.makeShaderOptions(
    C.TileMode.Clamp,
    C.TileMode.Clamp,
    C.FilterMode.Linear,
    C.MipmapMode.None,
  );
  const effect = C.RuntimeEffect.Make(cloudShader, console.error);
  assert.ok(effect);
  for (const width of [160, 280]) {
    const height = 120;
    const surface = C.MakeSurface(width, height);
    const canvas = surface.getCanvas();
    const paint = new C.Paint();
    for (const t of [0, 0.22, 0.44, 0.48, 0.5, 0.52, 0.56, 0.78, 1]) {
      const shader = effect.makeShaderWithChildren(
        [width, height, t],
        [source],
      );
      paint.setShader(shader);
      canvas.clear(C.TRANSPARENT);
      canvas.drawPaint(paint);
      const pixels = canvas.readPixels(0, 0, {
        width,
        height,
        alphaType: C.AlphaType.Unpremul,
        colorType: C.ColorType.RGBA_8888,
        colorSpace: C.ColorSpace.SRGB,
      });
      const alpha = pixels.filter((_, i) => i % 4 === 3);
      if (t >= 0.44 && t <= 0.56) assert.ok(alpha.every((a) => a === 255));
      if (t === 0.22 || t === 0.78) {
        assert.equal(alpha[0], t === 0.22 ? 0 : 255);
        assert.equal(alpha.at(-1), t === 0.22 ? 255 : 0);
      }
      if (t === 0 || t === 1) assert.ok(alpha.every((a) => a === 0));
      shader.delete();
    }
    paint.delete();
    surface.delete();
  }
  source.delete();
  art.delete();
  effect.delete();
});

import { worldStop } from "../src/game/chart.ts";
test("all five world targets stay in the safe area without overlapping", () => {
  for (const [w, h, left, right] of [
    [640, 360, 44, 0],
    [915, 412, 0, 48],
    [1024, 768, 0, 0],
    [960, 360, 32, 32],
  ]) {
    const page = screenLayout(w, h, { left, right, top: 8, bottom: 16 });
    const rects = worlds.map((_, i) => {
      const stop = worldStop(i),
        center = page.distribute(stop);
      const x = page.left + center.x * page.s,
        half = (stop.width * page.s) / 2;
      const a = x - half,
        b = x + half,
        c = page.top + stop.hitTop * page.s,
        d = page.top + stop.hitBottom * page.s;
      assert.ok(a >= left && b <= w - right && c >= 8 && d <= h - 16);
      assert.ok(b - a >= 44 && d - c >= 44);
      return { a, b, c, d };
    });
    for (const [i, r] of rects.entries())
      for (const other of rects.slice(i + 1)) {
        assert.ok(r.b <= other.a || r.d <= other.c || other.d <= r.c);
      }
  }
});

import { pauseLayout } from "../src/game/pauseLayout.ts";
test("pause actions fit inside the safe screen with separate child-friendly targets", () => {
  for (const [w, h] of [
    [480, 256],
    [568, 288],
    [640, 320],
    [812, 375],
    [1024, 768],
  ]) {
    const { s, boxes } = pauseLayout(w, h);
    assert.ok(360 * s <= w && 308 * s <= h);
    assert.ok(
      boxes.resume.w > boxes.retry.w && boxes.resume.h > boxes.levels.h,
    );
    const targets = Object.entries(boxes).map(([id, b]) => {
      const extra = Math.max(
        ["help", "sound"].includes(id) ? 5 : 3,
        (44 - b.h * s) / 2,
      );
      const x = b.x * s - extra,
        y = b.y * s - extra,
        right = (b.x + b.w) * s + extra,
        bottom = (b.y + b.h) * s + extra;
      assert.ok(x >= 0 && y >= 0 && right <= 360 * s && bottom <= 308 * s);
      assert.ok(right - x >= 43.99 && bottom - y >= 43.99);
      return { x, y, right, bottom };
    });
    for (const [i, a] of targets.entries())
      for (const b of targets.slice(i + 1)) {
        assert.ok(
          a.right <= b.x ||
            b.right <= a.x ||
            a.bottom <= b.y ||
            b.bottom <= a.y,
        );
      }
  }
});
