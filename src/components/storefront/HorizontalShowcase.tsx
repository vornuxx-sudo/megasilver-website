import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { getLocalizedCategoryName } from "@/lib/cms-defaults";

import editorialSilver from "@/assets/editorial-silver.jpg";

import { useSectionContext, type SectionRendererProps } from "./section-context";

export function HorizontalShowcase(props: SectionRendererProps) {
  const {
    section,
    cms,
    categories,
    products,
    lang,
    copy,
    cfg,
    wrapProps,
    customStyle,
    selectRing,
    badge,
  } = useSectionContext(props);
  return (
    <section
      {...wrapProps}
      data-reveal
      style={customStyle}
      className={`cinema-collections section-obsidian ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      <div className="cinema-collections-stage">
        <div className="cinema-collection-heading">
          <span className="cinema-section-index">02 — 925</span>
          <h2>
            {cfg.title?.[lang] ||
              cms.captions.collectionsTitle[lang] ||
              copy.sections.featuredCollections}
          </h2>
          <Link to="/catalog" className="cinema-collection-all">
            {copy.sections.viewAll}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="cinema-collection-window">
          <div className="cinema-collection-track">
            {categories.map((cat, index) => (
              <Link
                key={cat.id}
                to="/catalog"
                search={{ category: cat.slug }}
                className="cinema-category group"
              >
                <div className="cinema-category-image">
                  <img
                    src={
                      products.find((p) => p.category_id === cat.id)?.images[0]?.url ||
                      editorialSilver
                    }
                    alt={getLocalizedCategoryName(cat, lang)}
                    loading="lazy"
                  />
                </div>
                <div className="cinema-category-label">
                  <span>0{index + 1}</span>
                  <h3>{getLocalizedCategoryName(cat, lang)}</h3>
                  <ArrowRight />
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div className="cinema-collection-line">
          <div className="cinema-collection-progress" />
        </div>
      </div>
    </section>
  );
}
