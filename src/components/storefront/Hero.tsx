import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

import { LiquidMetalButton } from "@/components/LiquidMetalButton";
import { getDisplayPieces } from "@/lib/display-pieces";

import { useSectionContext, type SectionRendererProps } from "./section-context";

const COPY = {
  uz: { title: "Nafis 925 kumush taqinchoqlar", line: "Ayollar uchun nozik uzuk, sirg'a va bilaguzuklar.", cta: "Kolleksiyani ko'rish" },
  ru: { title: "Изящное серебро 925", line: "Тонкие кольца, серьги и браслеты для женщин.", cta: "Смотреть коллекцию" },
  en: { title: "Refined 925 silver jewelry", line: "Delicate rings, earrings and bracelets for women.", cta: "Shop the collection" },
} as const;

export function Hero(props: SectionRendererProps) {
  const { cfg, lang, products, wrapProps, customStyle, selectRing, badge } = useSectionContext(props);
  const reduce = useReducedMotion();
  // Four featured women's pieces from the live catalog: ring, earrings, bracelet, luxury set.
  const slides = useMemo(() => {
    const all = getDisplayPieces(products, lang, 6);
    const find = (re: RegExp, fallback: string, label: string) => {
      const hit = all.find((x) => re.test(`${x.name} ${x.product?.slug ?? ""}`));
      return { id: hit?.id ?? label, image: hit?.image ?? fallback, name: hit?.name ?? label };
    };
    return [
      find(/uzuk|ring|кольц/i, "/images/catalog/prod-ring-silver.jpg", "Ring"),
      find(/sirg|earring|серьг/i, "/images/catalog/prod-earrings-silver.jpg", "Earrings"),
      find(/bilaguzuk|bracelet|браслет/i, "/images/catalog/prod-bracelet-silver.jpg", "Bracelet"),
      find(/komplekt|set|комплект/i, "/images/catalog/prod-set-luxury.jpg", "Luxury set"),
    ];
  }, [products, lang]);
  const [idx, setIdx] = useState(0);
  const piece = slides[idx]!;
  const go = (d: number) => setIdx((i) => (i + d + slides.length) % slides.length);
  const c = COPY[lang];

  // Soft 3D tilt of the featured piece that follows the pointer
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotY = useSpring(useTransform(px, [-1, 1], [-12, 12]), { stiffness: 120, damping: 16 });
  const rotX = useSpring(useTransform(py, [-1, 1], [9, -9]), { stiffness: 120, damping: 16 });
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - b.left) / b.width) * 2 - 1);
    py.set(((e.clientY - b.top) / b.height) * 2 - 1);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <section
      {...wrapProps}
      style={customStyle}
      className={`luxury-hero relative isolate overflow-hidden ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(800px 500px at 78% 40%, rgba(211,215,222,0.16), transparent 60%), radial-gradient(700px 500px at 5% 100%, rgba(195,195,204,0.10), transparent 60%), #232b3b",
        }}
      />
      <div className="store-container grid min-h-[min(720px,88svh)] items-center gap-8 px-5 py-10 sm:px-8 sm:py-16 lg:grid-cols-2">
        <div>
          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="font-editorial text-5xl font-medium leading-[1.05] text-[#f5f5f5] sm:text-6xl lg:text-7xl"
          >
            {cfg.title?.[lang] || c.title}
          </motion.h1>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="mt-5 max-w-md text-base text-[#c3c3cc]"
          >
            {cfg.body?.[lang] || c.line}
          </motion.p>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="mt-9"
          >
            <Link to="/catalog">
              <LiquidMetalButton type="button">{cfg.ctaLabel?.[lang] || c.cta}</LiquidMetalButton>
            </Link>
          </motion.div>
        </div>

        <div className="relative mx-auto w-full max-w-[460px]" style={{ perspective: 1100 }} onPointerMove={onMove} onPointerLeave={onLeave}>
          {/* soft ambient glow so the card melts into the dark page */}
          <div aria-hidden className="absolute -inset-8 -z-10 rounded-[48px] bg-[radial-gradient(closest-side,rgba(215,219,228,0.22),transparent_75%)] blur-2xl" />
          <motion.div
            style={{ rotateX: reduce ? 0 : rotX, rotateY: reduce ? 0 : rotY, transformStyle: "preserve-3d" }}
            className="relative aspect-square overflow-hidden rounded-[32px] border border-white/15 bg-[#232b3b] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.img
                key={piece.id}
                src={piece.image}
                alt={piece.name}
                fetchPriority="high"
                draggable={false}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -50) go(1);
                  else if (info.offset.x > 50) go(-1);
                }}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 h-full w-full cursor-grab touch-pan-y object-cover active:cursor-grabbing"
              />
            </AnimatePresence>
            {/* darken the edges a little so bright photos sit well on the dark page */}
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(35,43,59,0.55),transparent_45%)]" />
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#f5f5f5] backdrop-blur-md">
              925 PROBA · SAMARKAND
            </span>
          </motion.div>
          <div className="mt-5 flex justify-center gap-2.5" role="group" aria-label="Featured pieces">
            {slides.map((sl, i) => (
              <button
                key={sl.id + i}
                type="button"
                aria-label={sl.name}
                aria-current={i === idx}
                onClick={() => setIdx(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${i === idx ? "w-6 bg-[#f5f5f5]" : "w-1.5 bg-white/30 hover:bg-white/60"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
