import { ArrowRight, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";

import { buildTelegramOrderLink } from "@/lib/format";

import { useSectionContext, type SectionRendererProps } from "./section-context";

export function AuthenticityCare(props: SectionRendererProps) {
  const {
    section,
    cms,
    settings,
    lang,
    copy,
    cfg,
    wrapProps,
    customStyle,
    selectRing,
    badge,
    padCls,
    exchangePolicy,
  } = useSectionContext(props);
  return (
    <section
      {...wrapProps}
      data-reveal
      style={customStyle}
      className={`section-ivory ${padCls} ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      <div className="store-container grid gap-10 px-4 sm:px-6 lg:grid-cols-3">
        <div className="border-t border-obsidian/20 pt-6">
          <ShieldCheck className="h-5 w-5 text-gold stroke-[1.5]" />
          <h2 className="mt-4 font-editorial text-3xl font-normal text-foreground">
            {cms.captions.aboutTitle[lang] || copy.sections.authenticityTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {cms.captions.aboutBody[lang] || copy.sections.authenticityBody}
          </p>
        </div>
        <div className="border-t border-obsidian/20 pt-6">
          <Sparkles className="h-5 w-5 text-gold stroke-[1.5]" />
          <h2 className="mt-4 font-editorial text-3xl font-normal text-foreground">
            {cms.captions.careTitle[lang] || copy.sections.careTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {cms.captions.careBody[lang]}
          </p>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
            {copy.sections.careSteps.map((step) => (
              <li key={step} className="flex gap-2">
                <span className="text-gold">—</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-obsidian/20 pt-6">
          <RefreshCw className="h-5 w-5 text-gold stroke-[1.5]" />
          <h2 className="mt-4 font-editorial text-3xl font-normal text-foreground">
            {copy.sections.exchangeTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{exchangePolicy}</p>
          {cms.captions.deliveryInfo[lang] && (
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {cms.captions.deliveryInfo[lang]}
            </p>
          )}
          <a
            href={buildTelegramOrderLink(
              settings.telegram_contact,
              lang === "ru"
                ? "Здравствуйте! Хочу узнать условия обмена старого серебра 925."
                : "Assalomu alaykum! Eski 925 kumushni almashtirish shartlari haida ma'lumot olmoqchi edim.",
            )}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-foreground underline underline-offset-4 hover:text-gold"
          >
            {copy.sections.exchangeCta}
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
