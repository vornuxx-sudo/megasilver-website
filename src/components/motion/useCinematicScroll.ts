import { SITE_ANIMATION } from "@/config/siteConfig";
import { useEffect, type RefObject } from "react";

/** Scoped to the storefront; native scrolling also works in Telegram. */
export function useCinematicScroll(
  rootRef: RefObject<HTMLDivElement | null>,
  enabled: boolean,
  revision: unknown,
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const physics = SITE_ANIMATION.scroll;
    let active = true;
    let dispose: (() => void) | undefined;
    const start = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (!active || motion.matches) return;
      gsap.registerPlugin(ScrollTrigger);
      root.dataset["motion"] = "on";
      const ctx = gsap.context(() => {
        const headerOffset = () =>
          document.querySelector(".cinema-header")?.getBoundingClientRect().height ?? 64;
        const isTouch = window.matchMedia("(pointer: coarse)").matches;
        const scrub = isTouch ? true : physics.desktopScrub;
        root.querySelectorAll<HTMLElement>(".cinema-hero").forEach((hero) => {
          gsap.fromTo(
            hero.querySelector(".cinema-hero-image"),
            { scale: physics.heroStartScale },
            {
              scale: physics.heroEndScale,
              yPercent: physics.heroDrift,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: hero,
                start: () => `top top+=${headerOffset()}`,
                end: "bottom bottom",
                scrub,
              },
            },
          );
          gsap.to(hero.querySelector(".cinema-hero-copy"), {
            y: physics.copyTravel,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: hero,
              start: () => `top top+=${headerOffset()}`,
              end: "bottom bottom",
              scrub,
            },
          });
          gsap.from(hero.querySelectorAll(".cinema-enter"), {
            y: physics.entranceTravel,
            opacity: 0,
            stagger: physics.entranceStagger,
            duration: physics.entranceDuration,
            ease: physics.entranceEase,
          });
        });
        root.querySelectorAll<HTMLElement>(".cinema-collections").forEach((section) => {
          const track = section.querySelector<HTMLElement>(".cinema-collection-track");
          const viewport = section.querySelector<HTMLElement>(".cinema-collection-window");
          if (!track || !viewport) return;
          gsap.to(track, {
            x: () => -Math.max(0, track.scrollWidth - viewport.clientWidth),
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: () => `top top+=${headerOffset()}`,
              end: "bottom bottom",
              scrub,
              invalidateOnRefresh: true,
            },
          });
          gsap.fromTo(
            section.querySelector(".cinema-collection-progress"),
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: section,
                start: () => `top top+=${headerOffset()}`,
                end: "bottom bottom",
                scrub: true,
              },
            },
          );
        });
        root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((section) => {
          if (section.classList.contains("cinema-collections")) return;
          gsap.fromTo(
            section.querySelectorAll("h2, .retail-product-rail article, .cinema-story-copy"),
            { y: physics.revealTravel },
            {
              y: 0,
              stagger: physics.revealStagger,
              duration: physics.revealDuration,
              force3D: true,
              scrollTrigger: {
                trigger: section,
                start: physics.revealStart,
                end: physics.revealEnd,
                scrub,
              },
            },
          );
          if (section.classList.contains("retail-story")) {
            gsap.fromTo(
              section.querySelector("img"),
              { scale: physics.storyScale, yPercent: physics.heroDrift },
              {
                scale: 1,
                yPercent: 0,
                ease: "none",
                force3D: true,
                scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub },
              },
            );
          }
        });
      }, root);
      const refresh = () => ScrollTrigger.refresh();
      root.querySelectorAll("img").forEach((image) => image.addEventListener("load", refresh));
      const observer = new ResizeObserver(refresh);
      observer.observe(root);
      ScrollTrigger.refresh();
      dispose = () => {
        observer.disconnect();
        root.querySelectorAll("img").forEach((image) => image.removeEventListener("load", refresh));
        ctx.revert();
        delete root.dataset["motion"];
      };
    };
    const update = () => {
      dispose?.();
      dispose = undefined;
      if (!motion.matches) void start();
    };
    void start();
    motion.addEventListener("change", update);
    return () => {
      active = false;
      motion.removeEventListener("change", update);
      dispose?.();
    };
  }, [rootRef, enabled, revision]);
}
