import editorialSilver from "@/assets/editorial-silver.jpg";

import { useSectionContext, type SectionRendererProps } from "./section-context";

export function EditorialStory(props: SectionRendererProps) {
  const {
    section,
    cms,
    lang,
    copy,
    cfg,
    wrapProps,
    customStyle,
    selectRing,
    badge,
    padCls,
    alignCls,
    renderActionBtn,
  } = useSectionContext(props);
  const img = cfg.imageUrl || cms.images.editorialUrl || editorialSilver;
  const title =
    cfg.title?.[lang] ||
    (section.id === "brand_story"
      ? cms.captions.aboutTitle[lang]
      : cms.captions.editorialTitle[lang]);
  const body =
    cfg.body?.[lang] ||
    (section.id === "brand_story"
      ? cms.captions.aboutBody[lang]
      : cms.captions.editorialBody[lang]);
  return (
    <section
      {...wrapProps}
      data-reveal
      style={customStyle}
      className={`retail-story section-obsidian ${padCls} ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      <div className="store-container grid items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div className="overflow-hidden border border-ivory/10">
          <img src={img} alt={title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
        </div>
        <div className={`cinema-story-copy ${alignCls}`}>
          <p className="text-xs tracking-[0.26em] uppercase text-gold">
            {cfg.subtitle?.[lang] || copy.sections.editorialEyebrow}
          </p>
          <h2 className="mt-4 font-editorial text-4xl font-normal leading-tight text-ivory sm:text-5xl">
            {title}
          </h2>
          <p className="mt-6 text-base leading-relaxed text-silver/85">{body}</p>
          <div className="mt-8">
            {renderActionBtn(
              cfg.ctaHref || "/catalog",
              cfg.ctaLabel?.[lang] || copy.hero.cta,
              false,
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
