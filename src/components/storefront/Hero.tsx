import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

import heroJewelry from "@/assets/hero-jewelry.jpg";

import { useSectionContext, type SectionRendererProps } from "./section-context";

export function Hero(props: SectionRendererProps) {
  const { section, cms, lang, copy, cfg, wrapProps, customStyle, selectRing, badge } =
    useSectionContext(props);
  const desktopImg = cfg.imageUrl || cms.images.heroUrl || heroJewelry;
  const mobileImg = cfg.mobileImageUrl || desktopImg;
  const headline =
    cfg.title?.[lang] ||
    (cms.captions.heroHeadline[lang] === "Timeless Beauty. Crafted to Last."
      ? "Mega Silver | SEREBRO 925"
      : cms.captions.heroHeadline[lang]);
  return (
    <section
      {...wrapProps}
      style={customStyle}
      className={`cinema-hero ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      <div className="cinema-hero-stage">
        <picture>
          <source media="(max-width: 639px)" srcSet={mobileImg} />
          <img
            src={desktopImg}
            alt="Mega Silver 925 jewelry campaign"
            fetchPriority="high"
            className="cinema-hero-image"
          />
        </picture>
        <div className="cinema-hero-top cinema-enter">
          <span>{cfg.subtitle?.[lang] || cms.captions.heroEyebrow[lang]}</span>
          <span>01 / 925</span>
        </div>
        <div className="cinema-hero-copy">
          <h1 className="cinema-hero-title cinema-enter">
            {headline === "Mega Silver | SEREBRO 925" ? (
              <>
                Mega Silver<span>SEREBRO 925</span>
              </>
            ) : (
              headline
            )}
          </h1>
          <div className="cinema-hero-bottom cinema-enter">
            <p>{cfg.body?.[lang] || cms.captions.heroSubheadline[lang]}</p>
            <Button asChild variant="ghost" className="cinema-shop-link">
              <Link to="/catalog">
                {cfg.ctaLabel?.[lang] || cms.captions.heroCta[lang]}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
        <div className="cinema-hero-foot">
          <span>MEGA SILVER — SEREBRO 925</span>
          <ArrowRight className="h-4 w-4 rotate-90" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
