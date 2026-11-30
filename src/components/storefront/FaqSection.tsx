import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { useSectionContext, type SectionRendererProps } from "./section-context";

export function FaqSection(props: SectionRendererProps) {
  const { section, cms, lang, copy, cfg, wrapProps, customStyle, selectRing, badge, padCls } =
    useSectionContext(props);
  return (
    <section
      {...wrapProps}
      data-reveal
      style={customStyle}
      className={`section-obsidian ${padCls} ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <p className="text-xs tracking-[0.24em] uppercase text-gold">FAQ · SEREBRO 925</p>
        <h2 className="mt-3 font-editorial text-3xl font-normal text-ivory sm:text-5xl">
          {cfg.title?.[lang] || copy.sections.faqTitle}
        </h2>
        <p className="mt-2 text-sm text-silver/80">
          {cfg.subtitle?.[lang] || copy.sections.faqSubtitle}
        </p>
        <Accordion
          type="single"
          collapsible
          className="mt-8 divide-y divide-ivory/15 border-y border-ivory/15"
        >
          {cms.faqs.map((item) => (
            <AccordionItem key={item.id} value={item.id} className="border-none">
              <AccordionTrigger className="py-5 text-left font-editorial text-xl font-normal text-ivory hover:text-gold hover:no-underline sm:text-2xl">
                {item.q[lang]}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-sm leading-relaxed text-silver/85">
                {item.a[lang]}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
