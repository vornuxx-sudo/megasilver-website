export const clampCamera = (value: number) => Math.min(1, Math.max(0, value));
export const cameraRange = (value: number, a: number, b: number) => clampCamera((value - a) / (b - a));
const beats: readonly (readonly [number, number])[] = [
  [0, 0], [0.055, 0], [0.17, 5], [0.25, 10], [0.39, 10],
  [0.49, 15], [0.63, 15], [0.73, 20], [0.87, 20], [1, 20],
];
export const cameraCards = [
  { inA: 0.262, inB: 0.296, outA: 0.362, outB: 0.388, side: 'left' },
  { inA: 0.502, inB: 0.536, outA: 0.602, outB: 0.628, side: 'right' },
  { inA: 0.742, inB: 0.776, outA: 0.842, outB: 0.868, side: 'left' },
] as const;
export function cameraTime(progress: number) {
  for (let i = 0; i < beats.length - 1; i++) {
    const a = beats[i]; const b = beats[i + 1];
    if (!a || !b || progress > b[0]) continue;
    const k = cameraRange(progress, a[0], b[0]);
    return a[1] + (b[1] - a[1]) * k * k * (3 - 2 * k);
  }
  return 0;
}
export function cameraCardAmount(progress: number, index: number) {
  const w = cameraCards[index];
  if (!w || progress <= w.inA || progress >= w.outB) return 0;
  if (progress < w.inB) return 1 - (1 - cameraRange(progress, w.inA, w.inB)) ** 3;
  if (progress <= w.outA) return 1;
  return 1 - cameraRange(progress, w.outA, w.outB) ** 3;
}
/** One shared, frame-rate-independent progress value drives the film and every panel. */
export function advanceCameraProgress(current: number, target: number, seconds: number) {
  const next = current + (clampCamera(target) - current) * (1 - Math.exp(-Math.max(0, seconds) / .12));
  return Math.abs(next - target) < .00002 ? clampCamera(target) : clampCamera(next);
}
export function cameraFocal(time: number): [number, number] {
  const points: readonly (readonly [number, number, number])[] = [[0,.5,.5],[5,.5,.36],[10,.44,.56],[15,.475,.8],[20,.38,.47]];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]; const b = points[i+1];
    if (!a || !b || time > b[0]) continue;
    const k = cameraRange(time,a[0],b[0]);
    return [a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
  }
  return [.5,.5];
}