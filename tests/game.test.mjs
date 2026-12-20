import { moonSolutions } from "./moonSolutions.mjs";
import { peaksSolutions } from "./peaksSolutions.mjs";
import { baySolutions } from "./baySolutions.mjs";
import { forestSolutions } from "./forestSolutions.mjs";
import {
  fitStroke,
  at,
  adjust,
  closest,
  lengthOf,
  valid,
  grip,
  distance,
} from "../src/game/rope.ts";
import { initial, tick } from "../src/game/flight.ts";
import { reaction, pose } from "../src/game/nomi.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { reduce, createGame } from "../src/game/engine.ts";
import { firstBite, viewport } from "../src/game/level.ts";
const rope = [
  { x: 80, y: 300 },
  { x: 330, y: 400 },
];
const base = createGame(firstBite);
const setup = reduce(base, { type: "edit", rope });
const play = reduce(setup, { type: "play" });
const frame = (g, hz = 60) => reduce(g, { type: "frame", seconds: 1 / hz });
function finish(g, hz) {
  for (let i = 0; i < 2000 && g.f.status === "fly"; i++) g = frame(g, hz);
  return g;
}
test("First Bite three-star replay is identical at 30,60,90,120 Hz", () => {
  const win = finish(play, 60);
  assert.equal(win.f.status, "won");
  assert.equal(win.f.mask, 7);
  for (const hz of [30, 90, 120]) assert.deepEqual(finish(play, hz).f, win.f);
  assert.equal(play.f.age, 0);
  assert.equal(play.f.trail.length, 0);
});
test("pause preserves state and trajectory", () => {
  const paused = reduce(frame(play), { type: "pause" });
  assert.equal(frame(paused), paused);
  assert.deepEqual(finish(reduce(paused, { type: "resume" })), finish(play));
});
test("miss resets stars and shows trail", () => {
  const miss = finish(reduce(base, { type: "play" }));
  assert.equal(miss.f.status, "ready");
  assert.equal(miss.f.mask, 0);
  assert.ok(miss.f.trail.length);
});
test("retry keeps rope and ignores edits midflight", () => {
  assert.equal(reduce(play, { type: "edit", rope: null }), play);
  assert.deepEqual(reduce(play, { type: "retry" }).ropes[0], rope);
});
test("reject overlap and excessive length, undo removal", () => {
  for (const r of [
    [firstBite.start, { x: 300, y: 80 }],
    [
      { x: 50, y: 100 },
      { x: 500, y: 100 },
    ],
  ]) {
    assert.equal(reduce(setup, { type: "edit", rope: r }), setup);
  }
  const removed = reduce(setup, { type: "edit", rope: null });
  const undone = reduce(removed, { type: "undo" });
  assert.deepEqual(undone.ropes, setup.ropes);
  assert.deepEqual(reduce(undone, { type: "redo" }), removed);
  assert.deepEqual(reduce(undone, { type: "edit", rope }).future, []);
});
test("world transforms round trip across phones and tablets", () => {
  for (const [w, h] of [
    [640, 360],
    [2400, 1080],
    [1024, 768],
  ]) {
    const v = viewport(w, h);
    for (const p of [...rope, firstBite.mouth, firstBite.start]) {
      const q = v.toWorld(p.x * v.s + v.left, p.y * v.s + v.top);
      assert.ok(Math.hypot(p.x - q.x, p.y - q.y) < 1e-6);
    }
  }
});
test("Nomi follows the winning flight and holds her mouth still", () => {
  let g = play;
  const seen = new Set();
  for (let i = 0; i < 500; i++) {
    const state = reaction(g.f, firstBite.mouth);
    seen.add(state);
    if (state === "catch") {
      const p = pose(state, i / 60, g.f, firstBite.mouth);
      assert.deepEqual([p.open, p.tilt, p.lift, p.stretch], [true, 0, 0, 1]);
    }
    if (g.f.status !== "fly") break;
    g = frame(g);
  }
  assert.deepEqual([...seen], ["watch", "brace", "spring", "catch", "perfect"]);
});
test("Nomi sleeps, wakes and tracks the finger", () => {
  const m = firstBite.mouth;
  assert.ok(pose("idle", 5.8, base.f, m).hunger > 0.9);
  assert.ok(pose("idle", 19, base.f, m).sleep);
  const finger = { x: 760, y: 320 };
  const state = reaction(base.f, m, finger);
  assert.equal(state, "draw");
  const p = pose(state, 0, finger, m);
  assert.ok(!p.sleep && p.gazeX > 0 && p.gazeY > 0);
});
test("separate miss, near-miss and reward reactions", () => {
  const m = firstBite.mouth;
  assert.equal(
    reaction({ ...play.f, x: m.x + 45, y: m.y - 46, vx: 300 }, m),
    "startled",
  );
  assert.equal(reaction(finish(reduce(base, { type: "play" })).f, m), "miss");
  const caught = { ...play.f, status: "won", mask: 3 };
  assert.equal(reaction(caught, m), "chew");
  assert.equal(pose("chew", 0.75, caught, m).sparks, 0);
  const perfect = pose("perfect", 0.75, caught, m);
  assert.ok(perfect.hop > 0 && perfect.sparks > 0);
});
const curve = [{ x: 110, y: 300 }, { x: 345, y: 348 }, 0.2];
test("a hand-drawn arc fits in either direction and clears First Bite", () => {
  const points = Array.from({ length: 25 }, (_, i) => at(curve, i / 24));
  for (const path of [points, points.slice().reverse()]) {
    const r = fitStroke(path.slice(0, -1), path.at(-1), 300);
    assert.ok(distance(at(r, 0.5), at(curve, 0.5)) < 0.001);
    assert.ok(lengthOf(r) > distance(r[0], r[1]));
    assert.ok(distance(closest(r, points[5]), points[5]) < 0.01);
    const run = reduce(reduce(base, { type: "edit", rope: r }), {
      type: "play",
    });
    const win = finish(run);
    assert.equal(win.f.status, "won");
    assert.equal(win.f.mask, 7);
    for (const hz of [30, 90, 120]) assert.deepEqual(finish(run, hz).f, win.f);
  }
});
test("grips change curvature, position or one endpoint within the length budget", () => {
  const m = at(curve, 0.5);
  assert.equal(grip(curve, m), "bend");
  assert.equal(grip(curve, at(curve, 0.25)), "slide");
  const bent = adjust(curve, "bend", m, { x: m.x, y: m.y + 180 }, 300);
  assert.deepEqual(bent.slice(0, 2), curve.slice(0, 2));
  assert.ok(lengthOf(bent) <= 300 && lengthOf(bent) > 299.9);
  const moved = adjust(curve, "slide", m, { x: m.x + 20, y: m.y }, 300);
  assert.ok(Math.abs(moved[0].x - 130) < 1e-8);
  assert.equal(moved[2], curve[2]);
  const extended = adjust(curve, "start", curve[0], { x: -500, y: 200 }, 300);
  assert.deepEqual(extended[1], curve[1]);
  assert.ok(Math.abs(lengthOf(extended) - 300) < 0.001);
  assert.ok(!valid([{ x: 100, y: 410 }, { x: 310, y: 410 }, 0.3], firstBite));
});
test("stronger impacts stretch further, rebound loses speed and respects local slope", () => {
  function bounce(speed, x) {
    const f = { ...initial(firstBite), status: "fly", x, y: 280, vy: speed };
    const bowl = [{ x: 105, y: 280 }, { x: 305, y: 280 }, 0.2];
    for (let i = 0; i < 40 && !f.hold; i++) tick(f, [bowl], firstBite);
    assert.ok(f.hold);
    const depth = f.impact.depth;
    const rest = { x: f.x, y: f.y };
    while (f.hold) tick(f, [bowl], firstBite);
    assert.equal(f.dip, 0);
    assert.ok(distance(f, rest) < 0.001);
    return { depth, vx: f.vx, vy: f.vy };
  }
  const fast = bounce(600, 205);
  assert.ok(fast.depth > bounce(250, 205).depth);
  assert.ok(Math.abs(fast.vx) < 0.01 && fast.vy < 0);
  assert.ok(bounce(500, 165).vx > 0 && bounce(500, 245).vx < 0);
});
test("two ropes have independent budgets, reject crossings and collide by index", () => {
  const second = [{ x: 400, y: 180 }, { x: 510, y: 190 }, 0.2];
  const multi = reduce(createGame({ ...firstBite, ropeCount: 2 }), {
    type: "edit",
    rope: second,
  });
  const both = reduce(multi, { type: "edit", rope: curve, index: 1 });
  assert.equal(both.ropes.length, 2);
  assert.equal(
    reduce(both, {
      type: "edit",
      rope: [
        { x: 450, y: 100 },
        { x: 450, y: 300 },
      ],
      index: 1,
    }),
    both,
  );
  assert.equal(reduce(setup, { type: "edit", rope: second, index: 1 }), setup);
  let g = reduce(both, { type: "play" });
  for (let i = 0; i < 120 && !g.f.hold; i++) g = frame(g);
  assert.equal(g.f.impact.index, 1);
  assert.deepEqual(
    finish(reduce(reduce(g, { type: "pause" }), { type: "resume" })),
    finish(g),
  );
});
import { cues, lesson, demoRope } from "../src/game/feedback.ts";
import { readFileSync } from "node:fs";
test("First Bite cues follow actual flight events exactly once", () => {
  let g = play,
    events = [],
    prev = { score: 0, bounces: 0, won: false };
  for (let i = 0; i < 500 && g.f.status === "fly"; i++) {
    g = frame(g);
    const now = {
      score: [1, 2, 4].filter((b) => b & g.f.mask).length,
      bounces: g.bounces,
      won: g.f.status === "won",
    };
    events.push(...cues(prev, now));
    assert.deepEqual(cues(now, now), []);
    prev = now;
  }
  assert.deepEqual(events, ["star1", "bounce", "star2", "star3", "perfect"]);
  const reset = { score: 0, won: false, bounces: prev.bounces };
  assert.deepEqual(cues(prev, reset), []);
  assert.deepEqual(cues(reset, { ...reset, won: true }), ["catch"]);
});
test("tutorial reacts to drawing, a miss and an adjustment", () => {
  assert.equal(lesson(0, false), "draw");
  assert.equal(lesson(0, true), "draw");
  assert.equal(lesson(1, false), "play");
  assert.equal(lesson(1, true), "adjust");
});
test("tracing the tutorial gesture wins all three First Bite stars", () => {
  for (const n of [6, 30, 90]) {
    const points = Array.from({ length: n }, (_, i) => at(demoRope, i / n));
    const traced = fitStroke(points, demoRope[1], firstBite.maxLength);
    const drawn = reduce(base, { type: "edit", rope: traced });
    const win = finish(reduce(drawn, { type: "play" }), 60);
    assert.equal(win.f.status, "won");
    assert.equal(win.f.mask, 7);
  }
});
test("local sound cues are valid non-silent PCM with headroom", () => {
  for (const name of [
    "tap",
    "drop",
    "breeze",
    "knock",
    "boing",
    "syrup",
    "pop",
    "shell",
    "slide",
    "frost",
    "lunar",
    "gate",
    "pluck",
    "bounce",
    "star1",
    "star2",
    "star3",
    "catch",
    "perfect",
  ]) {
    const file = readFileSync(
      new URL("../assets/sfx/" + name + ".wav", import.meta.url),
    );
    assert.equal(file.toString("ascii", 0, 4), "RIFF");
    assert.equal(file.readUInt32LE(40), file.length - 44);
    assert.equal(file.readUInt32LE(24), 24000);
    const peak = new Int16Array(
      file.buffer,
      file.byteOffset + 44,
      (file.length - 44) / 2,
    ).reduce((m, s) => Math.max(m, Math.abs(s)), 0);
    assert.ok(peak > 1000 && peak < 32000);
  }
});
import {
  worlds,
  levels,
  achievements,
  newBadges,
  levelPosition,
} from "../src/game/campaign.ts";
test("world map has twelve distinct targets and a continuous winding route", () => {
  assert.equal(worlds.length, 5);
  assert.equal(levels[0], firstBite.title);
  assert.equal(levels.length, 12);
  const points = levels.map((_, i) => levelPosition(i));
  for (const [i, p] of points.entries()) {
    assert.ok(p.x >= 74 && p.x <= 726 && p.y > 105 && p.y < 390);
    if (i) assert.ok(distance(p, points[i - 1]) < 195);
    for (const other of points.slice(i + 1)) assert.ok(distance(other, p) > 95);
  }
});
test("a zero-star win counts and only a perfect catch unlocks every achievement", () => {
  for (const [best, n] of [
    [-1, 0],
    [0, 1],
    [1, 2],
    [2, 2],
    [3, 3],
  ])
    assert.equal(achievements([best]).filter((a) => a.earned).length, n);
});
import {
  example,
  verify,
  parseDraft,
  issue,
  ropeIssue,
  moveObject,
  addObstacle,
} from "../src/editor/model.ts";
import { repel, wind } from "../src/game/obstacles.ts";
test("draft export and replay match a full game and keep campaign data immutable", () => {
  const restored = parseDraft(JSON.stringify(example)),
    trace = [];
  const check = verify(restored, trace);
  assert.equal(check.perfect, true);
  assert.ok(trace.length > 20);
  assert.deepEqual(verify(restored), check);
  const setup = reduce(createGame(restored.level), {
    type: "edit",
    rope: restored.solution[0],
  });
  const f = finish(reduce(setup, { type: "play" })).f;
  assert.equal(f.status, "won");
  assert.equal(f.mask, 7);
  assert.ok(check.message.includes(String(f.age)));
  assert.equal(verify({ ...restored, solution: [] }).perfect, false);
  const moved = moveObject(restored.level, 4, { x: 700, y: 95 });
  assert.equal(verify({ ...restored, level: moved }).perfect, false);
  assert.deepEqual(restored.level.stars, firstBite.stars);
});
test("reject bad imports, overlaps and invalid allowances", () => {
  const l = example.level;
  for (const edit of [
    { stars: [] },
    { start: l.stars[1] },
    { gravity: 0 },
    { elasticity: 2 },
    { ropeCount: 8 },
    { mouth: { x: 790, y: 400 } },
    { obstacles: [{ kind: "fan", x: 340, y: 300, radius: 25 }] },
  ]) {
    assert.throws(() =>
      parseDraft(JSON.stringify({ ...example, level: { ...l, ...edit } })),
    );
  }
  assert.throws(() => parseDraft("broken"));
  assert.throws(() =>
    parseDraft(JSON.stringify({ ...example, solution: [[{ x: 0, y: 0 }]] })),
  );
  assert.equal(issue(addObstacle(addObstacle(l, "rock"), "fan")), "");
});
test("rock and fan housings block ropes and reflect the candy with energy loss", () => {
  for (const kind of ["rock", "fan"]) {
    const l = addObstacle(firstBite, kind),
      o = l.obstacles[0];
    const r = [
      { x: o.x - 65, y: o.y },
      { x: o.x + 65, y: o.y },
    ];
    assert.ok(ropeIssue(l, [r]));
    const ball = { x: o.x, y: o.y - 40, vx: 10, vy: 400 };
    repel(ball, o);
    assert.ok(ball.vy < 0 && ball.vy > -400);
    assert.equal(ball.vx, 10);
    assert.equal(ball.y, o.y - o.radius - 21);
  }
});
test("wind has a bounded directional field and ropes may cross the air", () => {
  const l = addObstacle(firstBite, "fan"),
    o = l.obstacles[0];
  const b = { x: o.x, y: o.y - 80, vx: 0, vy: 0 };
  wind(b, o, 0.1);
  assert.equal(b.vy, -130);
  assert.equal(
    ropeIssue(l, [
      [
        { x: o.x - 50, y: b.y },
        { x: o.x + 50, y: b.y },
      ],
    ]),
    "",
  );
  wind(b, { ...o, direction: "down" }, 0.1);
  assert.equal(b.vy, -130);
  b.x += o.radius + 3;
  wind(b, o, 0.1);
  assert.equal(b.vy, -130);
  b.y = o.y;
  wind(b, { ...o, direction: "right" }, 0.1);
  assert.equal(b.vx, 130);
});
test("gravity and elasticity affect the actual gameplay solver", () => {
  const fall = (gravity) =>
    frame(reduce(createGame({ ...firstBite, gravity }), { type: "play" })).f.vy;
  assert.ok(fall(800) > fall(400));
  const bounce = (elasticity) => {
    let g = reduce(
      { ...setup, level: { ...setup.level, elasticity } },
      { type: "play" },
    );
    for (let i = 0; i < 120 && !g.f.hold; i++) g = frame(g);
    return Math.hypot(g.f.vx, g.f.vy);
  };
  assert.ok(bounce(0.95) > bounce(0.45));
});
import {
  valleyLevels,
  campaignLevels,
  progress,
  playableIndex,
} from "../src/game/valleyLevels.ts";
import { solutions, upperRoute } from "./solutions.mjs";

