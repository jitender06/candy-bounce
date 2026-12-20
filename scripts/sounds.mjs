// Offline mono PCM. Exponential pitch sweeps and bell partials, no samples.
import { writeFileSync } from "node:fs";
const rate = 24000;
function render(name, notes) {
  const n = Math.ceil(rate * Math.max(...notes.map(([start, d]) => start + d)));
  const samples = new Float64Array(n);
  for (const [start, d, freq, end, volume, decay = 4, wobble = 0] of notes) {
    let phase = 0;
    for (let i = 0; i < d * rate; i++) {
      const t = i / rate,
        u = t / d;
      const pitch = freq * (end / freq) ** u * (1 + wobble * Math.sin(t * 55));
      phase += (Math.PI * 2 * pitch) / rate;
      const env =
        Math.min(1, t / 0.004, (d - t) / 0.018) * Math.exp(-decay * u);
      samples[Math.round(start * rate) + i] +=
        volume *
        env *
        (Math.sin(phase) +
          0.16 * Math.sin(phase * 2.01) +
          0.055 * Math.sin(phase * 3.02));
    }
  }
  writePCM(name, samples);
}
function writePCM(name, samples) {
  const n = samples.length;
  const wav = Buffer.alloc(44 + n * 2);
  wav.write("RIFF");
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(n * 2, 40);
  samples.forEach((x, i) =>
    wav.writeInt16LE(Math.round(Math.tanh(x) * 28500), 44 + i * 2),
  );
  writeFileSync(
    new URL("../assets/sfx/" + name + ".wav", import.meta.url),
    wav,
  );
}
render("tap", [
  [0, 0.09, 740, 390, 0.32],
  [0.018, 0.08, 1080, 820, 0.15],
]);
render("pluck", [
  [0, 0.17, 380, 520, 0.26, 4, 0.025],
  [0, 0.1, 760, 1040, 0.1],
]);
render("bounce", [
  [0, 0.115, 215, 75, 0.7],
  [0.074, 0.32, 220, 680, 0.46, 3, 0.18],
]);
const bells = [659.25, 830.61, 987.77];
bells.forEach((f, i) =>
  render("star" + (i + 1), [
    [0, 0.4, f, f, 0.32],
    [0, 0.24, 2.5 * f, 2.5 * f, 0.075],
    [0.03, 0.34, 1.5 * f, 1.5 * f, 0.11],
  ]),
);
render("catch", [
  [0, 0.14, 420, 135, 0.46],
  [0.12, 0.15, 225, 550, 0.38],
  [0.28, 0.16, 760, 1250, 0.21, 1, 0.05],
  [0.45, 0.17, 920, 1550, 0.19, 2, 0.07],
]);
render("perfect", [
  [0, 0.14, 420, 135, 0.46],
  [0.12, 0.15, 225, 550, 0.38],
  ...[...bells, 1318.5].map((f, i) => [0.27 + 0.105 * i, 0.59, f, f, 0.29]),
]);
// Eight bars of a quiet pentatonic melody. Leave space around the loop boundary.
const tune = [392, 493.88, 587.33, 659.25, 783.99];
const melody = [
  0, 1, 2, -1, 3, 2, 1, -1, 0, 2, 4, 3, 2, -1, 1, -1, 1, 2, 3, -1, 4, 3, 2, -1,
  1, 0, 1, 2, 0, -1, -1, -1,
];
render(
  "valley",
  melody.flatMap((v, i) =>
    v < 0
      ? []
      : [
          [i * 0.55, 0.91, tune[v], tune[v], 0.15, 3, 0.002],
          [i * 0.55 + 0.23, 0.82, tune[v], tune[v], 0.04, 4],
          [i * 0.55, 1.1, tune[v] / 2, tune[v] / 2, 0.09, 4],
        ],
  ),
);
// Short transients leave room for star notes and the landing sound.
render("drop", [
  [0, 0.18, 790, 270, 0.19, 2],
  [0.028, 0.13, 395, 135, 0.12],
]);
render("knock", [
  [0, 0.14, 178, 101, 0.42, 5],
  [0, 0.065, 920, 610, 0.12],
]);
render("boing", [
  [0, 0.21, 175, 595, 0.36, 2.7, 0.08],
  [0.028, 0.19, 350, 1190, 0.09],
]);
render("syrup", [
  [0, 0.16, 426, 150, 0.34, 2.4],
  [0.092, 0.17, 239, 421, 0.14, 3],
]);
render("pop", [
  [0, 0.09, 399, 1280, 0.37, 2],
  [0.045, 0.16, 960, 1690, 0.09],
]);
render("shell", [
  [0, 0.19, 330, 990, 0.28, 2.3],
  [0.044, 0.22, 494, 1482, 0.15, 3],
]);
render("slide", [
  [0, 0.29, 1380, 680, 0.1, 3, 0.012],
  [0.02, 0.24, 920, 448, 0.17, 3],
]);
render("frost", [
  [0, 0.4, 1175, 1175, 0.15],
  [0.05, 0.36, 1760, 1760, 0.09],
  [0.11, 0.29, 2349, 2349, 0.05],
]);
render("lunar", [
  [0, 0.34, 247, 494, 0.2, 2.5],
  [0.035, 0.41, 370, 740, 0.13, 3],
  [0.12, 0.33, 988, 988, 0.08],
]);
render("gate", [
  [0, 0.12, 880, 220, 0.19, 2],
  [0.08, 0.24, 220, 1320, 0.24, 2],
  [0.13, 0.26, 660, 1980, 0.08],
]);

// A warm air rush with a slower swell and a little high-frequency flutter.
// Crossfade the last half-second onto the head for a continuous loop.
function breeze() {
  const n = rate * 8,
    overlap = rate / 2;
  const samples = new Float64Array(n + overlap);
  let seed = 7243,
    low = 0,
    mid = 0,
    high = 0,
    soft = 0;
  for (let i = 0; i < samples.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    const t = i / rate;
    const swell =
      0.65 +
      0.19 * Math.sin(2.36 * t) +
      0.11 * Math.sin(3.927 * t + 0.8) +
      0.05 * Math.cos(10.21 * t);
    low += 0.057 * (noise - low);
    mid += (0.12 + 0.1 * swell) * (noise - mid);
    high += 0.41 * (noise - high);
    soft += 0.27 * (mid - low + 0.13 * (high - mid) - soft);
    samples[i] = soft * swell * 1.55;
  }
  for (let i = 0; i < overlap; i++) {
    const angle = ((i / overlap) * Math.PI) / 2;
    samples[i] =
      samples[n + i] * Math.cos(angle) + samples[i] * Math.sin(angle);
  }
  writePCM("breeze", samples.subarray(0, n));
}
breeze();
