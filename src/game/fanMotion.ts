// Drive fan artwork even while the puzzle is waiting for a rope.
export function animateFan(
  advance: (seconds: number) => void,
  request: (callback: (now: number) => void) => number,
  cancel: (id: number) => void,
) {
  let last: number | undefined;
  let stopped = false;
  function tick(now: number) {
    if (stopped) return;
    if (last === undefined) last = now;
    const elapsed = now - last;
    if (elapsed >= 1000 / 30 - 1) {
      advance(Math.min(elapsed, 80) / 1000);
      last = now;
    }
    id = request(tick);
  }
  let id = request(tick);
  return () => {
    stopped = true;
    cancel(id);
  };
}

export function fanMotion(clock: number, strength: number) {
  const speed = 0.64 + Math.min(1, strength / 1500) * 0.55;
  return { speed, angle: clock * speed * 5 + 0.42 * Math.sin(clock * 2.36) };
}
export function gustRange(clock: number, speed: number, phase: number) {
  const head = ((clock * speed + phase) % 1) * 1.38;
  return { start: Math.max(0, head - 0.38), end: Math.min(1, head) };
}
