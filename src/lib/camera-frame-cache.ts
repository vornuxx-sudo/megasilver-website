/** Only three decoded sheets stay resident; compressed downloads use the browser cache. */
export class CameraFrameCache {
  private images = new Map<number, ImageBitmap>();
  private loading = new Set<number>();
  private desired: number[] = [];
  private disposed = false;
  private controller = new AbortController();

  constructor(private urls: readonly string[], private onReady: () => void) {}

  get(sheet: number) { return this.images.get(sheet); }

  request(sheet: number, neighbors = true) {
    this.desired = [sheet, ...(neighbors ? [sheet + 1, sheet - 1] : [])]
      .filter(index => index >= 0 && index < this.urls.length);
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
      if (this.loading.size >= 2) break;
      if (this.images.has(index) || this.loading.has(index)) continue;
      const url = this.urls[index];
      if (!url) continue;
      this.loading.add(index);
      void fetch(url, { signal: this.controller.signal })
        .then(response => { if (!response.ok) throw new Error('Frame unavailable'); return response.blob(); })
        .then(blob => createImageBitmap(blob))
        .then(image => {
          if (this.disposed || !this.desired.includes(index)) { image.close(); return; }
          this.images.set(index, image);
          this.onReady();
        })
        .catch(() => { /* Keep the last complete scene on a failed download. */ })
        .finally(() => { this.loading.delete(index); if (this.images.has(index)) this.pump(); });
    }
  }

  dispose() {
    this.disposed = true;
    this.controller.abort();
    this.images.forEach(image => image.close());
    this.images.clear();
  }
}