import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SITE_ANIMATION } from "@/config/siteConfig";

export function LiquidFocusField({ children }: { children: ReactNode }) {
  const [focused, setFocused] = useState(false);
  const reduced = useReducedMotion();
  return (
    <div
      className="liquid-field"
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      {children}
      {focused && (
        <motion.div
          aria-hidden="true"
          layoutId="liquid-focus-ring"
          className="liquid-focus-ring"
          transition={
            reduced ? { duration: 0 } : { type: "spring", ...SITE_ANIMATION.liquid.focusSpring }
          }
        />
      )}
    </div>
  );
}