function launch(level, ropes) {
  const ready = ropes.reduce(
    (g, rope, index) => reduce(g, { type: "edit", rope, index }),
    createGame(level),
  );
  assert.deepEqual(ready.ropes, ropes);
  return reduce(ready, { type: "play" });
}
campaignLevels.forEach((level, i) =>
  test(level.id + " collects three stars at four frame rates", () => {
    const start = launch(
      level,
      [
        ...solutions,
        ...forestSolutions,
        ...baySolutions,
        ...peaksSolutions,
        ...moonSolutions,
      ][i],
    );
    let g = start;
    const hits = new Set();
    for (let t = 0; t < 2000 && g.f.status === "fly"; t++) {
      g = frame(g, 120);
      if (g.f.impact) hits.add(g.f.impact.index);
    }
    assert.equal(g.f.status, "won");
    assert.equal(g.f.mask, 7);
    assert.equal(hits.size, level.ropeCount);
    for (const hz of [30, 60, 90]) assert.deepEqual(finish(start, hz).f, g.f);
  }),
);
test("Two Routes also allows an upper catch", () => {
  const { f } = finish(launch(valleyLevels[8], upperRoute), 60);
  assert.equal(f.status, "won");
  assert.ok([1, 2, 4].includes(f.mask));
});
test("each catch unlocks one more stage even with zero stars", () => {
  assert.equal(valleyLevels.length, 12);
  const records = {};
  for (const [i, l] of campaignLevels.entries()) {
    const p = progress(records);
    assert.equal(p.next, i);
    assert.equal(p.complete, false);
    assert.equal(playableIndex("60", p.next), i);
    assert.equal(playableIndex("1", p.next), 0);
    records[l.id] = 0;
  }
  assert.equal(progress(records).complete, true);
  assert.equal(progress(records).next, 59);
  assert.equal(
    progress(Object.fromEntries(valleyLevels.map((l) => [l.id, 3]))).total,
    36,
  );
});
test("badges recognize old saves and only celebrate improvements once", () => {
  const scores = Array(12).fill(-1);
  assert.equal(newBadges(scores, 0, -1, 3).length, 3);
  scores[0] = 3;
  assert.equal(newBadges(scores, 0, -1, 3).length, 3);
  assert.deepEqual(newBadges(scores, 0, 3, 2), []);
  assert.deepEqual(newBadges(scores, 0, 3, 3), []);
  scores.fill(0);
  assert.deepEqual(
    achievements(scores)
      .filter((a) => a.earned)
      .map((a) => a.title),
    ["First Bite", "Halfway home", "Valley hero"],
  );
  scores.fill(2);
  assert.equal(
    achievements(scores).find((a) => a.title === "Starlight").earned,
    true,
  );
  scores.fill(3);
  assert.deepEqual(
    newBadges(scores, 11, 2, 3).map((a) => a.title),
    ["Sugar crown"],
  );
  assert.ok(achievements(scores).every((a) => a.earned));
});
test("a completed Valley save opens Berry Boing and retains its badges", () => {
  const records = Object.fromEntries(valleyLevels.map((l) => [l.id, 3]));
  const migrated = progress(records);
  assert.equal(migrated.next, 12);
  assert.equal(campaignLevels[migrated.next].title, "Berry Boing");
  assert.equal(achievements(migrated.scores).filter((a) => a.earned).length, 7);
  assert.equal(new Set(campaignLevels.map((l) => l.id)).size, 60);
  const full = progress(
    Object.fromEntries(campaignLevels.map((l) => [l.id, 3])),
  );
  assert.equal(full.total, 180);
  assert.equal(achievements(full.scores).filter((a) => a.earned).length, 15);
});
test("the forest solutions use every berry and honey drop", () => {
  for (const [i, level] of campaignLevels.slice(12, 24).entries()) {
    const solution = forestSolutions[i];
    assert.ok(
      level.obstacles.some((o) => o.kind === "spring" || o.kind === "honey"),
    );
    for (const o of level.obstacles) {
      if (o.kind === "rock") continue;
      const without = {
        ...level,
        obstacles: level.obstacles.filter((a) => a !== o),
      };
      assert.equal(
        verify({ level: without, solution }).perfect,
        false,
        level.title,
      );
    }
  }
});

