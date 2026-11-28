import { afterEach, describe, expect, it, vi } from 'vitest';
import { CameraFrameCache } from '@/lib/camera-frame-cache';

afterEach(() => vi.unstubAllGlobals());

describe('Camera frame memory', () => {
  it('keeps only the requested scene and its immediate neighbors, releasing old images', async () => {
    const images: { close: ReturnType<typeof vi.fn> }[] = [];
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, blob: async () => new Blob() })));
    vi.stubGlobal('createImageBitmap', vi.fn(async () => {
      const image = { close: vi.fn() };
      images.push(image);
      return image;
    }));
    const cache = new CameraFrameCache(['0', '1', '2', '3', '4', '5'], vi.fn());
    cache.request(1);
    await vi.waitFor(() => expect([0, 1, 2].every(index => Boolean(cache.get(index)))).toBe(true));
    const old = [...images];
    cache.request(4);
    await vi.waitFor(() => expect([3, 4, 5].every(index => Boolean(cache.get(index)))).toBe(true));
    expect([0, 1, 2].map(index => cache.get(index))).toEqual([undefined, undefined, undefined]);
    old.forEach(image => expect(image.close).toHaveBeenCalledOnce());
    expect(images.filter(image => image.close.mock.calls.length === 0)).toHaveLength(3);
    cache.dispose();
    images.forEach(image => expect(image.close).toHaveBeenCalledOnce());
  });

  it('aborts skipped sheet downloads immediately during a fast scroll', async () => {
    const signals = new Map<string, AbortSignal>();
    vi.stubGlobal('fetch', vi.fn((url: string, init?: RequestInit) => {
      if (init?.signal) signals.set(url, init.signal);
      if (url === '5') {
        return Promise.resolve({ ok: true, blob: async () => new Blob() });
      }
      return new Promise((_, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
      });
    }));
    vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ close: vi.fn() })));

    const cache = new CameraFrameCache(['0', '1', '2', '3', '4', '5'], vi.fn());
    cache.request(0);
    expect(signals.get('0')?.aborted).toBe(false);
    expect(signals.get('1')?.aborted).toBe(false);

    cache.request(5, false);
    expect(signals.get('0')?.aborted).toBe(true);
    expect(signals.get('1')?.aborted).toBe(true);
    await vi.waitFor(() => expect(Boolean(cache.get(5))).toBe(true));
    cache.dispose();
  });

  it('never returns an evicted closed bitmap after requesting a distant sheet', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, blob: async () => new Blob() })));
    vi.stubGlobal('createImageBitmap', vi.fn(async () => {
      const bitmap = { width: 1024, height: 578, close: vi.fn(() => { bitmap.width = 0; bitmap.height = 0; }) };
      return bitmap;
    }));
    const cache = new CameraFrameCache(['0', '1', '2', '3', '4', '5'], vi.fn());
    cache.request(0);
    await vi.waitFor(() => expect(cache.get(0)?.width).toBe(1024));
    const evicted = cache.get(0);
    cache.request(5, false);
    expect(evicted?.width).toBe(0);
    expect(cache.get(0)).toBeUndefined();
    cache.dispose();
  });
});