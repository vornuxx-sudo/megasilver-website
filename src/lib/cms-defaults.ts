import type {
  BuilderCodeOverrides,
  Category,
  HomeSectionConfig,
  HomeSectionId,
  Language,
  PaymentDetails,
  Product,
  SavedThemePreset,
  SiteContent,
  SiteTheme,
  StaffPermissions,
} from "./types";

import {
  ALL_SECTION_TYPES,
  DEFAULT_THEME,
  DEFAULT_SECTIONS,
  DEFAULT_CODE_OVERRIDES,
  DEFAULT_PAYMENT_DETAILS,
  DEFAULT_SITE_CONTENT,
} from "@/config/siteConfig";
export {
  ALL_SECTION_TYPES,
  DEFAULT_THEME,
  BUILTIN_THEME_PRESETS,
  DEFAULT_SECTIONS,
  DEFAULT_CODE_OVERRIDES,
  DEFAULT_PAYMENT_DETAILS,
  DEFAULT_SITE_CONTENT,
  FULL_OWNER_PERMISSIONS,
  DEFAULT_ADMIN_PERMISSIONS,
  DEFAULT_DEVELOPER_PERMISSIONS,
} from "@/config/siteConfig";
const VALID_SECTION_IDS = new Set<string>(ALL_SECTION_TYPES.map((s) => s.id));

export function normalizeSections(raw: unknown): HomeSectionConfig[] {
  if (!Array.isArray(raw)) return DEFAULT_SECTIONS;
  return raw
    .filter((s): s is HomeSectionConfig =>
      Boolean(
        s && typeof s === "object" && VALID_SECTION_IDS.has(String((s as { id?: unknown }).id)),
      ),
    )
    .map((s, idx) => ({
      ...s,
      instanceId: s.instanceId || `sec-${s.id}-${idx + 1}`,
      visible: s.visible !== false,
    }));
}

