type FrameListener = (time: number) => void;
const listeners = new Set<FrameListener>();
export function subscribeAnimationFrame(listener: FrameListener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function emitAnimationFrame(time: number) {
  listeners.forEach(listener => listener(time));
}