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

export const DEFAULT_THEME: Required<SiteTheme> = {
  obsidian: "#0A0A0C",
  charcoal: "#151518",
  ivory: "#F7F5F0",
  cardBg: "#FCFBF8",
  gold: "#C6A66B",
  textPrimary: "#0A0A0C",
  textSecondary: "#6B6B73",
  borderColor: "#DFDBD2",
  buttonBg: "#0A0A0C",
  buttonText: "#F7F5F0",
  buttonHover: "#C6A66B",
  headingFont: "Cormorant Garamond",
  bodyFont: "Manrope",
  headingScale: "standard",
  bodySize: "15px",
  headingWeight: "400",
  borderRadius: "0px",
  cardShadow: "none",
  sectionSpacing: "standard",
  containerWidth: "1280px",
  letterSpacing: "normal",
  animationsEnabled: true,
};

export const BUILTIN_THEME_PRESETS: SavedThemePreset[] = [
  {
    id: "preset-luxury",
    name: "Original Luxury (Obsidian & Ivory)",
    mode: "luxury",
    theme: DEFAULT_THEME,
  },
  {
    id: "preset-dark",
    name: "Midnight Noir (Dark)",
    mode: "dark",
    theme: {
      ...DEFAULT_THEME,
      obsidian: "#070709",
      charcoal: "#141418",
      ivory: "#101014",
      cardBg: "#18181E",
      gold: "#D4B375",
      textPrimary: "#F5F2EA",
      textSecondary: "#A2A2AD",
      borderColor: "#2A2A34",
      buttonBg: "#D4B375",
      buttonText: "#0A0A0C",
      buttonHover: "#E5C992",
    },
  },
  {
    id: "preset-light",
    name: "Alabaster Gallery (Light)",
    mode: "light",
    theme: {
      ...DEFAULT_THEME,
      obsidian: "#1E1E24",
      charcoal: "#2C2C34",
      ivory: "#FFFFFF",
      cardBg: "#F8F7F4",
      gold: "#A88446",
      textPrimary: "#1A1A1E",
      textSecondary: "#5E5E68",
      borderColor: "#E6E4DE",
      buttonBg: "#1E1E24",
      buttonText: "#FFFFFF",
      buttonHover: "#A88446",
      borderRadius: "4px",
      cardShadow: "subtle",
    },
  },
];

export const ALL_SECTION_TYPES: ReadonlyArray<{
  id: HomeSectionId;
  label: string;
  description: string;
}> = [
  { id: "hero", label: "Hero Banner", description: "Full-bleed luxury photography with headline & CTA" },
  { id: "collections", label: "Category Collections", description: "Browse jewelry categories grid" },
  { id: "new_arrivals", label: "New Arrivals", description: "Latest silver pieces showcase" },
  { id: "best_sellers", label: "Best Sellers", description: "Most popular pieces grid" },
  { id: "product_grid", label: "Custom Product Grid", description: "Configurable category, sort, columns & count" },
  { id: "editorial", label: "Editorial Story", description: "Split image & editorial brand narrative" },
  { id: "brand_story", label: "Brand Story & Craft", description: "Rich editorial narrative block" },
  { id: "why_choose", label: "Why Choose Mega Silver", description: "Three-column boutique value pillars" },
  { id: "authenticity_care", label: "925 Authenticity & Exchange", description: "Silver purity, care & old silver trade-in" },
  { id: "testimonials", label: "Client Notes & Highlights", description: "Curated boutique assurances & highlights" },
  { id: "instagram", label: "Instagram Gallery", description: "Visual boutique lookbook strip" },
  { id: "newsletter", label: "Boutique Updates & VIP", description: "Telegram/contact subscription banner" },
  { id: "faq", label: "Frequently Asked Questions", description: "Expandable trilingual FAQ accordion" },
  { id: "location_contact", label: "Samarkand Boutique & Contacts", description: "Yandex Maps, Taxi & direct messaging" },
  { id: "custom_banner", label: "Promotional Banner", description: "Custom headline, image, text & CTA button" },
];

const VALID_SECTION_IDS = new Set<string>(ALL_SECTION_TYPES.map((s) => s.id));

