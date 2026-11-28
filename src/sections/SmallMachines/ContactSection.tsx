import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import type { FooterContent } from "./content";
import { Mist } from "./mist";
import { ArrowUpRight, BrandMark, IndexLink, MagneticButton, Postcard, TrustMarks, WriteToUs, delay, toTop } from "./parts";

const FS = 200;
const LEAD = 0.92;

type Glyph = { ch: string; i: number; line: number; x: number; y: number };
type WordLayout = { glyphs: Glyph[]; box: { x: number; y: number; w: number; h: number } };

function useInView(ref: RefObject<Element | null>, threshold: number) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setInView(true);
        observer.disconnect();
      }
    }, { threshold });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, threshold]);
  return inView;
}

interface ContactSectionProps {
  content: FooterContent;
  logoUrl: string;
  logoAlt: string;
  stageColor?: string;
  inkColor?: string;
}

export default function ContactSection({ content, logoUrl, logoAlt, stageColor, inkColor }: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, 0.12);
  const style = {
    ...(stageColor ? { "--machines-stage": stageColor } : {}),
    ...(inkColor ? { "--machines-ink": inkColor } : {}),
  } as CSSProperties;

  return (
    <section ref={sectionRef} id="contact" aria-label="Contact Mega Silver" data-in={inView || undefined} className="machines-contact" style={style}>
      <div className="machines-contact-left">
        <div>
          <p className="machines-tag machines-rise" style={delay(0)}><span className="machines-pulse-dot" />{content.tag}</p>
          <h2 className="machines-c-headline">
            <span className="machines-line-mask"><span className="machines-reveal-line" style={delay(80)}>{content.headline.first}</span></span>
            <span className="machines-line-mask"><span className="machines-reveal-line" style={delay(170)}><em className="machines-accent">{content.headline.accent}</em></span></span>
          </h2>
          <p className="machines-c-lede machines-c-space machines-rise" style={delay(240)}>{content.lede}</p>
          <div className="machines-c-avatars machines-c-space machines-rise" style={delay(320)}><TrustMarks /><p>{content.proof}</p></div>
          <div className="machines-c-cta machines-c-space machines-rise" style={delay(400)}><MagneticButton href={content.cta.href}>{content.cta.label}</MagneticButton></div>
        </div>
        <div className="machines-c-bottom machines-rise" style={delay(480)}>
          <div className="machines-brand-row"><BrandMark logoUrl={logoUrl} alt={logoAlt} /><div><p className="machines-brand-name">Mega Silver</p><p className="machines-c-brand-tagline">SEREBRO 925 · {content.brand.tagline}</p></div></div>
          <div className="machines-c-index">
            {content.columns.map((column) => <nav key={column.title} aria-label={column.title}><p className="machines-column-title">{column.title}</p><ul>{column.links.map((link) => <li key={link.label}><IndexLink link={link} /></li>)}</ul></nav>)}
          </div>
          <p className="machines-c-copy">{content.copyright}</p>
        </div>
      </div>
      <HelloPanel content={content} />
    </section>
  );
}

