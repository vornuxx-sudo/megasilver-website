import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type Ref } from "react";
import { Link } from "@tanstack/react-router";
import type { ContactLink, FooterContent } from "./content";

export const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
export const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

export function ArrowUpRight({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={className}>
      <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function useSamarkandTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(id);
  }, []);
  if (!now) return { time: "—:—", date: "SAMARKAND" };
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Samarkand",
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "short",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return { time: `${get("hour")}:${get("minute")}`, date: `${get("day")} ${get("month").toUpperCase()} · SAMARKAND` };
}

export function MagneticButton({ href, children }: { href: string; children: ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const place = (event: PointerEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || !fill.current) return;
    fill.current.style.left = `${event.clientX - rect.left}px`;
    fill.current.style.top = `${event.clientY - rect.top}px`;
  };
  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noreferrer"
      onPointerEnter={(event) => {
        place(event);
        if (ref.current) ref.current.dataset['hover'] = "";
      }}
      onPointerMove={(event) => {
        const el = ref.current;
        if (!el || window.matchMedia("(pointer: coarse)").matches) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--tx", `${((event.clientX - (rect.left + rect.width / 2)) * 0.12).toFixed(1)}px`);
        el.style.setProperty("--ty", `${((event.clientY - (rect.top + rect.height / 2)) * 0.18).toFixed(1)}px`);
      }}
      onPointerLeave={(event) => {
        place(event);
        if (!ref.current) return;
        delete ref.current.dataset['hover'];
        ref.current.style.setProperty("--tx", "0px");
        ref.current.style.setProperty("--ty", "0px");
      }}
      className="machines-mag group"
    >
      <span ref={fill} aria-hidden className="machines-mag-fill" />
      <span className="machines-mag-label">{children}</span>
      <span aria-hidden className="machines-mag-arrows">
        <ArrowUpRight className="machines-arrow-a" />
        <ArrowUpRight className="machines-arrow-b" />
      </span>
    </a>
  );
}

export function TrustMarks() {
  return (
    <div className="machines-avatars" aria-hidden>
      {["925", "MS", "UZ"].map((label, index) => (
        <span key={label} className={`machines-avatar machines-avatar-${index + 1}`}>{label}</span>
      ))}
    </div>
  );
}

export function BrandMark({ logoUrl, alt }: { logoUrl: string; alt: string }) {
  return <img src={logoUrl} alt={alt} className="machines-brand-mark" loading="lazy" />;
}

export function IndexLink({ link }: { link: ContactLink }) {
  const className = "machines-index-link group";
  const label = <span className="machines-link-u">{link.label}</span>;
  if (link.external) {
    return <a href={link.href} target="_blank" rel="noreferrer" className={className}>{label}</a>;
  }
  return <Link to={link.href} className={className}>{label}</Link>;
}

export function WriteToUs({ content }: { content: FooterContent }) {
  const clock = useSamarkandTime();
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content.panel.phone);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // The phone link remains available when clipboard access is blocked.
    }
  };
  return (
    <div className="machines-rise-panel machines-glass-chip machines-write" style={delay(60)}>
      <p className="machines-mono machines-panel-kicker">( {content.panel.kicker} )</p>
      <p className="machines-reply"><span className="machines-live-dot" />{content.panel.direct}<span>· {clock.time}</span></p>
      <div className="machines-phone-row">
        <a href={`tel:${content.panel.phone.replace(/[^\d+]/g, "")}`} className="machines-email-link machines-mono">
          <span className="machines-link-u">{content.panel.phone}</span>
        </a>
        <a href={`tel:${content.panel.secondaryPhone.replace(/[^\d+]/g, "")}`} className="machines-secondary-phone machines-mono">
          <span className="machines-link-u">{content.panel.secondaryPhone}</span>
        </a>
        <button type="button" onClick={copy} className="machines-copy-btn">
          <span aria-live="polite">{copied ? content.copied : content.copy}</span>
          <svg viewBox="0 0 12 12" fill="none" aria-hidden>
            {copied ? <path d="M2.5 6.5 5 9l4.5-6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /> : <><rect x="3.5" y="3.5" width="6" height="6" rx="1.4" stroke="currentColor" strokeWidth="1.1" /><path d="M2.5 7.5v-4a1 1 0 0 1 1-1h4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" /></>}
          </svg>
        </button>
      </div>
    </div>
  );
}

function Postmark() {
  const clock = useSamarkandTime();
  return (
    <div className="machines-postmark" aria-hidden>
      <span>925</span>
      <small>{clock.time}</small>
      <small>{clock.date}</small>
    </div>
  );
}

export function Postcard({ content, cardRef }: { content: FooterContent; cardRef: Ref<HTMLDivElement> }) {
  return (
    <div ref={cardRef} className="machines-postcard machines-glass-card machines-rise-panel" style={delay(160)}>
      <div className="machines-stamp" aria-hidden><span>MS</span><small>925</small></div>
      <Postmark />
      <div className="machines-postcard-copy">
        <p className="machines-postcard-title">{content.postcard.title}</p>
        <p className="machines-postcard-note">{content.postcard.note}</p>
      </div>
      <a href={content.postcard.href} target="_blank" rel="noreferrer" className="machines-postcard-action">
        <span>{content.postcard.cta}</span><ArrowUpRight />
      </a>
    </div>
  );
}