export const DEFAULT_SECTIONS: HomeSectionConfig[] = [
  { instanceId: "sec-hero-1", id: "hero", visible: true },
  { instanceId: "sec-collections-1", id: "collections", visible: true },
  { instanceId: "sec-new-arrivals-1", id: "new_arrivals", visible: true },
  { instanceId: "sec-editorial-1", id: "editorial", visible: true },
  { instanceId: "sec-best-sellers-1", id: "best_sellers", visible: true },
  { instanceId: "sec-why-choose-1", id: "why_choose", visible: true },
  { instanceId: "sec-authenticity-care-1", id: "authenticity_care", visible: true },
  { instanceId: "sec-instagram-1", id: "instagram", visible: true },
  { instanceId: "sec-faq-1", id: "faq", visible: true },
  { instanceId: "sec-location-contact-1", id: "location_contact", visible: true },
];

export const DEFAULT_CODE_OVERRIDES: BuilderCodeOverrides = {
  globalCss: "/* Mega Silver Global Custom CSS */\n",
  responsiveCss: "/* Mobile & Tablet Responsive Overrides */\n",
  animationsCss: "/* Custom Keyframes & Transitions */\n",
  headerConfig: {
    logoUrl: "",
    logoHeightPx: 32,
    sticky: true,
    bgColor: "",
    textColor: "",
    showAnnouncement: true,
  },
  footerConfig: {
    bgColor: "",
    textColor: "",
    copyrightText: "",
  },
};

export const DEFAULT_PAYMENT_DETAILS: PaymentDetails = {
  card_number: "",
  card_holder: "Mega Silver | SEREBRO 925",
  card_label: "Aloqa Bank **1546",
  click_link: "https://my.click.uz/",
  click_transfer_code: "50510053331244194954",
  payme_note: "Payme orqali to'lov menejer tasdig'idan so'ng amalga oshiriladi.",
  currency_display: "so'm",
};

export const FULL_OWNER_PERMISSIONS: StaffPermissions = {
  products: true,
  orders: true,
  customers: true,
  payments: true,
  promotions: true,
  design: true,
  content: true,
  settings: true,
  staff: true,
  logs: true,
  developer_tools: true,
};

export const DEFAULT_ADMIN_PERMISSIONS: StaffPermissions = {
  products: true,
  orders: true,
  customers: true,
  payments: false,
  promotions: true,
  design: false,
  content: true,
  settings: false,
  staff: false,
  logs: false,
  developer_tools: false,
};

