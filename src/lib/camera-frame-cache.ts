/** Only three decoded sheets stay resident; compressed downloads use the browser cache. */
export class CameraFrameCache {
  private images = new Map<number, ImageBitmap>();
  private inflight = new Map<number, AbortController>();
  private desired: number[] = [];
  private disposed = false;

  constructor(private urls: readonly string[], private onReady: () => void) {}

  get(sheet: number) { return this.images.get(sheet); }

  request(sheet: number, neighbors = true) {
    this.desired = [sheet, ...(neighbors ? [sheet + 1, sheet - 1] : [])]
      .filter(index => index >= 0 && index < this.urls.length);
    for (const [index, ctrl] of this.inflight) {
      if (this.desired.includes(index)) continue;
      ctrl.abort();
      this.inflight.delete(index);
    }
    for (const [index, image] of this.images) {
      if (this.desired.includes(index)) continue;
      image.close();
      this.images.delete(index);
    }
    this.pump();
  }

  private pump() {
    if (this.disposed) return;
    for (const index of this.desired) {
      if (this.inflight.size >= 2) break;
      if (this.images.has(index) || this.inflight.has(index)) continue;
      const url = this.urls[index];
      if (!url) continue;
      const ctrl = new AbortController();
      this.inflight.set(index, ctrl);
      void fetch(url, { signal: ctrl.signal })
        .then(response => { if (!response.ok) throw new Error('Frame unavailable'); return response.blob(); })
        .then(blob => createImageBitmap(blob))
        .then(image => {
          if (this.disposed || !this.desired.includes(index)) { image.close(); return; }
          this.images.set(index, image);
          this.onReady();
        })
        .catch(() => { /* Keep the last complete scene on a failed download. */ })
        .finally(() => {
          if (this.inflight.get(index) === ctrl) this.inflight.delete(index);
          this.pump();
        });
    }
  }

  dispose() {
    this.disposed = true;
    this.inflight.forEach(ctrl => ctrl.abort());
    this.inflight.clear();
    this.images.forEach(image => image.close());
    this.images.clear();
  }
}