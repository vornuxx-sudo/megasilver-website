import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Car,
  ExternalLink,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Youtube,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ProductCard } from "@/components/ProductCard";
import { SplitText } from "@/components/motion/SplitText";
import { ShinyText } from "@/components/motion/ShinyText";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { buildTelegramOrderLink } from "@/lib/format";
import { getLocalizedCategoryName, getLocalizedProductName } from "@/lib/cms-defaults";
import { t } from "@/locales/translations";
import type { Category, HomeSectionConfig, Language, Product, SiteContent, StoreSettings } from "@/lib/types";
import heroImage from "@/assets/hero-jewelry.jpg";
import editorialSilver from "@/assets/editorial-silver.jpg";

interface SectionRendererProps {
  section: HomeSectionConfig;
  cms: SiteContent;
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  lang: Language;
  previewMode?: boolean;
  isSelected?: boolean;
  onSelect?: (instanceId: string) => void;
}

const PADDING_CLASS: Record<"compact" | "standard" | "generous", string> = {
  compact: "py-10 sm:py-12",
  standard: "store-section",
  generous: "py-20 sm:py-28",
};

const ALIGN_CLASS: Record<"left" | "center" | "right", string> = {
  left: "text-left",
  center: "text-center mx-auto",
  right: "text-right ml-auto",
};

const HEIGHT_CLASS: Record<"compact" | "standard" | "tall", string> = {
  compact: "min-h-[58vh]",
  standard: "min-h-[82vh]",
  tall: "min-h-[94vh]",
};

function pickGridCols(cols?: 2 | 3 | 4): string {
  if (cols === 2) return "grid-cols-2";
  if (cols === 3) return "grid-cols-2 lg:grid-cols-3";
  return "grid-cols-2 sm:gap-6 lg:grid-cols-4";
}

