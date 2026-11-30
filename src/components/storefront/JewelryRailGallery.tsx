import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, type MotionValue } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";

import { getLocalizedProductName } from "@/lib/cms-defaults";
import { resolveProductImageUrl } from "@/lib/format";
import type { Language } from "@/lib/types";

import { useSectionContext, type SectionRendererProps } from "./section-context";

type VideoPiece = { id: string; src: string; poster?: string; name: string };

const isVideo = (url: string) => /\.(mp4|webm|mov)(\?|$)/i.test(url);

// Your videos (public/videos). Once you upload product videos in the admin panel, those replace these.
const STATIC_VIDEOS: { id: string; name: Record<Language, string> }[] = [
  { id: "dior-set", name: { uz: "Komplekt", ru: "Комплект", en: "Set" } },
  { id: "chain-bracelet", name: { uz: "Zanjir va bilaguzuk", ru: "Цепочка и браслет", en: "Chain & bracelet" } },
  { id: "new-rings", name: { uz: "Yangi uzuklar", ru: "Новые кольца", en: "New rings" } },
  { id: "event-rings", name: { uz: "Bayram uzuklari", ru: "Кольца на праздник", en: "Occasion rings" } },
  { id: "dainty-ring", name: { uz: "Nozik uzuk", ru: "Тонкое кольцо", en: "Dainty ring" } },
  { id: "ring-collection", name: { uz: "Uzuklar kolleksiyasi", ru: "Коллекция колец", en: "Ring collection" } },
  { id: "accent-ring", name: { uz: "Nozik urg'u", ru: "Нежный акцент", en: "Delicate accent" } },
  { id: "roberto-set", name: { uz: "Moissanit komplekt", ru: "Комплект с муассанитом", en: "Moissanite set" } },
  { id: "chain", name: { uz: "Zanjir", ru: "Цепочка", en: "Chain" } },
  { id: "earrings", name: { uz: "Sirg'alar", ru: "Серьги", en: "Earrings" } },
];

const COPY = {
  uz: { title: "Kumush vitrina", line: "Ustiga olib boring, videoni ko'ring. Bosing, ovoz yoqiladi.", sound: "Ovoz" },
  ru: { title: "Витрина серебра", line: "Наведите, чтобы смотреть видео. Нажмите, чтобы включить звук.", sound: "Звук" },
  en: { title: "The Silver Rail", line: "Hover to preview a video. Tap to hear it with sound.", sound: "Sound" },
} as const;

const REST = -62; // resting angle: pieces hang turned away on the rail, like garments on a hanger rail
const HOOK = "M10,34 L10,5 C10,0 14,-1 17,2 C19,4 19,7 18,9";

/** Chrome hook that sits over the rail, hanger bar below it. Scales to the piece width. */
function Hanger() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[-6px] h-10">
      <svg width="28" height="40" viewBox="0 0 28 40" className="absolute left-1/2 top-0 -translate-x-1/2 overflow-visible">
        <defs>
          <linearGradient id="rail-chrome" x1="0" x2="1">
            <stop offset="0" stopColor="#8c8f98" />
            <stop offset="0.35" stopColor="#ffffff" />
            <stop offset="0.8" stopColor="#6e717a" />
            <stop offset="1" stopColor="#b9bcc4" />
          </linearGradient>
        </defs>
        <g transform="translate(4 0)">
          <path d={HOOK} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="3.6" strokeLinecap="round" transform="translate(1 1.2)" />
          <path d={HOOK} fill="none" stroke="url(#rail-chrome)" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      </svg>
      <div className="absolute inset-x-1.5 top-[27px] h-[5px] rounded-full bg-gradient-to-b from-[#f2f3f6] via-[#aeb2bb] to-[#6e717a] shadow-[0_2px_4px_rgba(0,0,0,0.5)]" />
    </div>
  );
}

