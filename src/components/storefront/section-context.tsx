import { useRef, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { t } from "@/locales/translations";
import type {
  Category,
  HomeSectionConfig,
  Language,
  Product,
  SiteContent,
  StoreSettings,
} from "@/lib/types";

export interface SectionRendererProps {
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

export function useSectionContext({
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
  const railRef = useRef<HTMLDivElement>(null);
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
        isSelected
          ? "ring-2 ring-gold ring-inset"
          : "hover:ring-1 hover:ring-gold/60 hover:ring-inset"
      }`
    : "";

  const badge =
    previewMode && isSelected ? (
      <span className="pointer-events-none absolute left-3 top-3 z-30 bg-gold px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase text-[#232b3b] shadow">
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
    else if (cfg.sortBy === "price_desc")
      list = [...list].sort((a, b) => b.price_uzs - a.price_uzs);
    else if (cfg.sortBy === "popular")
      list = [...list].sort((a, b) => b.popularity_score - a.popularity_score);
    return list.slice(0, cfg.productLimit ?? 4);
  };

  const renderActionBtn = (href: string, label: string, primary = true) => {
    const cls = primary
      ? "inline-flex items-center gap-3 bg-gold px-7 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase text-foreground transition-opacity hover:opacity-90"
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

  return {
    section,
    cms,
    settings,
    categories,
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
    exchangePolicy,
    renderActionBtn,
  };
}
