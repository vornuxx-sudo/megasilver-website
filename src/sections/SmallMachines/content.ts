import type { Language, SiteContent } from "@/lib/types";

export type ContactLink = {
  label: string;
  href: string;
  external?: boolean;
};

export interface FooterContent {
  tag: string;
  headline: { first: string; accent: string };
  lede: string;
  proof: string;
  cta: { label: string; href: string };
  brand: { name: string; tagline: string };
  columns: { title: string; links: ContactLink[] }[];
  copyright: string;
  panel: { kicker: string; direct: string; phone: string; secondaryPhone: string };
  postcard: { title: string; note: string; cta: string; href: string };
  socials: ContactLink[];
  word: readonly string[];
  copied: string;
  copy: string;
  backToTop: string;
  elsewhere: string;
}

const COPY = {
  uz: {
    tag: "Samarqand · 925 probali kumush",
    headline: "Nafislik har bir",
    accent: "detalda.",
    proof: "92,5% sof kumush · Samarqand butigi",
    cta: "Telegramda yozish",
    brandTagline: "Har kuni uchun nafis taqinchoqlar.",
    shop: "Do‘kon",
    boutique: "Butik",
    connect: "Aloqa",
    home: "Bosh sahifa",
    catalog: "Katalog",
    wishlist: "Sevimlilar",
    account: "Shaxsiy hisob",
    location: "Manzilimiz",
    instagram: "Instagram",
    telegram: "Telegram",
    youtube: "YouTube",
    kicker: "Butik bilan bog‘laning",
    direct: "Menejer bilan bevosita aloqa",
    help: "Shaxsiy yordam",
    helpNote: "O‘lcham, sovg‘a yoki buyurtma bo‘yicha savolingiz bormi? Menejerga yozing.",
    word: ["Bizga", "yozing."],
    copied: "Nusxalandi",
    copy: "Nusxalash",
    backToTop: "Yuqoriga qaytish",
    elsewhere: "Ijtimoiy tarmoqlar",
  },
  ru: {
    tag: "Самарканд · Серебро 925 пробы",
    headline: "Ваша история —",
    accent: "в каждой детали.",
    proof: "92,5% чистого серебра · Бутик в Самарканде",
    cta: "Написать в Telegram",
    brandTagline: "Изысканные украшения на каждый день.",
    shop: "Магазин",
    boutique: "Бутик",
    connect: "Контакты",
    home: "Главная",
    catalog: "Каталог",
    wishlist: "Избранное",
    account: "Личный кабинет",
    location: "Наш адрес",
    instagram: "Instagram",
    telegram: "Telegram",
    youtube: "YouTube",
    kicker: "Свяжитесь с бутиком",
    direct: "Прямая связь с менеджером",
    help: "Персональная помощь",
    helpNote: "Вопрос о размере, подарке или заказе? Напишите напрямую нашему менеджеру.",
    word: ["Напишите", "нам."],
    copied: "Скопировано",
    copy: "Копировать",
    backToTop: "Наверх",
    elsewhere: "Мы в соцсетях",
  },
  en: {
    tag: "Samarkand · 925 sterling silver",
    headline: "A little silver.",
    accent: "A lot of you.",
    proof: "92.5% pure silver · Samarkand boutique",
    cta: "Chat on Telegram",
    brandTagline: "Fine jewelry for every day.",
    shop: "Shop",
    boutique: "Boutique",
    connect: "Connect",
    home: "Home",
    catalog: "Catalog",
    wishlist: "Wishlist",
    account: "Account & Orders",
    location: "Our location",
    instagram: "Instagram",
    telegram: "Telegram",
    youtube: "YouTube",
    kicker: "Write to the boutique",
    direct: "Direct contact with our manager",
    help: "Personal assistance",
    helpNote: "A question about sizing, gifting, or an order? Message our manager directly.",
    word: ["Drop", "a line."],
    copied: "Copied",
    copy: "Copy",
    backToTop: "Back to the top",
    elsewhere: "Elsewhere",
  },
} as const;

export function createFooterContent(lang: Language, cms: SiteContent, brandName: string): FooterContent {
  const text = COPY[lang];
  const contacts = cms.contacts;
  const phone = contacts.phonePrimary || "+998 97 612 77 72";
  const telegram = contacts.telegramOwnerUrl || "https://t.me/BEKZOD_DJUMAYEV";
  const channel = contacts.telegramChannelUrl || "https://t.me/Megaasilver";
  const instagram = contacts.instagramUrl || "https://www.instagram.com/mega_silver_uz/";
  const youtube = contacts.youtubeUrl || "https://www.youtube.com/@mega_silver_uz";
  const maps = contacts.yandexMapsUrl;

  return {
    tag: text.tag,
    headline: {
      first: cms.captions.footerHeadline[lang] || text.headline,
      accent: cms.captions.footerAccent[lang] || text.accent,
    },
    lede: cms.captions.footerTagline[lang],
    proof: text.proof,
    cta: { label: cms.captions.footerCta[lang] || text.cta, href: telegram },
    brand: { name: brandName, tagline: text.brandTagline },
    columns: [
      {
        title: text.shop,
        links: [
          { label: text.home, href: "/" },
          { label: text.catalog, href: "/catalog" },
          { label: text.wishlist, href: "/wishlist" },
        ],
      },
      {
        title: text.boutique,
        links: [
          { label: text.account, href: "/account" },
          { label: text.location, href: maps, external: true },
        ],
      },
      {
        title: text.connect,
        links: [
          { label: text.telegram, href: channel, external: true },
          { label: text.instagram, href: instagram, external: true },
          { label: text.youtube, href: youtube, external: true },
        ],
      },
    ],
    copyright:
      cms.codeOverrides?.footerConfig?.copyrightText ||
      `© ${new Date().getFullYear()} Mega Silver · Samarkand, Uzbekistan`,
    panel: {
      kicker: text.kicker,
      direct: text.direct,
      phone,
      secondaryPhone: contacts.phoneSecondary || "+998 90 464 77 72",
    },
    postcard: { title: text.help, note: text.helpNote, cta: text.cta, href: telegram },
    socials: [
      { label: "Instagram", href: instagram, external: true },
      { label: "Telegram", href: channel, external: true },
      { label: "YouTube", href: youtube, external: true },
      { label: phone, href: `tel:${phone.replace(/[^\d+]/g, "")}` },
    ],
    word: text.word,
    copied: text.copied,
    copy: text.copy,
    backToTop: text.backToTop,
    elsewhere: text.elsewhere,
  };
}