export const DEFAULT_DEVELOPER_PERMISSIONS: StaffPermissions = {
  products: false,
  orders: false,
  customers: false,
  payments: false,
  promotions: false,
  design: true,
  content: false,
  settings: false,
  staff: false,
  logs: true,
  developer_tools: true,
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  theme: DEFAULT_THEME,
  images: {
    heroUrl: "",
    editorialUrl: "",
  },
  captions: {
    announcement: {
      uz: "Samarqandda 925 probali kumush butigi · O'zbekiston bo'ylab yetkazib berish",
      ru: "Бутик серебра 925 в Самарканде · Доставка по всему Узбекистану",
      en: "925 Sterling Silver Boutique in Samarkand · Delivery across Uzbekistan",
    },
    heroEyebrow: {
      uz: "SEREBRO 925 · SAMARQAND",
      ru: "SEREBRO 925 · САМАРКАНД",
      en: "SEREBRO 925 · SAMARKAND",
    },
    heroHeadline: {
      uz: "Timeless Beauty. Crafted to Last.",
      ru: "Timeless Beauty. Crafted to Last.",
      en: "Timeless Beauty. Crafted to Last.",
    },
    heroSubheadline: {
      uz: "925 probali haqiqiy kumush va oltin rangli nafis taqinchoqlar olamini kashf eting.",
      ru: "Откройте для себя изысканные украшения из серебра 925 пробы и изделий в золотом оттенке.",
      en: "Discover the elegance of authentic 925 sterling silver and gold-tone fine jewelry.",
    },
    heroCta: {
      uz: "Kolleksiyani ko'rish",
      ru: "Смотреть коллекцию",
      en: "Explore Collection",
    },
    heroCtaHref: "/catalog",
    editorialTitle: {
      uz: "Har bir detal — nafislik va soddalik uyg'unligi",
      ru: "В каждой детали — гармония утонченности и формы",
      en: "Every Detail — Harmony of Elegance and Form",
    },
    editorialBody: {
      uz: "Mega Silver kolleksiyasidagi har bir taqinchoq kundalik qulaylik va bayramona hashamat uchun sinchkovlik bilan tanlanadi.",
      ru: "Каждое украшение коллекции Mega Silver отобрано для повседневного комфорта и особых торжественных моментов.",
      en: "Every piece in the Mega Silver collection is curated for effortless daily wear and timeless occasions.",
    },
    navHome: { uz: "Bosh sahifa", ru: "Главная", en: "Home" },
    navCatalog: { uz: "Katalog", ru: "Каталог", en: "Catalog" },
    navWishlist: { uz: "Sevimlilar", ru: "Избранное", en: "Wishlist" },
    collectionsTitle: { uz: "Kolleksiyalar", ru: "Коллекции", en: "Featured Collections" },
    newArrivalsTitle: { uz: "Yangi kelganlar", ru: "Новинки", en: "New Arrivals" },
    bestSellersTitle: { uz: "Eng ko'p sotilganlar", ru: "Хиты продаж", en: "Best Sellers" },
    aboutTitle: { uz: "925 Serebro — Haqiqiylik", ru: "Серебро 925 — Подлинность", en: "925 Sterling Silver Authenticity" },
    aboutBody: {
      uz: "925 probali kumush — 92,5% sof kumushdan iborat. XRF tahlili va kislota testi orqali tekshiriladi.",
      ru: "Серебро 925 пробы состоит из 92,5% чистого серебра и проходит XRF-анализ и кислотный тест.",
      en: "925 sterling silver contains 92.5% pure silver and is verified with hallmarking, XRF analysis, and specialist testing.",
    },
    careTitle: { uz: "Taqinchoq parvarishi", ru: "Уход за украшениями", en: "Jewelry Care" },
    careBody: {
      uz: "Parfyum va kimyoviy vositalardan saqlang, yumshoq mato bilan arting va alohida qutida saqlang.",
      ru: "Избегайте парфюма и бытовой химии, протирайте мягкой тканью и храните в отдельном футляре.",
      en: "Keep away from perfumes and harsh chemicals, polish gently with a soft cloth, and store separately.",
    },
    deliveryInfo: {
      uz: "Samarqand shahrida kuryer yoki butikdan olib ketish, O'zbekistonning barcha viloyatlariga yetkazib berish.",
      ru: "Курьерская доставка и самовывоз в Самарканде, доставка во все регионы Узбекистана.",
      en: "Samarkand courier delivery or boutique pickup, plus nationwide delivery across Uzbekistan.",
    },
    returnPolicy: {
      uz: "Eski 925 kumushingizni joriy bozor narxida almashtirish yoki sotish imkoniyati mavjud.",
      ru: "Вы можете обменять или продать старое серебро 925 по текущему рыночному курсу.",
      en: "Trade in or sell your existing 925 silver at current market value toward any new piece.",
    },
    footerTagline: {
      uz: "Samarqanddagi 925 probali kumush va oltin rangli nafis taqinchoqlar butigi.",
      ru: "Бутик украшений из серебра 925 пробы и золотого оттенка в Самарканде.",
      en: "925 sterling silver and gold-tone fine jewelry boutique in Samarkand, Uzbekistan.",
    },
    footerHeadline: {
      uz: "Nafislik har bir",
      ru: "Ваша история —",
      en: "A little silver.",
    },
    footerAccent: {
      uz: "detalda.",
      ru: "в каждой детали.",
      en: "A lot of you.",
    },
    footerCta: {
      uz: "Telegramda yozish",
      ru: "Написать в Telegram",
      en: "Chat on Telegram",
    },
  },
  sections: DEFAULT_SECTIONS,
  codeOverrides: DEFAULT_CODE_OVERRIDES,
  contacts: {
    ownerName: "Begzod Jumaev",
    phonePrimary: "+998 97 612 77 72",
    phoneSecondary: "+998 90 464 77 72",
    telegramChannelUrl: "https://t.me/Megaasilver",
    telegramOwnerUrl: "https://t.me/BEKZOD_DJUMAYEV",
    instagramUrl: "https://www.instagram.com/mega_silver_uz/",
    youtubeUrl: "https://www.youtube.com/@mega_silver_uz",
    whatsappUrl: "https://wa.me/998976127772",
    facebookUrl: "https://taplink.cc/megaasilver.",
    taplinkUrl: "https://taplink.cc/megaasilver.",
    yandexMapsUrl:
      "https://yandex.uz/maps/10334/samarkand/?indoorLevel=1&ll=66.956470%2C39.655818&mode=poi&poi%5Bpoint%5D=66.956316%2C39.655748&poi%5Buri%5D=ymapsbm1%3A%2F%2Forg%3Foid%3D163346360110&z=19",
    yandexTaxiUrl:
      "https://taxi.yandex.ru/?utm_source=yamaps&utm_medium=2451711&gfrom=%2C&gto=39.655748%2C66.956315&level&ref=2451711&tariff=business&referrer=appmetrica_tracking_id%3D818150690466563560%26ym_tracking_id%3D3476688726216874034%26appmetrica_deep_link%3Dyandextaxi%253A%252F%252Froute%253Futm_source%253Dyamaps%2526utm_medium%253D2451711%2526start-lat%2526start-lon%2526end-lat%253D39.655748%2526end-lon%253D66.956315%2526ref%253D2451711%2526level%2526tariffClass%253Dbusiness",
    addressLabel: {
      uz: "Samarqand shahri, O'zbekiston · Mega Silver Butigi",
      ru: "г. Самарканд, Узбекистан · Бутик Mega Silver",
      en: "Samarkand, Uzbekistan · Mega Silver Boutique",
    },
  },
  faqs: [
    {
      id: "price-per-gram",
      q: {
        uz: "Kumush uzuklar narxi qancha boshlanadi va grammiga qarab o'zgaradimi?",
        ru: "Сколько стоят серебряные кольца и зависит ли цена от грамма?",
        en: "How much do silver rings start from and does the price depend on weight?",
      },
      a: {
        uz: "Bizda 925 proba kumushning 1 grammi 45 000 so'mdan 50 000 so'mgacha. Narx mahsulot sifati, dizayni va buyurtma miqdoriga qarab o'zgaradi.",
        ru: "У нас 1 грамм серебра 925 пробы стоит от 45 000 до 50 000 сум. Итоговая цена зависит от качества, дизайна изделия и объема заказа.",
        en: "Our 925 sterling silver is priced from 45,000 to 50,000 UZS per gram. Final pricing depends on craftsmanship, design, and order quantity.",
      },
    },
    {
      id: "quality-check",
      q: {
        uz: "Kumushning sifatini qanday aniqlaysiz?",
        ru: "Как вы определяете качество серебра?",
        en: "How do you determine the quality of your silver?",
      },
      a: {
        uz: "Kumush sifatini uning sof ekanligi — ya'ni sof kumush miqdori asosida baholaymiz. Masalan, sterling kumush 92,5% sof kumushdan iborat bo'ladi. Bundan tashqari, har bir buyumning markasi va zargarlik sifatiga qarab baholaymiz.",
        ru: "Мы оцениваем качество по чистоте металла — содержанию чистого серебра. Стерлинговое серебро 925 состоит на 92,5% из чистого серебра. Также учитываются проба и уровень ювелирной работы.",
        en: "We evaluate silver by its purity — sterling 925 silver contains 92.5% pure silver — alongside each piece's hallmark and jewelry craftsmanship.",
      },
    },
    {
      id: "certification",
      q: {
        uz: "Kumushingizni tekshirish yoki sertifikatlash qilinadimi?",
        ru: "Проводится ли проверка или сертификация вашего серебра?",
        en: "Is your silver tested or certified?",
      },
      a: {
        uz: "Ha, bizning kumushimiz sifatini aniqlash uchun maxsus usullar — masalan, XRF tahlili yoki kislota testi qo'llaniladi. Ko'plab buyumlar sertifikatlangan bo'lib, ishonchli mutaxassislar tomonidan tasdiqlangan.",
        ru: "Да, для подтверждения качества применяются специальные методы — например, XRF-анализ или кислотный тест. Многие изделия сертифицированы и подтверждены надежными специалистами.",
        en: "Yes, we use dedicated testing methods such as XRF analysis and acid testing. Many pieces are certified and verified by trusted specialists.",
      },
    },
    {
      id: "sell-or-exchange",
      q: {
        uz: "Menda bor kumushni sotishingiz mumkinmi?",
        ru: "Можно ли продать или обменять мое старое серебро у вас?",
        en: "Can I sell or trade in my existing silver with you?",
      },
      a: {
        uz: "Ha, albatta! Agar siz kumushingizni bizga sotsangiz, biz dunyo bozoridagi joriy narx asosida to'laymiz. Shuningdek, agar siz bizdan kumush sotib olmoqchi bo'lsangiz, siz sotgan kumushingiz qiymatini hisobga olamiz. Masalan, agar siz $10 qiymatidagi kumushni sotsangiz va $20 qiymatdagi kumush olsangiz, qolgan $10 qiymatni to'lashingiz kerak bo'ladi. Bu sizga qulay va adolatli hisob-kitob tizimini ta'minlaydi.",
        ru: "Да, конечно! При продаже вашего серебра мы рассчитываем стоимость по текущему мировому курсу. Если вы выбираете новое украшение у нас, мы засчитываем стоимость сданного серебра: например, сдав серебро на $10 и выбрав изделие за $20, вы доплачиваете только $10.",
        en: "Yes, of course! We buy silver based on the current world market price, and we can credit its value toward a new piece — for example, trade in $10 worth of silver toward a $20 piece and pay only the $10 difference.",
      },
    },
  ],
};