test("a Forest save unlocks the Bay without giving away its badges", () => {
  const p = progress(
    Object.fromEntries(campaignLevels.slice(0, 24).map((l) => [l.id, 3])),
  );
  assert.equal(p.next, 24);
  assert.equal(p.total, 72);
  assert.equal(campaignLevels[p.next].title, "Pop Up");
  assert.equal(achievements(p.scores).filter((a) => a.earned).length, 9);
  assert.deepEqual(
    achievements(p.scores)
      .filter((a) => !a.earned)
      .map((a) => a.title),
    [
      "Bay explorer",
      "Pearl crown",
      "Summit club",
      "Frost crown",
      "Royal guest",
      "Moon crown",
    ],
  );
});
test("Bay routes trigger each lift and shell launch, and retry restores bubbles", () => {
  for (const [i, level] of campaignLevels.slice(24, 36).entries()) {
    const solution = baySolutions[i];
    const win = finish(launch(level, solution), 120);
    const bubbles = level.obstacles.reduce(
      (mask, o, j) => (o.kind === "bubble" ? mask | (1 << j) : mask),
      0,
    );
    assert.equal(win.f.popped, bubbles, level.title);
    assert.equal(reduce(win, { type: "retry" }).f.popped, 0);
    for (const o of level.obstacles.filter((o) => o.kind !== "rock")) {
      const without = {
        ...level,
        obstacles: level.obstacles.filter((a) => a !== o),
      };
      assert.equal(
        verify({ level: without, solution }).perfect,
        false,
        level.title,
      );
    }
  }
});
test("a bubble lifts only once and a shell redirects a top landing", () => {
  const o = { kind: "bubble", x: 280, y: 250, radius: 40 };
  const level = { ...firstBite, obstacles: [o] };
  const f = { ...initial(level), x: 280, y: 190, vy: 100, status: "fly" };
  tick(f, [], level);
  assert.equal(f.vy, -340);
  Object.assign(f, { y: 190, vy: 100 });
  tick(f, [], level);
  assert.ok(f.vy > 0);
  o.kind = "shell";
  Object.assign(f, { y: 190, vy: 100 });
  tick(f, [], level);
  assert.equal(f.vx, 370);
  assert.equal(f.vy, -240);
});
test("a complete Bay save opens Ice Slide without granting Peaks badges", () => {
  const p = progress(
    Object.fromEntries(campaignLevels.slice(0, 36).map((l) => [l.id, 3])),
  );
  assert.equal(p.next, 36);
  assert.equal(p.total, 108);
  assert.equal(campaignLevels[p.next].title, "Ice Slide");
  assert.deepEqual(
    achievements(p.scores)
      .filter((a) => !a.earned)
      .map((a) => a.title),
    ["Summit club", "Frost crown", "Royal guest", "Moon crown"],
  );
});
test("each Peaks route needs its special pieces and retry restores flakes", () => {
  for (const [i, level] of campaignLevels.slice(36, 48).entries()) {
    const solution = peaksSolutions[i];
    const win = finish(launch(level, solution), 120);
    const flakes = level.obstacles.reduce(
      (mask, o, j) => (o.kind === "flake" ? mask | (1 << j) : mask),
      0,
    );
    assert.equal(win.f.popped, flakes, level.title);
    const reset = reduce(win, { type: "retry" });
    assert.equal(reset.f.popped, 0);
    assert.equal(reset.f.floatTicks, 0);
    for (const o of level.obstacles.filter((o) => o.kind !== "rock")) {
      const without = {
        ...level,
        obstacles: level.obstacles.filter((a) => a !== o),
      };
      assert.equal(
        verify({ level: without, solution }).perfect,
        false,
        level.title,
      );
    }
  }
});
test("snowflake slows gravity for 72 free ticks and ice carries speed in either direction", () => {
  const o = { kind: "flake", x: 280, y: 250, radius: 40 };
  const level = { ...firstBite, obstacles: [o] };
  const f = { ...initial(level), x: 280, y: 190, vy: 100, status: "fly" };
  tick(f, [], level);
  assert.equal(f.floatTicks, 72);
  assert.equal(f.vy, 0);
  for (let i = 0; i < 72; i++) tick(f, [], level);
  assert.equal(f.floatTicks, 0);
  assert.ok(Math.abs(f.vy - 91.8) < 0.001);
  tick(f, [], level);
  assert.ok(f.vy > 98);
  o.kind = "ice";
  for (const sign of [-1, 1]) {
    const g = {
      ...initial(level),
      x: 280,
      y: 190,
      vy: 320,
      vx: sign * 100,
      status: "fly",
    };
    tick(g, [], level);
    assert.ok(g.vx * sign > 300);
    assert.ok(g.vy < 0);
  }
});

