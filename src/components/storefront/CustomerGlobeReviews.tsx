import { useEffect, useRef, useState } from "react";
import createGlobe from "cobe";
import { AnimatePresence, animate, motion, useInView, useMotionValue, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

import { CUSTOMER_REVIEWS, LOVE_COUNT } from "@/config/siteConfig";

import { useSectionContext, type SectionRendererProps } from "./section-context";

// Every pin on the globe: the review cities first, then more places our customers order from.
const PLACES: [number, number][] = [
  ...CUSTOMER_REVIEWS.map((r) => [r.lat, r.lng] as [number, number]),
  [38.86, 65.79], // Karshi
  [37.22, 67.28], // Termez
  [41.55, 60.63], // Urgench
  [42.46, 59.61], // Nukus
  [40.12, 67.84], // Jizzakh
  [40.1, 65.37], // Navoi
  [40.49, 68.78], // Gulistan
  [51.17, 71.45], // Astana
  [42.87, 74.59], // Bishkek
  [38.56, 68.79], // Dushanbe
  [55.75, 37.62], // Moscow
  [41.01, 28.98], // Istanbul
  [37.57, 126.98], // Seoul
  [52.52, 13.4], // Berlin
  [40.71, -74.0], // New York
];

const COPY = {
  uz: { eyebrow: "Mijozlar fikri", title: "Bizni sevadigan ayollar", unit: "mijoz bizni tanlagan", hint: "Globusni sudrab aylantiring" },
  ru: { eyebrow: "Отзывы клиенток", title: "Нас любят женщины", unit: "клиенток выбрали нас", hint: "Вращайте глобус пальцем или мышью" },
  en: { eyebrow: "Customer reviews", title: "Loved by women everywhere", unit: "customers chose us", hint: "Drag the globe to spin it" },
} as const;

export function CustomerGlobeReviews(props: SectionRendererProps) {
  const { cfg, lang, wrapProps, customStyle, selectRing, badge } = useSectionContext(props);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const review = CUSTOMER_REVIEWS[active]!;
  const c = COPY[lang];

  // count-up when the section scrolls into view
  const inView = useInView(wrapRef, { once: true, amount: 0.3 });
  const count = useMotionValue(0);
  const shown = useTransform(count, (v) => Math.round(v).toLocaleString("en-US"));
  useEffect(() => {
    if (!inView) return;
    const a = animate(count, cfg.loveCount ?? LOVE_COUNT, { duration: 2, ease: [0.22, 1, 0.36, 1] });
    return () => a.stop();
  }, [inView, count, cfg.loveCount]);

  useEffect(() => {
    const id = window.setInterval(() => setActive((a) => (a + 1) % CUSTOMER_REVIEWS.length), 6000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = canvas.offsetWidth;
    let phi = 4.4; // facing Central Asia
    let theta = 0.35;
    let velocity = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let idleSince = performance.now();
    const onResize = () => (width = canvas.offsetWidth);
    window.addEventListener("resize", onResize);
    const globe = createGlobe(canvas, {
      devicePixelRatio: Math.min(2, window.devicePixelRatio || 1),
      width: width * 2,
      height: width * 2,
      phi,
      theta,
      dark: 0.55,
      diffuse: 1.4,
      mapSamples: 16000,
      mapBrightness: 5,
      baseColor: [0.36, 0.37, 0.42],
      markerColor: [0.85, 0.87, 0.9],
      glowColor: [0.55, 0.58, 0.64],
      markers: PLACES.map((location) => ({ location, size: 0.055 })),
    });

    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velocity = 0;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      phi += dx * 0.006;
      theta = Math.max(-0.9, Math.min(0.9, theta + dy * 0.004));
      velocity = dx * 0.006;
      idleSince = performance.now();
    };
    const up = (e: PointerEvent) => {
      dragging = false;
      idleSince = performance.now();
      canvas.style.cursor = "grab";
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; }, { threshold: 0.05 });
    io.observe(canvas);
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      if (!dragging) {
        phi += velocity; // inertia after a swipe
        velocity *= 0.94;
        if (!reduced && performance.now() - idleSince > 1500) phi += 0.003; // slow spin when idle
        theta += (0.35 - theta) * 0.02;
      }
      globe.update({ phi, theta, width: width * 2, height: width * 2 });
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      globe.destroy();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const step = (d: number) => setActive((a) => (a + d + CUSTOMER_REVIEWS.length) % CUSTOMER_REVIEWS.length);

  return (
    <section
      {...wrapProps}
      style={customStyle}
      data-reveal
      className={`section-obsidian store-section overflow-hidden ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      <div ref={wrapRef} className="store-container grid items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-[#c3c3cc]">{cfg.subtitle?.[lang] || c.eyebrow}</p>
          <h2 className="mt-4 font-editorial text-4xl font-normal leading-tight text-[#f5f5f5] sm:text-5xl">{cfg.title?.[lang] || c.title}</h2>

          <p className="mt-8 flex items-baseline gap-3">
            <motion.span className="font-editorial text-6xl font-medium tabular-nums text-[#f5f5f5] sm:text-7xl">{shown}</motion.span>
            <span className="text-3xl text-[#d3d7de]">+</span>
          </p>
          <p className="mt-1 text-sm text-[#c3c3cc]">{c.unit}</p>

          <div className="mt-8 min-h-[170px] rounded-2xl border border-white/10 bg-[#2d374b] p-6">
            <AnimatePresence mode="wait">
              <motion.figure
                key={review.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
              >
                <div className="flex gap-1 text-[#d3d7de]" aria-label={`${review.rating} / 5`}>
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 text-base leading-relaxed text-[#f5f5f5]">“{review.text[lang]}”</blockquote>
                <figcaption className="mt-4 text-sm text-[#c3c3cc]">
                  {review.name} · {review.city}
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="mt-4 flex gap-2">
            <button type="button" aria-label="Previous review" onClick={() => step(-1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-[#f5f5f5] transition-colors hover:border-white/50"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" aria-label="Next review" onClick={() => step(1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-[#f5f5f5] transition-colors hover:border-white/50"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[560px]">
          <canvas
            ref={canvasRef}
            aria-label="3D globe, drag to rotate"
            className="h-full w-full cursor-grab"
            style={{ contain: "layout paint size", touchAction: "pan-y" }}
          />
          <p className="pointer-events-none absolute inset-x-0 bottom-0 text-center text-xs tracking-wide text-[#c3c3cc]">{c.hint}</p>
        </div>
      </div>
    </section>
  );
}
