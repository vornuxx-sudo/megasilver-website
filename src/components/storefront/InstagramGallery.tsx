import { Instagram } from "lucide-react";

import { getLocalizedProductName } from "@/lib/cms-defaults";

import { useSectionContext, type SectionRendererProps } from "./section-context";

export function InstagramGallery(props: SectionRendererProps) {
  const {
    section,
    cms,
    settings,
    products,
    lang,
    copy,
    cfg,
    wrapProps,
    customStyle,
    selectRing,
    badge,
    padCls,
  } = useSectionContext(props);
  const gallery = products.slice(0, cfg.productLimit ?? 6);
  return (
    <section
      {...wrapProps}
      data-reveal
      style={customStyle}
      className={`section-ivory ${padCls} border-t border-border ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      <div className="store-container px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-editorial text-3xl font-normal text-foreground sm:text-4xl">
              {cfg.title?.[lang] || copy.sections.instagramTitle}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {cfg.subtitle?.[lang] || copy.sections.instagramSubtitle}
            </p>
          </div>
          <a
            href={cms.contacts.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 border border-foreground px-5 py-2.5 text-xs font-medium tracking-[0.16em] uppercase text-foreground transition-colors hover:bg-obsidian hover:text-ivory"
          >
            <Instagram className="h-4 w-4" />
            {settings.instagram_handle}
          </a>
        </div>
        <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">
          {gallery.map((p) => (
            <a
              key={p.id}
              href={cms.contacts.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="group relative aspect-square overflow-hidden bg-secondary"
            >
              <img
                src={p.images[0]?.url ?? "/images/catalog/prod-ring-silver.jpg"}
                alt={getLocalizedProductName(p, lang)}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
