import { SITE_ANIMATION } from "@/config/siteConfig";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { useAutoScrollRail } from "@/components/motion/useAutoScrollRail";

import { useSectionContext, type SectionRendererProps } from "./section-context";

export function ProductShowcase(props: SectionRendererProps) {
  const {
    section,
    cms,
    products,
    lang,
    copy,
    railRef,
    cfg,
    wrapProps,
    customStyle,
    selectRing,
    badge,
    padCls,
    alignCls,
    filterProducts,
  } = useSectionContext(props);
  const mode =
    section.id === "new_arrivals" ? "new" : section.id === "best_sellers" ? "best" : "custom";
  const items = filterProducts(mode);
  // Four or more cards: loop seamlessly by rendering an inert copy after the real set.
  const loop = items.length >= 4;
  useAutoScrollRail(railRef, loop, !props.previewMode);
  const defaultTitle =
    section.id === "new_arrivals"
      ? cms.captions.newArrivalsTitle[lang] || copy.sections.newArrivals
      : section.id === "best_sellers"
        ? cms.captions.bestSellersTitle[lang] || copy.sections.bestSellers
        : lang === "ru"
          ? "Избранные изделия"
          : lang === "en"
            ? "Curated Collection"
            : "Tanlangan taqinchoqlar";
  return (
    <section
      {...wrapProps}
      data-reveal
      style={customStyle}
      className={`retail-product-section section-ivory ${padCls} ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      <div className="store-container px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className={alignCls}>
            <h2 className="font-editorial text-3xl font-normal tracking-wide text-foreground sm:text-5xl">
              {cfg.title?.[lang] || defaultTitle}
            </h2>
            {cfg.subtitle?.[lang] && (
              <p className="mt-2 text-sm text-muted-foreground">{cfg.subtitle[lang]}</p>
            )}
          </div>
          <Link
            to="/catalog"
            search={section.id === "best_sellers" ? { sort: "popular" } : { sort: "newest" }}
            className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-foreground hover:text-gold"
          >
            {copy.sections.viewAll}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-5 flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous products"
            onClick={() =>
              railRef.current?.scrollBy({
                left: -SITE_ANIMATION.scroll.railStep,
                behavior: "smooth",
              })
            }
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next products"
            onClick={() =>
              railRef.current?.scrollBy({
                left: SITE_ANIMATION.scroll.railStep,
                behavior: "smooth",
              })
            }
          >
            <ChevronRight />
          </Button>
        </div>
        <div ref={railRef} className="retail-product-rail">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
          {loop &&
            items.map((product) => (
              <div key={`loop-${product.id}`} className="contents" aria-hidden="true" inert>
                <ProductCard product={product} />
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
