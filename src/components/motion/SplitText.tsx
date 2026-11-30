import { useEffect, useRef } from "react";
import gsap from "gsap";

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
}

export function SplitText({ text, className = "", delay = 0.05 }: SplitTextProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const words = el.querySelectorAll<HTMLSpanElement>("[data-split-word]");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          stagger: delay,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay]);

  const words = text.split(" ");
  return (
    <span ref={containerRef} className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0">
          <span data-split-word className="inline-block">
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}