import { useEffect } from "react";

export function SmoothScroll({ disabled }: { disabled?: boolean }) {
  useEffect(() => {
    if (disabled) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (reduced || isCoarsePointer) return;

    let active = true;
    let rafId = 0;
    let destroyLenis: (() => void) | null = null;

    void (async () => {
      const [{ default: Lenis }, { default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (!active) return;
      gsap.registerPlugin(ScrollTrigger);

      const lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
        prevent: (node) => Boolean(node.closest("[data-lenis-prevent], [role='dialog']")),
      });

      lenis.on("scroll", ScrollTrigger.update);

      const raf = (time: number) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
      destroyLenis = () => {
        cancelAnimationFrame(rafId);
        lenis.destroy();
      };
    })();

    return () => {
      active = false;
      destroyLenis?.();
    };
  }, [disabled]);

  return null;
}