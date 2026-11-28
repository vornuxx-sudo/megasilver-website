import { Mail } from "lucide-react";

import { useSectionContext, type SectionRendererProps } from "./section-context";

export function BoutiqueBanner(props: SectionRendererProps) {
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
  const isBanner = section.id === "custom_banner";
  const bgImg = cfg.imageUrl;
  const heading =
    cfg.title?.[lang] ||
    (section.id === "newsletter"
      ? lang === "ru"
        ? "Новые поступления в Telegram"
        : lang === "en"
          ? "Join Our Boutique Channel"
          : "Yangi kolleksiyalar Telegramda"
      : section.id === "testimonials"
        ? lang === "ru"
          ? "Гарантии бутика Mega Silver"
          : lang === "en"
            ? "Boutique Standards"
            : "Mega Silver sifati"
        : lang === "ru"
          ? "Специальное предложение"
          : lang === "en"
            ? "Boutique Spotlight"
            : "Maxsus taklif");
  const body =
    cfg.body?.[lang] ||
    cfg.subtitle?.[lang] ||
    (section.id === "newsletter"
      ? lang === "ru"
        ? "Подпишитесь на наш официальный канал, чтобы первыми видеть новые поступления 925 серебра."
        : lang === "en"
          ? "Follow our official Telegram channel for new 925 sterling silver releases and boutique updates."
          : "925 probali yangi kumush taqinchoqlar va aksiyalardan birinchi bo'lib xabardor bo'ling."
      : cms.captions.aboutBody[lang]);
  const ctaLabel =
    cfg.ctaLabel?.[lang] ||
    (section.id === "newsletter" ? copy.sections.openTelegramChannel : copy.hero.cta);
  const ctaHref =
    cfg.ctaHref || (section.id === "newsletter" ? cms.contacts.telegramChannelUrl : "/catalog");
  return (
    <section
      {...wrapProps}
      data-reveal
      style={customStyle}
      className={`${isBanner || section.id === "newsletter" ? "section-obsidian" : "section-ivory"} relative overflow-hidden ${padCls} ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      {bgImg && (
        <>
          <img
            src={bgImg}
            alt={heading}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-obsidian/60" />
        </>
      )}
      <div className="store-container relative z-10 px-4 sm:px-6">
        <div className={`max-w-3xl ${alignCls || "mx-auto text-center"}`}>
          {section.id === "newsletter" && <Mail className="mx-auto mb-4 h-6 w-6 text-gold" />}
          <h2 className="font-editorial text-3xl font-normal sm:text-5xl">{heading}</h2>
          <p className="mt-4 text-sm leading-relaxed opacity-85 sm:text-base">{body}</p>
          <div className="mt-7">{renderActionBtn(ctaHref, ctaLabel, true)}</div>
        </div>
      </div>
    </section>
  );
}
