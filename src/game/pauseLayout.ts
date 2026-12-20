export function pauseLayout(width: number, height: number) {
  const s = Math.min(1.4, (width - 20) / 360, (height - 12) / 308);
  const boxes = {
    sound: { x: 26, y: 64, w: 50, h: 50 },
    help: { x: 284, y: 64, w: 50, h: 50 },
    resume: { x: 60, y: 145, w: 240, h: 67 },
    retry: { x: 32, y: 223, w: 143, h: 54 },
    levels: { x: 185, y: 223, w: 143, h: 54 },
  };
  return { s, boxes };
}
