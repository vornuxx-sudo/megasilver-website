import { describe, it, expect } from 'vitest';
import { cameraTime, cameraCardAmount, advanceCameraProgress } from '@/lib/camera-timeline';
describe('Camera choreography', () => {
  it('holds the earring close-up while the first card is open', () => {
    expect(cameraTime(.32)).toBe(10);
    expect(cameraCardAmount(.32,0)).toBe(1);
  });
  it('holds the pendant and ring close-ups for their cards', () => {
    expect(cameraTime(.56)).toBe(15);
    expect(cameraCardAmount(.56,1)).toBe(1);
    expect(cameraTime(.8)).toBe(20);
    expect(cameraCardAmount(.8,2)).toBe(1);
  });
  it('keeps the final close-up rather than abruptly rewinding', () => {
    expect(cameraTime(.975)).toBe(20);
    expect([0,1,2].map(i=>cameraCardAmount(.975,i))).toEqual([0,0,0]);
  });
  it('settles toward scroll progress without overshooting in either direction', () => {
    const forward = advanceCameraProgress(.2, .8, 1 / 60);
    expect(forward).toBeGreaterThan(.2);
    expect(forward).toBeLessThan(.8);
    const reverse = advanceCameraProgress(.8, .2, 1 / 60);
    expect(reverse).toBeGreaterThan(.2);
    expect(reverse).toBeLessThan(.8);
  });
  it('uses the same timing on 60 Hz and 120 Hz screens', () => {
    const advance = (hz: number) => {
      let progress = 0;
      for (let i = 0; i < hz; i++) progress = advanceCameraProgress(progress, .8, 1 / hz);
      return progress;
    };
    expect(advance(60)).toBeCloseTo(advance(120), 5);
    expect(advance(60)).toBeCloseTo(.8, 3);
  });
});