export function SectionRenderer({
  section,
  cms,
  settings,
  categories,
  products,
  lang,
  previewMode,
  isSelected,
  onSelect,
}: SectionRendererProps) {
  const copy = t(lang);
  const cfg = section.settings ?? {};
  const instanceId = section.instanceId || section.id;
  const padCls = cfg.paddingY ? PADDING_CLASS[cfg.paddingY] : "store-section";
  const alignCls = cfg.alignment ? ALIGN_CLASS[cfg.alignment] : "";
  const customStyle: CSSProperties = {};
  if (cfg.backgroundColor) customStyle.backgroundColor = cfg.backgroundColor;
  if (cfg.textColor) customStyle.color = cfg.textColor;

  const wrapProps = previewMode
    ? {
        onClick: (e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          onSelect?.(instanceId);
        },
        "data-builder-section": instanceId,
      }
    : {};

  const selectRing = previewMode
    ? `cursor-pointer relative transition-shadow ${
        isSelected ? "ring-2 ring-gold ring-inset" : "hover:ring-1 hover:ring-gold/60 hover:ring-inset"
      }`
    : "";

  const badge = previewMode && isSelected ? (
    <span className="pointer-events-none absolute left-3 top-3 z-30 bg-gold px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase text-obsidian shadow">
      {section.label || section.id.replace("_", " ")}
    </span>
  ) : null;

  const exchangePolicy =
    cms.captions.returnPolicy[lang] ||
    (lang === "ru" ? settings.exchange_policy_ru : settings.exchange_policy_uz);

  const filterProducts = (mode: "new" | "best" | "custom"): Product[] => {
    let list = products.filter((p) => p.is_available);
    if (mode === "new") list = list.filter((p) => p.is_new_arrival);
    else if (mode === "best") list = list.filter((p) => p.is_bestseller);
    else if (cfg.categorySlug) {
      const cat = categories.find((c) => c.slug === cfg.categorySlug);
      if (cat) list = list.filter((p) => p.category_id === cat.id);
    }
    if (cfg.sortBy === "price_asc") list = [...list].sort((a, b) => a.price_uzs - b.price_uzs);
    else if (cfg.sortBy === "price_desc") list = [...list].sort((a, b) => b.price_uzs - a.price_uzs);
    else if (cfg.sortBy === "popular") list = [...list].sort((a, b) => b.popularity_score - a.popularity_score);
    return list.slice(0, cfg.productLimit ?? 4);
  };

  const renderActionBtn = (href: string, label: string, primary = true) => {
    const cls = primary
      ? "inline-flex items-center gap-3 bg-gold px-7 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase text-obsidian transition-opacity hover:opacity-90"
      : "inline-flex items-center gap-2 border border-ivory/35 px-7 py-3.5 text-xs font-medium tracking-[0.2em] uppercase text-ivory transition-colors hover:border-gold hover:text-gold";
    if (href.startsWith("http") || href.startsWith("/p/")) {
      return (
        <a
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noreferrer" : undefined}
          className={cls}
          style={{ borderRadius: "var(--radius)" }}
        >
          {label}
          {primary && <ArrowRight className="h-4 w-4" />}
        </a>
      );
    }
    return (
      <Link
        to={href === "/wishlist" ? "/wishlist" : "/catalog"}
        className={cls}
        style={{ borderRadius: "var(--radius)" }}
      >
        {label}
        {primary && <ArrowRight className="h-4 w-4" />}
      </Link>
    );
  };

  switch (section.id) {
    case "hero": {
      const desktopImg = cfg.imageUrl || cms.images.heroUrl || heroImage;
      const mobileImg = cfg.mobileImageUrl || desktopImg;
      const headline = cfg.title?.[lang] || cms.captions.heroHeadline[lang];
      const sub = cfg.subtitle?.[lang] || cms.captions.heroSubheadline[lang];
      const ctaLabel = cfg.ctaLabel?.[lang] || cms.captions.heroCta[lang];
      const ctaHref = cfg.ctaHref || cms.captions.heroCtaHref || "/catalog";
      const overlay = cfg.overlayOpacity ?? 0.55;
      const heightCls = HEIGHT_CLASS[cfg.height ?? "standard"];
      return (
        <section
          {...wrapProps}
          style={customStyle}
          className={`section-obsidian relative flex ${heightCls} items-end overflow-hidden sm:items-center ${cfg.customClass ?? ""} ${selectRing}`}
        >
          {badge}
          <img
            src={desktopImg}
            alt={headline}
            className="hidden sm:block absolute inset-0 h-full w-full object-cover object-center opacity-75"
          />
          <img
            src={mobileImg}
            alt={headline}
            className="block sm:hidden absolute inset-0 h-full w-full object-cover object-center opacity-75"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to top, rgba(10,10,12,${Math.min(0.95, overlay + 0.3)}), rgba(10,10,12,${overlay}), rgba(10,10,12,${Math.max(0.15, overlay - 0.25)}))`,
            }}
          />
          <div className="store-container relative z-10 w-full px-4 py-16 sm:px-6 lg:py-24">
            <div className={`max-w-2xl ${alignCls}`}>
              <p className="text-xs font-medium tracking-[0.28em] uppercase">
                <ShinyText>{cms.captions.heroEyebrow[lang]}</ShinyText>
              </p>
              <h1 className="mt-5 font-editorial text-5xl font-normal leading-[1.04] tracking-tight text-ivory sm:text-6xl lg:text-7xl">
                <SplitText text={headline} />
              </h1>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-silver/90 sm:text-lg">{sub}</p>
              <div
                className={`mt-9 flex flex-wrap items-center gap-4 ${
                  cfg.alignment === "center" ? "justify-center" : cfg.alignment === "right" ? "justify-end" : ""
                }`}
              >
                {renderActionBtn(ctaHref, ctaLabel, true)}
                <Link
                  to="/catalog"
                  search={{ sort: "newest" }}
                  className="inline-flex items-center gap-2 border border-ivory/35 px-7 py-3.5 text-xs font-medium tracking-[0.2em] uppercase text-ivory transition-colors hover:border-gold hover:text-gold"
                  style={{ borderRadius: "var(--radius)" }}
                >
                  {copy.hero.secondaryCta}
                </Link>
              </div>
            </div>
          </div>
        </section>
      );
    }

    case "collections":
      return (
        <section
          {...wrapProps}
          data-reveal
          style={customStyle}
          className={`section-ivory ${padCls} ${cfg.customClass ?? ""} ${selectRing}`}
        >
          {badge}
          <div className="store-container px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-editorial text-3xl font-normal tracking-wide text-foreground sm:text-5xl">
                {cfg.title?.[lang] || cms.captions.collectionsTitle[lang] || copy.sections.featuredCollections}
              </h2>
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-foreground transition-colors hover:text-gold"
              >
                {copy.sections.viewAll}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to="/catalog"
                  search={{ category: cat.slug }}
                  className="store-card group flex flex-col justify-between border border-border bg-card p-5 transition-all duration-300 hover:border-gold hover:bg-obsidian hover:text-ivory"
                >
                  <span className="text-[10px] tracking-[0.22em] uppercase text-gold">925</span>
                  <span className="mt-8 font-editorial text-xl leading-tight">
                    {getLocalizedCategoryName(cat, lang)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      );

    case "new_arrivals":
    case "best_sellers":
    case "product_grid": {
      const mode = section.id === "new_arrivals" ? "new" : section.id === "best_sellers" ? "best" : "custom";
      const items = filterProducts(mode);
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
          className={`section-ivory ${padCls} border-t border-border ${cfg.customClass ?? ""} ${selectRing}`}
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
            <div className={`mt-10 grid gap-4 ${pickGridCols(cfg.gridColumns)}`}>
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "editorial":
    case "brand_story": {
      const img = cfg.imageUrl || cms.images.editorialUrl || editorialSilver;
      const title =
        cfg.title?.[lang] ||
        (section.id === "brand_story" ? cms.captions.aboutTitle[lang] : cms.captions.editorialTitle[lang]);
      const body =
        cfg.body?.[lang] ||
        (section.id === "brand_story" ? cms.captions.aboutBody[lang] : cms.captions.editorialBody[lang]);
      return (
        <section
          {...wrapProps}
          data-reveal
          style={customStyle}
          className={`section-obsidian ${padCls} ${cfg.customClass ?? ""} ${selectRing}`}
        >
          {badge}
          <div className="store-container grid items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
            <div className="overflow-hidden border border-ivory/10">
              <img src={img} alt={title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            </div>
            <div className={alignCls}>
              <p className="text-xs tracking-[0.26em] uppercase text-gold">
                {cfg.subtitle?.[lang] || copy.sections.editorialEyebrow}
              </p>
              <h2 className="mt-4 font-editorial text-4xl font-normal leading-tight text-ivory sm:text-5xl">
                {title}
              </h2>
              <p className="mt-6 text-base leading-relaxed text-silver/85">{body}</p>
              <div className="mt-8">
                {renderActionBtn(cfg.ctaHref || "/catalog", cfg.ctaLabel?.[lang] || copy.hero.cta, false)}
              </div>
            </div>
          </div>
        </section>
      );
    }

    case "why_choose":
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

    case "authenticity_care":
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
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{cms.captions.careBody[lang]}</p>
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
                    : "Assalomu alaykum! Eski 925 kumushni almashtirish shartlari haida ma'lumot olmoqchi edim."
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

    case "instagram": {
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

    case "faq":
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
            <p className="mt-2 text-sm text-silver/80">{cfg.subtitle?.[lang] || copy.sections.faqSubtitle}</p>
            <Accordion type="single" collapsible className="mt-8 divide-y divide-ivory/15 border-y border-ivory/15">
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

    case "location_contact":
      return (
        <section
          {...wrapProps}
          data-reveal
          style={customStyle}
          className={`section-ivory ${padCls} ${cfg.customClass ?? ""} ${selectRing}`}
        >
          {badge}
          <div className="store-container grid gap-10 px-4 sm:px-6 lg:grid-cols-2">
            <div className="store-card border border-border bg-card p-8">
              <p className="text-xs tracking-[0.22em] uppercase text-gold">SAMARKAND</p>
              <h2 className="mt-3 font-editorial text-3xl font-normal text-foreground sm:text-4xl">
                {cfg.title?.[lang] || copy.sections.visitTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy.sections.visitSubtitle}</p>
              <p className="mt-5 flex items-center gap-2 text-sm font-medium text-foreground">
                <MapPin className="h-4 w-4 text-gold shrink-0" />
                {cms.contacts.addressLabel[lang]}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={cms.contacts.yandexTaxiUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="store-btn-primary inline-flex items-center gap-2.5 px-6 py-3.5 text-xs font-semibold tracking-[0.16em] uppercase"
                >
                  <Car className="h-4 w-4 text-gold" />
                  {copy.sections.orderYandexTaxi}
                </a>
                <a
                  href={cms.contacts.yandexMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 border border-foreground px-6 py-3.5 text-xs font-medium tracking-[0.16em] uppercase text-foreground transition-colors hover:bg-obsidian hover:text-ivory"
                >
                  <MapPin className="h-4 w-4" />
                  {copy.sections.openYandexMaps}
                </a>
              </div>
            </div>
            <div className="store-card border border-border bg-card p-8">
              <p className="text-xs tracking-[0.22em] uppercase text-gold">{cms.contacts.ownerName}</p>
              <h2 className="mt-3 font-editorial text-3xl font-normal text-foreground sm:text-4xl">
                {copy.sections.contactOwnerTitle}
              </h2>
              <div className="mt-5 flex flex-wrap gap-4 text-sm font-medium text-foreground">
                <a href={`tel:${cms.contacts.phonePrimary.replace(/\s+/g, "")}`} className="inline-flex items-center gap-2 hover:text-gold">
                  <Phone className="h-4 w-4 text-gold" />
                  {cms.contacts.phonePrimary}
                </a>
                <a href={`tel:${cms.contacts.phoneSecondary.replace(/\s+/g, "")}`} className="inline-flex items-center gap-2 hover:text-gold">
                  <Phone className="h-4 w-4 text-gold" />
                  {cms.contacts.phoneSecondary}
                </a>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <a href={cms.contacts.telegramOwnerUrl} target="_blank" rel="noreferrer" className="store-btn-primary inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold tracking-[0.14em] uppercase">
                  <Send className="h-4 w-4 text-gold" />
                  {copy.sections.chatTelegramOwner}
                </a>
                <a href={cms.contacts.whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 border border-foreground px-4 py-3 text-xs font-medium tracking-[0.14em] uppercase text-foreground hover:bg-obsidian hover:text-ivory">
                  <MessageCircle className="h-4 w-4" />
                  {copy.sections.chatWhatsapp}
                </a>
                <a href={cms.contacts.telegramChannelUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 border border-border bg-ivory px-4 py-2.5 text-xs font-medium text-foreground hover:border-gold">
                  <Send className="h-3.5 w-3.5 text-gold" />
                  {copy.sections.openTelegramChannel}
                </a>
                <a href={cms.contacts.youtubeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 border border-border bg-ivory px-4 py-2.5 text-xs font-medium text-foreground hover:border-gold">
                  <Youtube className="h-3.5 w-3.5 text-gold" />
                  {copy.sections.openYoutube}
                </a>
                <a href={cms.contacts.instagramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 border border-border bg-ivory px-4 py-2.5 text-xs font-medium text-foreground hover:border-gold">
                  <Instagram className="h-3.5 w-3.5 text-gold" />
                  Instagram
                </a>
                <a href={cms.contacts.facebookUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 border border-border bg-ivory px-4 py-2.5 text-xs font-medium text-foreground hover:border-gold">
                  <ExternalLink className="h-3.5 w-3.5 text-gold" />
                  {copy.sections.openFacebook}
                </a>
              </div>
            </div>
          </div>
        </section>
      );

    case "testimonials":
    case "newsletter":
    case "custom_banner": {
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
      const ctaHref = cfg.ctaHref || (section.id === "newsletter" ? cms.contacts.telegramChannelUrl : "/catalog");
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
              <img src={bgImg} alt={heading} className="absolute inset-0 h-full w-full object-cover opacity-35" />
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
  }
}