function HangingPiece({
  piece,
  index,
  active,
  soundOn,
  onHover,
  onPick,
  registerSwing,
  reduce,
  soundLabel,
}: {
  piece: VideoPiece;
  index: number;
  active: boolean;
  soundOn: boolean;
  onHover: () => void;
  onPick: () => void;
  registerSwing: (i: number, mv: MotionValue<number>) => void;
  reduce: boolean;
  soundLabel: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const swing = useMotionValue(0);
  // Under-damped spring: an impulse becomes a decaying pendulum swing, like a hanger on a rail.
  const spring = useSpring(swing, { stiffness: 60, damping: 4.5, mass: 1 });
  useEffect(() => registerSwing(index, swing), [index, swing, registerSwing]);

  // Only the front piece plays, looping. Others rest on their first frame.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active) {
      v.muted = !soundOn;
      void v.play().catch(() => {
        v.muted = true; // browser blocked sound before any tap: fall back to silent
        void v.play().catch(() => undefined);
      });
    } else {
      v.pause();
      v.currentTime = 0;
    }
  }, [active, soundOn]);

  const width = active ? 280 : 104;
  return (
    <motion.div
      layout
      transition={{ layout: { type: "spring", stiffness: 150, damping: 22 } }}
      onPointerEnter={(e) => e.pointerType === "mouse" && onHover()}
      className="relative shrink-0 pt-1"
      style={{ width: `min(${active ? "62vw" : "24vw"}, ${width}px)`, zIndex: active ? 20 : 10 }}
    >
      <motion.div style={{ rotate: reduce ? 0 : spring, transformOrigin: "50% 0%" }} className="relative flex flex-col items-center">
        <div className="relative h-8 w-full">
          <Hanger />
        </div>
        <motion.button
          type="button"
          onClick={onPick}
          aria-label={piece.name}
          animate={{ rotateY: active ? 0 : index % 2 ? -REST : REST, scale: active ? 1 : 0.97 }}
          transition={{ type: "spring", stiffness: 140, damping: 18 }}
          style={{ transformPerspective: 900 }}
          className="relative block w-full overflow-hidden rounded-lg border border-white/15 bg-[#1c1c22] shadow-[0_26px_40px_-22px_rgba(0,0,0,0.95)] outline-none focus-visible:border-white/70"
        >
          <video
            ref={videoRef}
            src={piece.src}
            poster={piece.poster}
            loop
            playsInline
            preload={active ? "auto" : "none"}
            className="aspect-[9/16] w-full object-cover"
          />
          {!active && <span aria-hidden className="absolute inset-0 bg-black/30" />}
          {active && (
            <span aria-label={soundLabel} className="absolute bottom-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-black/55 text-[#f5f5f5] backdrop-blur">
              {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </span>
          )}
        </motion.button>
        <span aria-hidden className="mt-1 h-3 w-[70%] rounded-[50%] bg-black/40 blur-md" />
        <motion.p initial={false} animate={{ opacity: active ? 1 : 0, height: active ? "auto" : 0 }} className="mt-2 overflow-hidden text-center text-sm text-[#f5f5f5]">
          {piece.name}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}

export function JewelryRailGallery(props: SectionRendererProps) {
  const { cfg, lang, products, wrapProps, customStyle, selectRing, badge } = useSectionContext(props);
  const reduce = useReducedMotion() ?? false;
  const c = COPY[lang];

  const pieces = useMemo<VideoPiece[]>(() => {
    const fromAdmin = products
      .filter((p) => p.is_available && p.images[0] && isVideo(resolveProductImageUrl(p.images[0].url, p.images[0].storage_path)))
      .map((p) => {
        const poster = p.images.find((im) => !isVideo(im.url))?.url;
        return {
          id: p.id,
          src: resolveProductImageUrl(p.images[0]!.url, p.images[0]!.storage_path),
          name: getLocalizedProductName(p, lang),
          ...(poster ? { poster } : {}),
        };
      });
    const fromBuilder = (cfg.videos ?? [])
      .filter((v) => v.url)
      .map((v, i) => ({ id: `b-${i}`, src: v.url, name: v.name?.[lang] || v.name?.uz || "", ...(v.poster ? { poster: v.poster } : {}) }));
    if (fromBuilder.length > 0) return fromBuilder;
    if (fromAdmin.length > 0) return fromAdmin;
    return STATIC_VIDEOS.map((v) => ({ id: v.id, src: `/videos/${v.id}.mp4`, poster: `/videos/${v.id}.jpg`, name: v.name[lang] }));
  }, [products, lang, cfg.videos]);

  const [active, setActive] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const swings = useRef<MotionValue<number>[]>([]);
  const registerSwing = useCallback((i: number, mv: MotionValue<number>) => {
    swings.current[i] = mv;
  }, []);

  // Turning a piece to the front nudges its neighbours, so the whole rail sways.
  const choose = (i: number) => {
    if (i === active) return;
    setActive(i);
    if (reduce) return;
    const nudge = (k: number, v: number) => {
      const mv = swings.current[k];
      if (!mv) return;
      mv.set(v);
      window.setTimeout(() => mv.set(0), 60);
    };
    nudge(i - 1, -16);
    nudge(i + 1, 16);
    nudge(active, i > active ? -10 : 10);
  };

  const pick = (i: number) => {
    if (i === active) setSoundOn((s) => !s);
    else {
      choose(i);
      setSoundOn(true); // a tap counts as permission, so the browser allows sound
    }
  };

  return (
    <section
      {...wrapProps}
      style={customStyle}
      data-reveal
      className={`section-obsidian store-section overflow-hidden ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      <div className="store-container px-4 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="font-editorial text-3xl font-normal text-[#f5f5f5] sm:text-5xl">{cfg.title?.[lang] || c.title}</h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-[#c3c3cc]">{c.line}</p>
        </div>

        <div className="relative pt-4">
          {/* brushed steel rail with end brackets */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-4 z-30 h-[14px]">
            <div className="absolute inset-x-0 top-[14px] h-3 rounded-full bg-black/40 blur-[5px]" />
            <div
              className="absolute inset-0 rounded-full"
              style={{ background: "linear-gradient(to bottom, #aeb2bb 0%, #ffffff 20%, #cfd2d9 42%, #8d9099 66%, #5d6068 100%)", boxShadow: "0 1px 0 rgba(255,255,255,0.12)" }}
            />
            <div className="absolute inset-0 rounded-full opacity-40 mix-blend-overlay" style={{ background: "repeating-linear-gradient(90deg, transparent 0 2px, rgba(255,255,255,0.5) 2px 3px, transparent 3px 7px)" }} />
            {[0, 1].map((s) => (
              <div
                key={s}
                className="absolute top-1/2 h-8 w-4 -translate-y-1/2 rounded-[3px]"
                style={{ [s ? "right" : "left"]: 6, background: "linear-gradient(to right, #c4c7ce, #8b8e97 55%, #5a5d65)", boxShadow: "0 3px 6px rgba(0,0,0,0.4)" }}
              >
                <span className="absolute left-1/2 top-1 size-1 -translate-x-1/2 rounded-full bg-black/40" />
                <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-black/40" />
              </div>
            ))}
          </div>

          <div className="flex items-start gap-3 overflow-x-auto px-3 pb-10 pt-6 sm:gap-5 lg:justify-center" onPointerLeave={() => undefined}>
            {pieces.map((p, i) => (
              <HangingPiece
                key={p.id}
                piece={p}
                index={i}
                active={active === i}
                soundOn={soundOn}
                onHover={() => choose(i)}
                onPick={() => pick(i)}
                registerSwing={registerSwing}
                reduce={reduce}
                soundLabel={c.sound}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
