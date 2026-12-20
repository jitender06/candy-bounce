// Coordinates are in the same safe landscape frame as the campaign map.
export function worldStop(index: number) {
  const north = index % 2 === 1;
  const y = north ? 150 : 305;
  return {
    x: 105 + 147.5 * index,
    y,
    hitTop: north ? 60 : 226,
    hitBottom: north ? 225 : 400,
    width: 198,
  };
}
