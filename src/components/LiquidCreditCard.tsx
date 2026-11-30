import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { Clock, FlipHorizontal2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WaterShader } from "@/components/checkout/WaterShader";
import type { Language, PaymentMethod } from "@/lib/types";

import { SITE_ANIMATION, LIQUID_COPY, siteConfig } from "@/config/siteConfig";

export function LiquidPaymentCard({
  name,
  method,
  recipient,
  transferCode,
  amount,
  lang,
  busy = false,
}: {
  name: string;
  method: PaymentMethod;
  recipient: string;
  transferCode: string;
  amount: string;
  lang: Language;
  busy?: boolean;
}) {
  const reduced = useReducedMotion();
  const physics = SITE_ANIMATION.liquid;
  const text = LIQUID_COPY[lang];
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateY = useSpring(x, physics.tiltSpring);
  const rotateX = useSpring(y, physics.tiltSpring);
  const sloshTarget = useMotionValue(0);
  const slosh = useSpring(sloshTarget, physics.waterSpring);
  const [back, setBack] = useState(false);
  const [glOk, setGlOk] = useState(true);
  const slopeRef = useRef(0);
  useEffect(() => slosh.on("change", (v) => { slopeRef.current = -v * 0.02; }), [slosh]);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const sequence = useRef(0);
  useEffect(() => {
    if (reduced) return;
    sloshTarget.set(physics.typeSlosh);
    const timer = window.setTimeout(() => sloshTarget.set(0), physics.settleDelay);
    return () => window.clearTimeout(timer);
  }, [name, method, reduced, sloshTarget]);

  const status = text.pending;
  return (
    <div className="liquid-card-perspective">
      <motion.div
        className="liquid-payment-card"
        style={{ rotateX: reduced ? 0 : rotateX, rotateY: reduced ? 0 : rotateY }}
        onPointerMove={(event) => {
          if (reduced || event.pointerType !== "mouse") return;
          const rect = event.currentTarget.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width - 0.5;
          const py = (event.clientY - rect.top) / rect.height - 0.5;
          x.set(px * physics.tiltY);
          y.set(-py * physics.tiltX);
          sloshTarget.set(px * physics.slosh);
          event.currentTarget.style.setProperty("--glass-light-x", `${(px + 0.5) * 100}%`);
        }}
        onPointerLeave={() => {
          x.set(0);
          y.set(0);
          sloshTarget.set(0);
        }}
        onPointerDown={(event) => {
          if (reduced) return;
          x.set(0);
          y.set(0);
          const rect = event.currentTarget.getBoundingClientRect();
          const id = ++sequence.current;
          setRipples((previous) => [
            ...previous.slice(-3),
            { id, x: event.clientX - rect.left, y: event.clientY - rect.top },
          ]);
          sloshTarget.set(physics.tapSlosh);
        }}
        onPointerUp={() => sloshTarget.set(0)}
      >
        {glOk && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[8px]">
            <WaterShader slopeRef={slopeRef} level={busy ? 0.85 : 0.45} busy={busy} reduced={!!reduced} onFail={() => setGlOk(false)} />
          </div>
        )}
        <motion.div
          className="liquid-water"
          hidden={glOk}
          style={{ rotate: reduced ? 0 : slosh }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 600 260" preserveAspectRatio="none">
            <motion.path
              fill="var(--glass-water)"
              animate={
                reduced
                  ? {}
                  : {
                      d: [
                        "M0 70 Q150 10 300 70 T600 70 V260 H0Z",
                        "M0 60 Q150 120 300 60 T600 60 V260 H0Z",
                        "M0 70 Q150 10 300 70 T600 70 V260 H0Z",
                      ],
                    }
              }
              transition={{ duration: physics.waveDuration, repeat: Infinity, ease: "easeInOut" }}
              d="M0 70 Q150 10 300 70 T600 70 V260 H0Z"
            />
            <path fill="var(--glass-water-edge)" d="M0 105 Q150 50 300 105 T600 105 V260 H0Z" />
          </svg>
        </motion.div>
        <motion.div
          className="liquid-card-flipper"
          animate={{ rotateY: back ? 180 : 0 }}
          transition={reduced ? { duration: 0 } : { type: "spring", ...physics.flipSpring }}
        >
          <div className="liquid-card-face" style={{ opacity: back ? 0 : 1 }}>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium">{siteConfig.brand.name}</span>
              <span className="text-xs uppercase">
                {method === "naqd"
                  ? lang === "ru"
                    ? "Наличные"
                    : lang === "uz"
                      ? "Naqd"
                      : "Cash"
                  : method}
              </span>
            </div>
            <div className="mt-auto">
              <p className="liquid-card-amount">{amount}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {method === "click" ? recipient : status}
              </p>
            </div>
            <p className="mt-5 truncate text-sm uppercase">{name.trim() || text.order}</p>
          </div>
          <div className="liquid-card-face liquid-card-back" style={{ opacity: back ? 1 : 0 }}>
            <div className="liquid-magnetic-stripe" />
            <p className="mt-4 text-xs text-muted-foreground">
              {method === "click" ? text.transfer : status}
            </p>
            <p className="mt-2 break-all font-mono text-base">
              {method === "click" ? transferCode : amount}
            </p>
            <span className="mt-auto flex items-center gap-2 text-xs">
              <Clock className="size-3.5" />
              {status}
            </span>
          </div>
        </motion.div>
        <Button
          variant="ghost"
          size="icon"
          className="liquid-flip"
          aria-label={text.flip}
          onClick={() => setBack(!back)}
        >
          <FlipHorizontal2 />
        </Button>
        <AnimatePresence>
          {ripples.map((ripple) => (
            <motion.span
              key={ripple.id}
              className="liquid-ripple"
              style={{ left: ripple.x, top: ripple.y }}
              initial={{ scale: 0, opacity: 0.6 }}
              animate={{ scale: physics.rippleScale, opacity: 0 }}
              transition={{ duration: physics.rippleDuration }}
              onAnimationComplete={() =>
                setRipples((previous) => previous.filter((item) => item.id !== ripple.id))
              }
            />
          ))}
        </AnimatePresence>
      </motion.div>
      <AnimatePresence>
        {busy && !reduced && (
          <motion.span
            aria-hidden="true"
            className="liquid-droplet"
            initial={{ y: -8, scale: 0.2, opacity: 0 }}
            animate={{ y: 36, scale: [0.2, 1, 0.6], opacity: [0, 1, 0] }}
            transition={{ duration: physics.rippleDuration, repeat: Infinity }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
