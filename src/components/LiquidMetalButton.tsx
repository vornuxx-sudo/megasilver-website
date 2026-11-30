import type { ButtonHTMLAttributes } from "react";
import { LiquidMetal } from "@paper-design/shaders-react";

/** Pill button whose face is a live liquid-metal shader (silver to champagne gold). */
export function LiquidMetalButton({ children, className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className={`metal-btn group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-[#1a1a1a] px-8 text-xs font-semibold uppercase tracking-[0.2em] text-[#f5f5f5] shadow-[0_10px_30px_-10px_rgba(211,215,222,0.6)] transition-transform duration-300 hover:scale-[1.03] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      <LiquidMetal
        aria-hidden
        className="absolute inset-0 h-full w-full"
        colorBack="#6b6b73"
        colorTint="#eef0f3"
        shape="none"
        repetition={2.5}
        softness={0.55}
        distortion={0.18}
        contour={0.4}
        angle={70}
        speed={0.45}
        scale={1.4}
        fit="cover"
      />
      <span aria-hidden className="absolute inset-0 bg-black/35" />
      <span className="relative z-10 flex items-center gap-2 [text-shadow:0_1px_6px_rgba(0,0,0,0.8)]">{children}</span>
    </button>
  );
}
