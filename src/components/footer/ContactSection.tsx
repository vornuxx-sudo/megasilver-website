import { useRef, type CSSProperties } from "react";
import { SITE_ANIMATION } from "@/config/siteConfig";
import type { FooterContent } from "./content";
import { MagneticButton } from "./MagneticButton";
import { HelloPanel } from "./HelloPanel";
import { useInView } from "./useInView";
import { BrandMark, IndexLink, TrustMarks, delay } from "./parts";

interface ContactSectionProps {
  content: FooterContent;
  logoUrl: string;
  logoAlt: string;
  stageColor?: string;
  inkColor?: string;
}

export default function ContactSection({
  content,
  logoUrl,
  logoAlt,
  stageColor,
  inkColor,
}: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, SITE_ANIMATION.footer.sectionThreshold);
  const style = {
    ...(stageColor ? { "--machines-stage": stageColor } : {}),
    ...(inkColor ? { "--machines-ink": inkColor } : {}),
  } as CSSProperties;

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-label="Contact Mega Silver"
      data-in={inView || undefined}
      className="machines-contact"
      style={style}
    >
      <div className="machines-contact-left">
        <div>
          <p
            className="machines-tag machines-rise"
            style={delay(SITE_ANIMATION.footer.revealDelays[0])}
          >
            <span className="machines-pulse-dot" />
            {content.tag}
          </p>
          <h2 className="machines-c-headline">
            <span className="machines-line-mask">
              <span
                className="machines-reveal-line"
                style={delay(SITE_ANIMATION.footer.revealDelays[1])}
              >
                {content.headline.first}
              </span>
            </span>
            <span className="machines-line-mask">
              <span
                className="machines-reveal-line"
                style={delay(SITE_ANIMATION.footer.revealDelays[2])}
              >
                <em className="machines-accent">{content.headline.accent}</em>
              </span>
            </span>
          </h2>
          <p
            className="machines-c-lede machines-c-space machines-rise"
            style={delay(SITE_ANIMATION.footer.revealDelays[3])}
          >
            {content.lede}
          </p>
          <div
            className="machines-c-avatars machines-c-space machines-rise"
            style={delay(SITE_ANIMATION.footer.revealDelays[4])}
          >
            <TrustMarks />
            <p>{content.proof}</p>
          </div>
          <div
            className="machines-c-cta machines-c-space machines-rise"
            style={delay(SITE_ANIMATION.footer.revealDelays[5])}
          >
            <MagneticButton href={content.cta.href}>{content.cta.label}</MagneticButton>
          </div>
        </div>
        <div
          className="machines-c-bottom machines-rise"
          style={delay(SITE_ANIMATION.footer.revealDelays[6])}
        >
          <div className="machines-brand-row">
            <BrandMark logoUrl={logoUrl} alt={logoAlt} />
            <div>
              <p className="machines-brand-name">{content.brand.name}</p>
              <p className="machines-c-brand-tagline">SEREBRO 925 · {content.brand.tagline}</p>
            </div>
          </div>
          <div className="machines-c-index">
            {content.columns.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <p className="machines-column-title">{column.title}</p>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <IndexLink link={link} />
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <p className="machines-c-copy">{content.copyright}</p>
        </div>
      </div>
      <HelloPanel content={content} />
    </section>
  );
}
