import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Clock, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";

import { SITE_ANIMATION } from "@/config/siteConfig";

export function LiquidSubmitButton({
  busy,
  label,
  busyLabel,
}: {
  busy: boolean;
  label: string;
  busyLabel: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div className="mt-6" whileTap={reduced ? {} : { scale: 0.98 }}>
      <Button type="submit" disabled={busy} aria-busy={busy} className="liquid-submit w-full">
        {busy && (
          <motion.span
            className="liquid-button-fill"
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            transition={{ duration: reduced ? 0 : SITE_ANIMATION.liquid.fillDuration }}
          />
        )}
        <span className="relative flex items-center justify-center gap-2">
          {busy ? <Clock className="size-4 animate-pulse" /> : <LockKeyhole className="size-4" />}
          {busy ? busyLabel : label}
          {!busy && <ArrowRight className="size-4" />}
        </span>
      </Button>
    </motion.div>
  );
}
