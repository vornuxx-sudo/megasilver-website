import { useEffect, useRef, useState } from "react";
import { SITE_ANIMATION } from "@/config/siteConfig";
import type { FooterContent } from "./content";
import { Mist } from "./mist";
import { useInView } from "./useInView";
import { ArrowUpRight, Postcard, WriteToUs, delay, toTop } from "./parts";

const FS = 200;
const LEAD = 0.92;
type Glyph = { ch: string; i: number; line: number; x: number; y: number };
type WordLayout = { glyphs: Glyph[]; box: { x: number; y: number; w: number; h: number } };

export function HelloPanel({ content }: { content: FooterContent }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const mistRef = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const wordWrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const measureRefs = useRef<(SVGTextElement | null)[]>([]);
  const [layout, setLayout] = useState<WordLayout | null>(null);
  const panelIn = useInView(panelRef, SITE_ANIMATION.footer.panelThreshold);

  useEffect(() => {
    let alive = true;
    setLayout(null);
    void (async () => {
      try {
        await document.fonts.load(`700 ${FS}px Satoshi`);
        await document.fonts.ready;
      } catch {
        // The fallback face still produces a valid glyph layout.
      }
      if (!alive) return;
      const glyphs: Glyph[] = [];
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      content.word.forEach((line, lineIndex) => {
        const element = measureRefs.current[lineIndex];
        if (!element) return;
        const y = lineIndex * LEAD * FS;
        for (let index = 0; index < line.length; index++) {
          const ch = line[index];
          if (!ch || ch === " ") continue;
          glyphs.push({
            ch,
            i: glyphs.length,
            line: lineIndex,
            x: element.getStartPositionOfChar(index).x,
            y,
          });
        }
        const box = element.getBBox();
        x0 = Math.min(x0, box.x);
        y0 = Math.min(y0, box.y);
        x1 = Math.max(x1, box.x + box.width);
        y1 = Math.max(y1, box.y + box.height);
      });
      if (!glyphs.length) return;
      const pad = FS * 0.03;
      setLayout({
        glyphs,
        box: { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 },
      });
    })();
    return () => {
      alive = false;
    };
  }, [content.word]);

  useEffect(() => {
    const panel = panelRef.current;
    const canvas = mistRef.current;
    if (!panel || !canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mist = new Mist(canvas, reduced);
    if (mist.ok) panel.dataset["mist"] = "";
    const onPointerMove = (event: PointerEvent) => {
      mist.setPointer(event.clientX, event.clientY, true);
      const card = cardRef.current;
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      }
    };
    const onPointerLeave = () => mist.setPointer(0, 0, false);
    panel.addEventListener("pointermove", onPointerMove, { passive: true });
    panel.addEventListener("pointerleave", onPointerLeave);
    let raf = 0;
    const apply = () => {
      raf = 0;
      const rect = panel.getBoundingClientRect();
      const progress = Math.min(
        1,
        Math.max(
          0,
          (window.innerHeight - rect.top) /
            (window.innerHeight * SITE_ANIMATION.footer.scrollRange),
        ),
      );
      const eased = reduced ? 1 : 1 - (1 - progress) ** 3;
      panel.style.setProperty(
        "--panel-inset-y",
        `${((1 - eased) * SITE_ANIMATION.footer.insetY).toFixed(2)}%`,
      );
      panel.style.setProperty(
        "--panel-inset-x",
        `${((1 - eased) * SITE_ANIMATION.footer.insetX).toFixed(2)}%`,
      );
      if (wordWrapRef.current)
        wordWrapRef.current.style.transform = `translate3d(0, ${((1 - eased) * SITE_ANIMATION.footer.wordTravel).toFixed(2)}%, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      panel.removeEventListener("pointermove", onPointerMove);
      panel.removeEventListener("pointerleave", onPointerLeave);
      mist.dispose();
    };
  }, []);

  const box = layout?.box;
  const viewBox = box ? `${box.x} ${box.y} ${box.w} ${box.h}` : `0 ${-FS} ${FS * 2.6} ${FS * 2}`;
  const glyphs = layout?.glyphs ?? [];
  const word = content.word.join(" ");

  return (
    <div
      ref={panelRef}
      data-in={panelIn || undefined}
      className="machines-hello-panel machines-contact-panel"
    >
      <canvas ref={mistRef} aria-hidden className="machines-mist" />
      <div aria-hidden className="machines-panel-grain" />
      <div className="machines-panel-top">
        <WriteToUs content={content} />
        <div className="machines-postcard-slot">
          <Postcard content={content} cardRef={cardRef} />
        </div>
      </div>
      <div ref={wordWrapRef} className="machines-word-region">
        <svg
          ref={svgRef}
          viewBox={viewBox}
          preserveAspectRatio="xMinYMax meet"
          data-in={panelIn && layout ? "" : undefined}
          className="machines-gw"
          fontSize={FS}
          fontWeight={700}
          role="img"
          aria-label={word}
        >
          <defs>
            {content.word.map((_, lineIndex) => (
              <linearGradient
                key={lineIndex}
                id={`machines-gw-fill-${lineIndex}`}
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1={lineIndex * LEAD * FS - FS * 0.74}
                x2="0"
                y2={lineIndex * LEAD * FS + FS * 0.24}
              >
                <stop offset="0" stopColor="var(--machines-word-top)" />
                <stop offset="1" stopColor="var(--machines-word-bottom)" />
              </linearGradient>
            ))}
            <linearGradient
              id="machines-gw-sheen"
              gradientUnits="userSpaceOnUse"
              x1="-260"
              y1={-FS}
              x2="0"
              y2={FS * 0.3}
            >
              <stop offset="0" stopColor="var(--machines-sheen)" stopOpacity="0" />
              <stop offset="0.5" stopColor="var(--machines-sheen)" stopOpacity="0.32" />
              <stop offset="1" stopColor="var(--machines-sheen)" stopOpacity="0" />
              <animateTransform
                attributeName="gradientTransform"
                type="translate"
                values="-700 0; 1500 0; 1500 0"
                keyTimes="0; 0.42; 1"
                dur={`${SITE_ANIMATION.footer.sheenDuration}s`}
                repeatCount="indefinite"
              />
            </linearGradient>
          </defs>
          {content.word.map((line, lineIndex) => (
            <text
              key={lineIndex}
              ref={(element) => {
                measureRefs.current[lineIndex] = element;
              }}
              x={0}
              y={lineIndex * LEAD * FS}
              letterSpacing="-0.035em"
              visibility="hidden"
            >
              {line}
            </text>
          ))}
          <a
            href={content.cta.href}
            target="_blank"
            rel="noreferrer"
            aria-label={`${word} — ${content.cta.label}`}
            className="machines-gw-link"
          >
            {glyphs.map((glyph) => (
              <text
                key={`fill-${glyph.i}`}
                x={glyph.x}
                y={glyph.y}
                className="machines-gw-letter"
                style={delay(glyph.i * SITE_ANIMATION.footer.glyphStagger)}
                fill={`url(#machines-gw-fill-${glyph.line})`}
              >
                {glyph.ch}
              </text>
            ))}
            {glyphs.map((glyph) => (
              <text
                key={`sheen-${glyph.i}`}
                x={glyph.x}
                y={glyph.y}
                className="machines-gw-letter"
                style={delay(glyph.i * SITE_ANIMATION.footer.glyphStagger)}
                fill="url(#machines-gw-sheen)"
              >
                {glyph.ch}
              </text>
            ))}
          </a>
        </svg>
      </div>
      <div className="machines-panel-bottom">
        <ul className="machines-glass-chip machines-socials" aria-label={content.elsewhere}>
          {content.socials.map((social) => (
            <li key={social.label}>
              <a
                href={social.href}
                target={social.external ? "_blank" : undefined}
                rel={social.external ? "noreferrer" : undefined}
                className="machines-social group"
              >
                <span className="machines-link-u">{social.label}</span>
                <ArrowUpRight />
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={toTop}
          className="machines-glass-chip machines-top-button group"
        >
          {content.backToTop}
          <svg viewBox="0 0 12 12" fill="none" aria-hidden>
            <path
              d="M6 10V2.5M2.5 5.5 6 2l3.5 3.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
