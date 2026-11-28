import { useEffect, type RefObject } from "react";

/** Scoped to the storefront; native scrolling also works in Telegram. */
export function useCinematicScroll(rootRef: RefObject<HTMLDivElement | null>, enabled: boolean, revision: unknown, language: string) {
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
        root.querySelectorAll<HTMLElement>(".cinema-hero").forEach(hero => {
          gsap.fromTo(hero.querySelector(".cinema-hero-image"), { scale: 1.04 }, {
            scale: 1.32, yPercent: -5, ease: "none",
            scrollTrigger: { trigger: hero, start: "top top+=76", end: "bottom top+=76", scrub: 1 },
          });
          gsap.to(hero.querySelector(".cinema-hero-copy"), {
            yPercent: -35, opacity: 0.15, ease: "none",
            scrollTrigger: { trigger: hero, start: "top top+=76", end: "bottom center", scrub: 0.8 },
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
          gsap.fromTo(section.querySelectorAll("h2, .retail-product-rail article"), { y: 35, opacity: 0.7 }, {
            y: 0, opacity: 1, stagger: 0.08, duration: 1,
            scrollTrigger: { trigger: section, start: "top 88%", end: "top 40%", scrub: 0.6 },
          });
          if (section.classList.contains("retail-story")) {
            gsap.fromTo(section.querySelector("img"), { scale: 1.18, yPercent: -7 }, {
              scale: 1, yPercent: 7, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 1 },
            });
          }
        });
        root.querySelectorAll<HTMLElement>("[data-scroll-text]").forEach(text => {
          gsap.fromTo(text.querySelectorAll(".cinema-scroll-word"), { opacity: 0.22 }, {
            opacity: 1, stagger: 0.12, ease: "none",
            scrollTrigger: { trigger: text, start: "top 85%", end: "bottom 55%", scrub: 0.4 },
          });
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
  }, [rootRef, enabled, revision, language]);
}