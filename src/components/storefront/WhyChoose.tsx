import { SpotlightCard } from "@/components/motion/SpotlightCard";

import { useSectionContext, type SectionRendererProps } from "./section-context";

export function WhyChoose(props: SectionRendererProps) {
  const { section, lang, copy, cfg, wrapProps, customStyle, selectRing, badge, padCls, alignCls } =
    useSectionContext(props);
  return (
    <section
      {...wrapProps}
      data-reveal
      style={customStyle}
      className={`section-obsidian ${padCls} ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      <div className="store-container px-4 sm:px-6">
        <h2 className={`font-editorial text-3xl font-normal text-ivory sm:text-5xl ${alignCls}`}>
          {cfg.title?.[lang] || copy.sections.whyTitle}
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {copy.sections.whyItems.map((item, idx) => (
            <SpotlightCard key={item.title}>
              <p className="font-editorial text-2xl text-gold">0{idx + 1}</p>
              <h3 className="mt-4 font-editorial text-2xl font-normal text-ivory">{item.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-silver/80">{item.desc}</p>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