test("Peaks saves unlock Moon Pull and only the Kingdom badges remain", () => {
  const p = progress(
    Object.fromEntries(campaignLevels.slice(0, 48).map((l) => [l.id, 3])),
  );
  assert.equal(p.next, 48);
  assert.equal(p.total, 144);
  assert.equal(campaignLevels[p.next].title, "Moon Pull");
  assert.deepEqual(
    achievements(p.scores)
      .filter((a) => !a.earned)
      .map((a) => a.title),
    ["Royal guest", "Moon crown"],
  );
});
test("all Kingdom routes consume their moons and gates and reset on retry", () => {
  for (const [i, level] of campaignLevels.slice(48).entries()) {
    const solution = moonSolutions[i],
      win = finish(launch(level, solution), 120);
    const used = level.obstacles.reduce(
      (mask, o, j) =>
        ["entry", "exit", "moon"].includes(o.kind) ? mask | (1 << j) : mask,
      0,
    );
    assert.ok(used);
    assert.equal(win.f.popped, used, level.title);
    const reset = reduce(win, { type: "retry" });
    assert.equal(reset.f.popped, 0);
    assert.equal(reset.f.reverseTicks, 0);
    for (const o of level.obstacles.filter(
      (o) => o.kind !== "rock" && o.kind !== "exit",
    )) {
      const without = {
        ...level,
        obstacles: level.obstacles.filter(
          (a) => a !== o && !(o.kind === "entry" && a.kind === "exit"),
        ),
      };
      assert.equal(
        verify({ level: without, solution }).perfect,
        false,
        level.title,
      );
    }
  }
});
test("portal pairs preserve momentum and cannot be reused", () => {
  const level = addObstacle(firstBite, "entry");
  assert.equal(issue(level), "");
  assert.equal(addObstacle(level, "entry"), level);
  const [entry, exit] = level.obstacles;
  assert.ok(issue({ ...level, obstacles: [entry] }));
  const f = {
    ...initial(level),
    x: entry.x,
    y: entry.y,
    vx: 150,
    vy: 65,
    status: "fly",
  };
  tick(f, [], level);
  assert.equal(f.x, exit.x);
  assert.equal(f.y, exit.y);
  assert.equal(f.vx, 150);
  assert.equal(f.vy, 65 + 850 / 120);
  f.x = entry.x;
  f.y = entry.y;
  tick(f, [], level);
  assert.ok(Math.abs(f.x - entry.x) < 2);
});
test("moon reverses gravity for 48 free ticks", () => {
  const level = {
    ...firstBite,
    obstacles: [{ kind: "moon", radius: 32, x: 290, y: 240 }],
  };
  const f = { ...initial(level), x: 290, y: 240, vy: 80, status: "fly" };
  tick(f, [], level);
  assert.equal(f.reverseTicks, 48);
  const before = f.vy;
  for (let i = 0; i < 48; i++) tick(f, [], level);
  assert.equal(f.reverseTicks, 0);
  assert.ok(Math.abs(f.vy - before + 340) < 0.001);
  const after = f.vy;
  tick(f, [], level);
  assert.ok(f.vy > after);
});

