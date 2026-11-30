import { useEffect, type RefObject } from "react";

const SPEED = 28; // px per second
const IDLE_MS = 2500; // wait after the last touch before resuming

/**
 * Slowly auto-scrolls a horizontal rail forever. Any touch, hover, wheel, key or focus
 * pauses it; it resumes by itself after IDLE_MS of no interaction.
 * With `loop`, the rail's children are expected to be [set, clone-of-set]; the position wraps seamlessly.
 */
export function useAutoScrollRail(ref: RefObject<HTMLElement | null>, loop: boolean, enabled = true) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Snap would fight the slow drift and yank the rail back whenever it pauses, so drop it while this runs.
    el.style.scrollSnapType = "none";
    let pos = el.scrollLeft;
    let last = performance.now();
    let lastUser = -Infinity;
    let hovering = false;
    let running = false;
    let raf = 0;

    const touch = () => {
      lastUser = performance.now();
    };
    const enter = () => {
      hovering = true;
      touch();
    };
    const leave = () => {
      hovering = false;
      touch();
    };
    const events: [string, () => void][] = [
      ["pointerenter", enter],
      ["pointerleave", leave],
      ["pointerdown", enter],
      ["pointerup", leave],
      ["pointercancel", leave],
      ["touchstart", touch],
      ["touchmove", touch],
      ["wheel", touch],
      ["keydown", touch],
      ["focusin", touch],
    ];
    for (const [name, fn] of events) el.addEventListener(name, fn, { passive: true });

    const loopWidth = () => {
      const kids = el.children;
      if (kids.length < 2) return 0;
      const half = Math.floor(kids.length / 2);
      const a = kids[0] as HTMLElement;
      // the clone wrapper uses display:contents (offsetLeft 0), so measure its first real child
      const w = kids[half] as HTMLElement;
      const b = (w.firstElementChild as HTMLElement | null) ?? w;
      return b.offsetLeft - a.offsetLeft;
    };

    const tick = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      const idle = !hovering && now - lastUser > IDLE_MS && !document.hidden;
      if (idle) {
        if (!running) {
          running = true;
          pos = el.scrollLeft;
        }
        pos += (SPEED * dt) / 1000;
        const lw = loop ? loopWidth() : 0;
        if (lw > 0 && pos >= lw) pos -= lw;
        const max = el.scrollWidth - el.clientWidth;
        if (!loop && pos >= max) pos = 0;
        el.scrollLeft = pos;
      } else if (running) {
        running = false;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      for (const [name, fn] of events) el.removeEventListener(name, fn);
      el.style.scrollSnapType = "";
    };
  }, [ref, loop, enabled]);
}