function HelloPanel({ content }: { content: FooterContent }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const mistRef = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const wordWrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const measureRefs = useRef<(SVGTextElement | null)[]>([]);
  const [layout, setLayout] = useState<WordLayout | null>(null);
  const panelIn = useInView(panelRef, 0.25);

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
          glyphs.push({ ch, i: glyphs.length, line: lineIndex, x: element.getStartPositionOfChar(index).x, y });
        }
        const box = element.getBBox();
        x0 = Math.min(x0, box.x);
        y0 = Math.min(y0, box.y);
        x1 = Math.max(x1, box.x + box.width);
        y1 = Math.max(y1, box.y + box.height);
      });
      if (!glyphs.length) return;
      const pad = FS * 0.03;
      setLayout({ glyphs, box: { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 } });
    })();
    return () => { alive = false; };
  }, [content.word]);

  useEffect(() => {
    const panel = panelRef.current;
    const canvas = mistRef.current;
    if (!panel || !canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mist = new Mist(canvas, reduced);
    if (mist.ok) panel.dataset['mist'] = "";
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
      const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight * 0.85)));
      const eased = reduced ? 1 : 1 - (1 - progress) ** 3;
      panel.style.setProperty("--panel-inset-y", `${((1 - eased) * 5).toFixed(2)}%`);
      panel.style.setProperty("--panel-inset-x", `${((1 - eased) * 4).toFixed(2)}%`);
      if (wordWrapRef.current) wordWrapRef.current.style.transform = `translate3d(0, ${((1 - eased) * 10).toFixed(2)}%, 0)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(apply); };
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
    <div ref={panelRef} data-in={panelIn || undefined} className="machines-hello-panel machines-contact-panel">
      <canvas ref={mistRef} aria-hidden className="machines-mist" />
      <div aria-hidden className="machines-panel-grain" />
      <div className="machines-panel-top"><WriteToUs content={content} /><div className="machines-postcard-slot"><Postcard content={content} cardRef={cardRef} /></div></div>
      <div ref={wordWrapRef} className="machines-word-region">
        <svg ref={svgRef} viewBox={viewBox} preserveAspectRatio="xMinYMax meet" data-in={panelIn && layout ? "" : undefined} className="machines-gw" fontSize={FS} fontWeight={700} role="img" aria-label={word}>
          <defs>
            {content.word.map((_, lineIndex) => <linearGradient key={lineIndex} id={`machines-gw-fill-${lineIndex}`} gradientUnits="userSpaceOnUse" x1="0" y1={lineIndex * LEAD * FS - FS * 0.74} x2="0" y2={lineIndex * LEAD * FS + FS * 0.24}><stop offset="0" stopColor="var(--machines-word-top)" /><stop offset="1" stopColor="var(--machines-word-bottom)" /></linearGradient>)}
            <linearGradient id="machines-gw-sheen" gradientUnits="userSpaceOnUse" x1="-260" y1={-FS} x2="0" y2={FS * 0.3}><stop offset="0" stopColor="var(--machines-sheen)" stopOpacity="0" /><stop offset="0.5" stopColor="var(--machines-sheen)" stopOpacity="0.32" /><stop offset="1" stopColor="var(--machines-sheen)" stopOpacity="0" /><animateTransform attributeName="gradientTransform" type="translate" values="-700 0; 1500 0; 1500 0" keyTimes="0; 0.42; 1" dur="7.5s" repeatCount="indefinite" /></linearGradient>
          </defs>
          {content.word.map((line, lineIndex) => <text key={lineIndex} ref={(element) => { measureRefs.current[lineIndex] = element; }} x={0} y={lineIndex * LEAD * FS} letterSpacing="-0.035em" visibility="hidden">{line}</text>)}
          <a href={content.cta.href} target="_blank" rel="noreferrer" aria-label={`${word} — ${content.cta.label}`} className="machines-gw-link">
            {glyphs.map((glyph) => <text key={`fill-${glyph.i}`} x={glyph.x} y={glyph.y} className="machines-gw-letter" style={delay(glyph.i * 55)} fill={`url(#machines-gw-fill-${glyph.line})`}>{glyph.ch}</text>)}
            {glyphs.map((glyph) => <text key={`sheen-${glyph.i}`} x={glyph.x} y={glyph.y} className="machines-gw-letter" style={delay(glyph.i * 55)} fill="url(#machines-gw-sheen)">{glyph.ch}</text>)}
          </a>
        </svg>
      </div>
      <div className="machines-panel-bottom">
        <ul className="machines-glass-chip machines-socials" aria-label={content.elsewhere}>{content.socials.map((social) => <li key={social.label}><a href={social.href} target={social.external ? "_blank" : undefined} rel={social.external ? "noreferrer" : undefined} className="machines-social group"><span className="machines-link-u">{social.label}</span><ArrowUpRight /></a></li>)}</ul>
        <button type="button" onClick={toTop} className="machines-glass-chip machines-top-button group">{content.backToTop}<svg viewBox="0 0 12 12" fill="none" aria-hidden><path d="M6 10V2.5M2.5 5.5 6 2l3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
      </div>
    </div>
  );
}