test("special audio follows contacts without repeating on quiet frames", () => {
  const objects = [
    "rock",
    "spring",
    "honey",
    "bubble",
    "shell",
    "ice",
    "flake",
    "entry",
    "moon",
  ].map((kind) => ({ kind }));
  const names = [
    "knock",
    "boing",
    "syrup",
    "pop",
    "shell",
    "slide",
    "frost",
    "gate",
    "lunar",
  ];
  let prev = { score: 0, bounces: 0, won: false, contact: null };
  for (const [index, name] of names.entries()) {
    const now = { ...prev, contact: { index, age: 10 + index * 20 } };
    assert.deepEqual(cues(prev, now, objects), [name]);
    assert.deepEqual(cues(now, { ...now }, objects), []);
    prev = now;
  }
  assert.deepEqual(cues(prev, { ...prev, contact: null }, objects), []);
});
test("pickup ages and trail samples do not mutate older frames", () => {
  let g = play;
  const first = g.f;
  for (let i = 0; i < 130 && g.f.mask === 0; i++) {
    const snapshot = structuredClone(g.f);
    const next = frame(g, 120);
    assert.deepEqual(g.f, snapshot);
    g = next;
  }
  assert.equal(g.f.pickups[0], g.f.age);
  assert.deepEqual(first.trail, []);
  assert.deepEqual(first.pickups, [0, 0, 0]);
  assert.deepEqual(reduce(g, { type: "retry" }).f.pickups, [0, 0, 0]);
});

