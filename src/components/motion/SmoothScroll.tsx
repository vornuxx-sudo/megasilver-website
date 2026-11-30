import { SITE_ANIMATION } from "@/config/siteConfig";
import { useEffect } from "react";
import { emitAnimationFrame } from "@/lib/animation-frame";

export function SmoothScroll({ disabled }: { disabled?: boolean }) {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (disabled || reduced || isCoarsePointer) return;

    let active = true;
    let rafId = 0;
    let destroyLenis: (() => void) | null = null;
    let advance: ((time: number) => void) | undefined;
    const raf = (time: number) => {
      if (active) rafId = requestAnimationFrame(raf);
      advance?.(time);
      emitAnimationFrame(time);
    };
    rafId = requestAnimationFrame(raf);

    void (async () => {
      const { default: Lenis } = await import("lenis");
      if (!active) return;

      const lenis = new Lenis({
        lerp: SITE_ANIMATION.scroll.lerp,
        smoothWheel: true,
        prevent: (node) => Boolean(node.closest("[data-lenis-prevent], [role='dialog']")),
      });

      advance = (time) => lenis.raf(time);
      destroyLenis = () => {
        advance = undefined;
        lenis.destroy();
      };
    })();

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      destroyLenis?.();
    };
  }, [disabled]);

  return null;
}