export function mergeSiteContent(raw: unknown): SiteContent {
  const partial = (raw && typeof raw === "object" ? raw : {}) as Partial<SiteContent>;
  const mergedSections = Array.isArray(partial.sections)
    ? normalizeSections(partial.sections)
    : DEFAULT_SECTIONS;
  const codeOverrides: BuilderCodeOverrides = {
    ...DEFAULT_CODE_OVERRIDES,
    ...(partial.codeOverrides ?? {}),
    headerConfig: {
      ...DEFAULT_CODE_OVERRIDES.headerConfig,
      ...(partial.codeOverrides?.headerConfig ?? {}),
    },
    footerConfig: {
      ...DEFAULT_CODE_OVERRIDES.footerConfig,
      ...(partial.codeOverrides?.footerConfig ?? {}),
    },
  };

  return {
    theme: { ...DEFAULT_THEME, ...(partial.theme ?? {}) },
    images: { ...DEFAULT_SITE_CONTENT.images, ...(partial.images ?? {}) },
    captions: {
      announcement: {
        ...DEFAULT_SITE_CONTENT.captions.announcement,
        ...(partial.captions?.announcement ?? {}),
      },
      heroEyebrow: {
        ...DEFAULT_SITE_CONTENT.captions.heroEyebrow,
        ...(partial.captions?.heroEyebrow ?? {}),
      },
      heroHeadline: {
        ...DEFAULT_SITE_CONTENT.captions.heroHeadline,
        ...(partial.captions?.heroHeadline ?? {}),
      },
      heroSubheadline: {
        ...DEFAULT_SITE_CONTENT.captions.heroSubheadline,
        ...(partial.captions?.heroSubheadline ?? {}),
      },
      heroCta: {
        ...DEFAULT_SITE_CONTENT.captions.heroCta,
        ...(partial.captions?.heroCta ?? {}),
      },
      heroCtaHref: partial.captions?.heroCtaHref || DEFAULT_SITE_CONTENT.captions.heroCtaHref,
      editorialTitle: {
        ...DEFAULT_SITE_CONTENT.captions.editorialTitle,
        ...(partial.captions?.editorialTitle ?? {}),
      },
      editorialBody: {
        ...DEFAULT_SITE_CONTENT.captions.editorialBody,
        ...(partial.captions?.editorialBody ?? {}),
      },
      navHome: { ...DEFAULT_SITE_CONTENT.captions.navHome, ...(partial.captions?.navHome ?? {}) },
      navCatalog: {
        ...DEFAULT_SITE_CONTENT.captions.navCatalog,
        ...(partial.captions?.navCatalog ?? {}),
      },
      navWishlist: {
        ...DEFAULT_SITE_CONTENT.captions.navWishlist,
        ...(partial.captions?.navWishlist ?? {}),
      },
      collectionsTitle: {
        ...DEFAULT_SITE_CONTENT.captions.collectionsTitle,
        ...(partial.captions?.collectionsTitle ?? {}),
      },
      newArrivalsTitle: {
        ...DEFAULT_SITE_CONTENT.captions.newArrivalsTitle,
        ...(partial.captions?.newArrivalsTitle ?? {}),
      },
      bestSellersTitle: {
        ...DEFAULT_SITE_CONTENT.captions.bestSellersTitle,
        ...(partial.captions?.bestSellersTitle ?? {}),
      },
      aboutTitle: {
        ...DEFAULT_SITE_CONTENT.captions.aboutTitle,
        ...(partial.captions?.aboutTitle ?? {}),
      },
      aboutBody: {
        ...DEFAULT_SITE_CONTENT.captions.aboutBody,
        ...(partial.captions?.aboutBody ?? {}),
      },
      careTitle: {
        ...DEFAULT_SITE_CONTENT.captions.careTitle,
        ...(partial.captions?.careTitle ?? {}),
      },
      careBody: {
        ...DEFAULT_SITE_CONTENT.captions.careBody,
        ...(partial.captions?.careBody ?? {}),
      },
      deliveryInfo: {
        ...DEFAULT_SITE_CONTENT.captions.deliveryInfo,
        ...(partial.captions?.deliveryInfo ?? {}),
      },
      returnPolicy: {
        ...DEFAULT_SITE_CONTENT.captions.returnPolicy,
        ...(partial.captions?.returnPolicy ?? {}),
      },
      footerTagline: {
        ...DEFAULT_SITE_CONTENT.captions.footerTagline,
        ...(partial.captions?.footerTagline ?? {}),
      },
      footerHeadline: {
        ...DEFAULT_SITE_CONTENT.captions.footerHeadline,
        ...(partial.captions?.footerHeadline ?? {}),
      },
      footerAccent: {
        ...DEFAULT_SITE_CONTENT.captions.footerAccent,
        ...(partial.captions?.footerAccent ?? {}),
      },
      footerCta: {
        ...DEFAULT_SITE_CONTENT.captions.footerCta,
        ...(partial.captions?.footerCta ?? {}),
      },
    },
    sections: mergedSections,
    codeOverrides,
    contacts: {
      ...DEFAULT_SITE_CONTENT.contacts,
      ...(partial.contacts ?? {}),
      addressLabel: {
        ...DEFAULT_SITE_CONTENT.contacts.addressLabel,
        ...(partial.contacts?.addressLabel ?? {}),
      },
    },
    faqs:
      Array.isArray(partial.faqs) && partial.faqs.length > 0
        ? partial.faqs
        : DEFAULT_SITE_CONTENT.faqs,
  };
}

export function mergePaymentDetails(raw: unknown): PaymentDetails {
  const partial = (raw && typeof raw === "object" ? raw : {}) as Partial<PaymentDetails>;
  return { ...DEFAULT_PAYMENT_DETAILS, ...partial };
}

export function getLocalizedProductName(
  p: Pick<Product, "name_uz" | "name_ru"> & { name_en?: string | null },
  lang: Language,
): string {
  if (lang === "ru") return p.name_ru;
  if (lang === "en") return p.name_en || p.name_uz;
  return p.name_uz;
}

export function getLocalizedProductDesc(
  p: Pick<Product, "description_uz" | "description_ru" | "description_en">,
  lang: Language,
): string {
  if (lang === "ru") return p.description_ru;
  if (lang === "en") return p.description_en || p.description_uz;
  return p.description_uz;
}

export function getLocalizedCategoryName(
  c: Pick<Category, "name_uz" | "name_ru" | "name_en">,
  lang: Language,
): string {
  if (lang === "ru") return c.name_ru;
  if (lang === "en") return c.name_en || c.name_uz;
  return c.name_uz;
}