import { createEffect } from "../src/services/replay.ts";
test("First Bite replays the first star after each miss", async () => {
  let plays = 0;
  const player = {
    isLoaded: true,
    async seekTo(seconds) {
      assert.equal(seconds, 0);
      await Promise.resolve();
      this.isLoaded = true;
    },
    play() {
      assert.ok(this.isLoaded);
      plays++;
      this.isLoaded = false;
    },
  };
  const sound = createEffect(player);
  let g = base;
  const snapshot = () => ({
    score: g.f.mask & 1,
    bounces: g.bounces,
    won: false,
  });
  for (let attempt = 1; attempt <= 4; attempt++) {
    g = reduce(g, { type: "play" });
    for (let i = 0; i < 2000 && g.f.status === "fly"; i++) {
      const before = snapshot();
      g = frame(g);
      if (cues(before, snapshot()).includes("star1")) await sound.play();
    }
    assert.equal(g.f.status, "ready");
    assert.equal(plays, attempt);
  }
});
test("pause and cleanup cancel pending sound replays", async () => {
  for (const action of ["pause", "remove"]) {
    let calls = 0;
    const sound = createEffect({
      play() {
        calls++;
      },
      async seekTo() {},
      pause() {},
      remove() {},
    });
    await sound.play();
    const pending = sound.play();
    sound[action]();
    await pending;
    assert.equal(calls, 1);
  }
});