export function normalizeSections(raw: unknown): HomeSectionConfig[] {
  if (!Array.isArray(raw)) return DEFAULT_SECTIONS;
  return raw
    .filter((s): s is HomeSectionConfig => Boolean(s && typeof s === "object" && VALID_SECTION_IDS.has(String((s as { id?: unknown }).id))))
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
      navCatalog: { ...DEFAULT_SITE_CONTENT.captions.navCatalog, ...(partial.captions?.navCatalog ?? {}) },
      navWishlist: { ...DEFAULT_SITE_CONTENT.captions.navWishlist, ...(partial.captions?.navWishlist ?? {}) },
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
      aboutTitle: { ...DEFAULT_SITE_CONTENT.captions.aboutTitle, ...(partial.captions?.aboutTitle ?? {}) },
      aboutBody: { ...DEFAULT_SITE_CONTENT.captions.aboutBody, ...(partial.captions?.aboutBody ?? {}) },
      careTitle: { ...DEFAULT_SITE_CONTENT.captions.careTitle, ...(partial.captions?.careTitle ?? {}) },
      careBody: { ...DEFAULT_SITE_CONTENT.captions.careBody, ...(partial.captions?.careBody ?? {}) },
      deliveryInfo: { ...DEFAULT_SITE_CONTENT.captions.deliveryInfo, ...(partial.captions?.deliveryInfo ?? {}) },
      returnPolicy: { ...DEFAULT_SITE_CONTENT.captions.returnPolicy, ...(partial.captions?.returnPolicy ?? {}) },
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
    faqs: Array.isArray(partial.faqs) && partial.faqs.length > 0 ? partial.faqs : DEFAULT_SITE_CONTENT.faqs,
  };
}

export function mergePaymentDetails(raw: unknown): PaymentDetails {
  const partial = (raw && typeof raw === "object" ? raw : {}) as Partial<PaymentDetails>;
  return { ...DEFAULT_PAYMENT_DETAILS, ...partial };
}

export function getLocalizedProductName(
  p: Pick<Product, "name_uz" | "name_ru"> & { name_en?: string | null },
  lang: Language
): string {
  if (lang === "ru") return p.name_ru;
  if (lang === "en") return p.name_en || p.name_uz;
  return p.name_uz;
}

export function getLocalizedProductDesc(
  p: Pick<Product, "description_uz" | "description_ru" | "description_en">,
  lang: Language
): string {
  if (lang === "ru") return p.description_ru;
  if (lang === "en") return p.description_en || p.description_uz;
  return p.description_uz;
}

export function getLocalizedCategoryName(
  c: Pick<Category, "name_uz" | "name_ru" | "name_en">,
  lang: Language
): string {
  if (lang === "ru") return c.name_ru;
  if (lang === "en") return c.name_en || c.name_uz;
  return c.name_uz;
}