import { moonLevels, moonTips } from "./moonLevels.ts";
import { peaksLevels, peaksTips } from "./peaksLevels.ts";
import { bayLevels, bayTips } from "./bayLevels.ts";
import { forestLevels, forestTips } from "./forestLevels.ts";
import { firstBite, type Level } from "./level.ts";
import { levels } from "./campaign.ts";
const layouts: Omit<Level, "title" | "assets">[] = [
  {
    id: "a-higher-perch",
    start: { x: 205, y: 65 },
    mouth: { x: 570, y: 194 },
    stars: [
      { x: 205, y: 228 },
      { x: 340, y: 204 },
      { x: 466, y: 155 },
    ],
    maxLength: 290,
    ropeCount: 1,
    obstacles: [],
  },
  {
    id: "long-flight",
    start: { x: 135, y: 65 },
    mouth: { x: 615, y: 278 },
    stars: [
      { x: 135, y: 248 },
      { x: 380, y: 186 },
      { x: 514, y: 201 },
    ],
    maxLength: 275,
    ropeCount: 1,
    obstacles: [],
  },
  {
    id: "double-boing",
    start: { x: 155, y: 96 },
    mouth: { x: 591, y: 218 },
    stars: [
      { x: 226, y: 144 },
      { x: 363, y: 226 },
      { x: 420, y: 315 },
    ],
    maxLength: 185,
    ropeCount: 2,
    obstacles: [],
  },
  {
    id: "rock-hat",
    start: { x: 155, y: 74 },
    mouth: { x: 570, y: 247 },
    stars: [
      { x: 155, y: 255 },
      { x: 368, y: 169 },
      { x: 475, y: 214 },
    ],
    maxLength: 185,
    ropeCount: 1,
    obstacles: [{ x: 365, y: 276, radius: 65, kind: "rock" }],
  },
  {
    id: "little-window",
    start: { x: 158, y: 80 },
    mouth: { x: 610, y: 212 },
    stars: [
      { x: 205, y: 204 },
      { x: 358, y: 220 },
      { x: 469, y: 277 },
    ],
    maxLength: 170,
    ropeCount: 2,
    obstacles: [
      { x: 363, y: 112, radius: 56, kind: "rock" },
      { x: 364, y: 339, radius: 59, kind: "rock" },
    ],
  },
  {
    id: "gentle-breeze",
    start: { x: 139, y: 80 },
    mouth: { x: 610, y: 200 },
    stars: [
      { x: 202, y: 233 },
      { x: 320, y: 198 },
      { x: 471, y: 162 },
    ],
    maxLength: 185,
    ropeCount: 1,
    obstacles: [
      {
        x: 335,
        y: 345,
        radius: 44,
        strength: 1400,
        reach: 195,
        direction: "up",
        kind: "fan",
      },
    ],
  },
  {
    id: "headwind",
    start: { x: 152, y: 73 },
    mouth: { x: 608, y: 226 },
    stars: [
      { x: 238, y: 268 },
      { x: 384, y: 215 },
      { x: 483, y: 308 },
    ],
    maxLength: 165,
    ropeCount: 2,
    obstacles: [
      {
        x: 480,
        y: 195,
        radius: 35,
        strength: 620,
        reach: 170,
        direction: "left",
        kind: "fan",
      },
    ],
  },
  {
    id: "two-routes",
    start: { x: 130, y: 84 },
    mouth: { x: 610, y: 225 },
    stars: [
      { x: 210, y: 255 },
      { x: 325, y: 282 },
      { x: 472, y: 301 },
    ],
    maxLength: 180,
    ropeCount: 2,
    obstacles: [
      { x: 312, y: 184, radius: 51, kind: "rock" },
      {
        x: 320,
        y: 397,
        radius: 42,
        strength: 1500,
        reach: 160,
        direction: "up",
        kind: "fan",
      },
    ],
  },
  {
    id: "triple-bounce",
    start: { x: 125, y: 83 },
    mouth: { x: 577, y: 168 },
    stars: [
      { x: 192, y: 112 },
      { x: 383, y: 113 },
      { x: 482, y: 313 },
    ],
    maxLength: 140,
    ropeCount: 3,
    obstacles: [
      { x: 211, y: 301, radius: 50, kind: "rock" },
      { x: 394, y: 368, radius: 39, kind: "rock" },
    ],
  },
  {
    id: "crooked-passage",
    start: { x: 120, y: 90 },
    mouth: { x: 618, y: 198 },
    stars: [
      { x: 225, y: 146 },
      { x: 380, y: 240 },
      { x: 466, y: 123 },
    ],
    maxLength: 140,
    ropeCount: 3,
    obstacles: [
      { x: 262, y: 58, radius: 42, kind: "rock" },
      { x: 413, y: 52, radius: 33, kind: "rock" },
      {
        x: 412,
        y: 380,
        radius: 40,
        strength: 500,
        reach: 120,
        direction: "up",
        kind: "fan",
      },
    ],
  },
  {
    id: "sunset-feast",
    start: { x: 105, y: 96 },
    mouth: { x: 599, y: 249 },
    stars: [
      { x: 192, y: 143 },
      { x: 306, y: 297 },
      { x: 461, y: 145 },
    ],
    maxLength: 135,
    ropeCount: 3,
    obstacles: [
      { x: 210, y: 52, radius: 36, kind: "rock" },
      { x: 215, y: 255, radius: 45, kind: "rock" },
      { x: 421, y: 51, radius: 35, kind: "rock" },
      { x: 430, y: 297, radius: 43, kind: "rock" },
      {
        x: 382,
        y: 380,
        radius: 30,
        strength: 1200,
        reach: 180,
        direction: "up",
        kind: "fan",
      },
    ],
  },
];
export const valleyLevels: Level[] = [
  firstBite,
  ...layouts.map((layout, i) => ({
    ...layout,
    title: levels[i + 1],
    assets: [],
  })),
];
export const campaignLevels = [
  ...valleyLevels,
  ...forestLevels,
  ...bayLevels,
  ...peaksLevels,
  ...moonLevels,
];
export function progress(records: Record<string, number>) {
  const scores = campaignLevels.map((l) => records[l.id] ?? -1);
  const firstMissing = scores.findIndex((n) => n < 0);
  const complete = firstMissing < 0;
  const next = complete ? scores.length - 1 : firstMissing;
  return {
    scores,
    next,
    complete,
    total: scores.reduce((sum, n) => sum + Math.max(0, n), 0),
    best: Math.max(...scores),
  };
}
export function playableIndex(request: string | undefined, next: number) {
  const i = Number(request) - 1;
  return Number.isInteger(i) && i >= 0 && i <= next ? i : next;
}
export const tips = [
  "",
  "Nomi is higher up. Leave room for a tall bounce.",
  "Give the candy enough speed to cross the gap.",
  "Use a second rope to catch the first bounce.",
  "Rock hits slow the candy. Try bouncing over the top.",
  "Aim between the rocks. Keep the ropes clear.",
  "Let the breeze lift the candy.",
  "The wind pushes left. Carry speed into it.",
  "Try either side of the rock. The low route has stars.",
  "Three short ropes. Make each landing count.",
  "Watch the ceiling above the updraft.",
  "Two windows, three ropes. Save a bounce for Nomi.",
  ...forestTips,
  ...bayTips,
  ...peaksTips,
  ...moonTips,
];