import { audioEnabled, stopPlayer } from "../src/services/replay.ts";
test("master mute and background silence all channels until preferences load and the game returns", () => {
  const active = { sound: true, foreground: true, loaded: true };
  for (const key of Object.keys(active)) {
    assert.equal(audioEnabled({ ...active, [key]: false }), false);
  }
  assert.equal(audioEnabled(active), true);
});
test("loop cleanup stops playback before unregistering the native player", () => {
  const calls = [];
  stopPlayer({
    pause() {
      calls.push("pause");
    },
    remove() {
      calls.push("remove");
    },
    release() {
      calls.push("release");
    },
  });
  assert.deepEqual(calls, ["pause", "remove", "release"]);
});

import { animateFan, fanMotion, gustRange } from "../src/game/fanMotion.ts";
test("idle fan advances blades and wind without flight ticks and stops on cleanup", () => {
  let tick,
    seconds = 0,
    cancelled = false;
  const stop = animateFan(
    (dt) => (seconds += dt),
    (cb) => {
      tick = cb;
      return 1;
    },
    () => (cancelled = true),
  );
  for (let i = 0; i <= 30; i++) tick((i * 1000) / 60);
  const motion = fanMotion(seconds, 1400);
  assert.ok(motion.angle > 2);
  assert.notDeepEqual(
    gustRange(seconds, motion.speed, 0.18),
    gustRange(0, motion.speed, 0.18),
  );
  stop();
  const frozen = seconds;
  tick(600);
  assert.ok(cancelled);
  assert.equal(seconds, frozen);
});

