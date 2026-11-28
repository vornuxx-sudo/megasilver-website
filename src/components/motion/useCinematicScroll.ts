import { useEffect, type RefObject } from "react";

/** Scoped to the storefront; native scrolling also works in Telegram. */
export function useCinematicScroll(rootRef: RefObject<HTMLDivElement | null>, enabled: boolean, revision: unknown) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let active = true;
    let dispose: (() => void) | undefined;
    const start = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (!active || motion.matches) return;
      gsap.registerPlugin(ScrollTrigger);
      root.dataset['motion'] = 'on';
      const ctx = gsap.context(() => {
        const headerOffset = () => document.querySelector(".cinema-header")?.getBoundingClientRect().height ?? 64;
        root.querySelectorAll<HTMLElement>(".cinema-hero").forEach(hero => {
          gsap.fromTo(hero.querySelector(".cinema-hero-image"), { scale: 1.04 }, {
            scale: 1.45, yPercent: -10, ease: "none",
            scrollTrigger: { trigger: hero, start: () => `top top+=${headerOffset()}`, end: "bottom bottom", scrub: 0.3 },
          });
          gsap.fromTo(hero.querySelector(".cinema-floating-jewel"), { yPercent: -25, xPercent: 12, rotation: -28, scale: 0.65 }, {
            yPercent: () => window.innerWidth < 640 ? 4 : 48, xPercent: () => window.innerWidth < 640 ? 4 : -18, rotation: 42, scale: 1.15, ease: "none",
            scrollTrigger: { trigger: hero, start: () => `top top+=${headerOffset()}`, end: "bottom bottom", scrub: 0.25, invalidateOnRefresh: true },
          });
          gsap.to(hero.querySelector(".cinema-hero-copy"), {
            y: -20, ease: "none",
            scrollTrigger: { trigger: hero, start: () => `top top+=${headerOffset()}`, end: "bottom bottom", scrub: 0.3 },
          });
          gsap.from(hero.querySelectorAll(".cinema-enter"), { y: 45, opacity: 0, stagger: 0.13, duration: 1.2, ease: "power3.out" });
        });
        root.querySelectorAll<HTMLElement>(".cinema-collections").forEach(section => {
          const track = section.querySelector<HTMLElement>(".cinema-collection-track");
          const viewport = section.querySelector<HTMLElement>(".cinema-collection-window");
          if (!track || !viewport) return;
          gsap.to(track, {
            x: () => -Math.max(0, track.scrollWidth - viewport.clientWidth), ease: "none",
            scrollTrigger: { trigger: section, start: "top top+=76", end: "bottom bottom", scrub: 0.65, invalidateOnRefresh: true },
          });
          gsap.fromTo(section.querySelector(".cinema-collection-progress"), { scaleX: 0 }, {
            scaleX: 1, ease: "none", scrollTrigger: { trigger: section, start: "top top+=76", end: "bottom bottom", scrub: true },
          });
        });
        root.querySelectorAll<HTMLElement>("[data-reveal]").forEach(section => {
          if (section.classList.contains("cinema-collections")) return;
          gsap.fromTo(section.querySelectorAll("h2, .retail-product-rail article, .cinema-story-copy"), { y: 55 }, {
            y: 0, stagger: 0.08, duration: 1,
            scrollTrigger: { trigger: section, start: "top 88%", end: "top 40%", scrub: 0.6 },
          });
          if (section.classList.contains("retail-story")) {
            gsap.fromTo(section.querySelector("img"), { scale: 1.18, yPercent: -7 }, {
              scale: 1, yPercent: 7, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 1 },
            });
          }
        });
      }, root);
      const refresh = () => ScrollTrigger.refresh();
      root.querySelectorAll("img").forEach(image => image.addEventListener("load", refresh));
      const observer = new ResizeObserver(refresh);
      observer.observe(root);
      ScrollTrigger.refresh();
      dispose = () => {
        observer.disconnect();
        root.querySelectorAll("img").forEach(image => image.removeEventListener("load", refresh));
        ctx.revert();
        delete root.dataset['motion'];
      };
    };
    const update = () => { dispose?.(); dispose = undefined; if (!motion.matches) void start(); };
    void start();
    motion.addEventListener("change", update);
    return () => { active = false; motion.removeEventListener("change", update); dispose?.(); };
  }, [rootRef, enabled, revision]);
}