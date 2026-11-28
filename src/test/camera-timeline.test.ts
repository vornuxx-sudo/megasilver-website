import { describe, it, expect } from 'vitest';
import { cameraTime, cameraCardAmount } from '@/lib/camera-timeline';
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
  it('rewinds to the wide shot with all cards closed before the end', () => {
    expect(cameraTime(.975)).toBe(0);
    expect([0,1,2].map(i=>cameraCardAmount(.975,i))).toEqual([0,0,0]);
  });
});