import { ropeHints } from "../src/game/ropeHints.ts";
test("every visual hint follows the middle of a verified rope", () => {
  const routes = [
    ...solutions,
    ...forestSolutions,
    ...baySolutions,
    ...peaksSolutions,
    ...moonSolutions,
  ];
  for (const [i, l] of campaignLevels.entries()) {
    const route = i === 0 ? [demoRope] : routes[i];
    assert.deepEqual(
      ropeHints[l.id],
      route.map((r) =>
        [0.22, 0.5, 0.78].flatMap((t) => {
          const { x, y } = at(r, t);
          return [Math.round(x), Math.round(y)];
        }),
      ),
      l.id,
    );
  }
});
test("two completed misses unlock hints, interrupted attempts do not count", () => {
  let g = reduce(play, { type: "retry" });
  assert.equal(g.misses, 0);
  g = reduce(g, { type: "undo" });
  for (const n of [1, 2]) {
    g = finish(reduce(g, { type: "play" }), 60);
    assert.equal(g.misses, n);
    for (const type of ["pause", "resume", "touch", "retry"])
      g = reduce(g, { type });
    assert.equal(g.misses, n);
  }
  const won = finish(
    reduce(reduce(g, { type: "edit", rope }), { type: "play" }),
    60,
  );
  assert.equal(won.f.status, "won");
  assert.equal(reduce(won, { type: "retry" }).misses, 0);
  assert.equal(createGame(campaignLevels[1]).misses, 0);
});
