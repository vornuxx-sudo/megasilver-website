import type { Language, SiteContent } from "@/lib/types";
import { FOOTER_COPY, DEFAULT_SITE_CONTENT } from "@/config/siteConfig";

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

export function createFooterContent(
  lang: Language,
  cms: SiteContent,
  brandName: string,
): FooterContent {
  const text = FOOTER_COPY[lang];
  const contacts = cms.contacts;
  const phone = contacts.phonePrimary || DEFAULT_SITE_CONTENT.contacts.phonePrimary;
  const telegram = contacts.telegramOwnerUrl || DEFAULT_SITE_CONTENT.contacts.telegramOwnerUrl;
  const channel = contacts.telegramChannelUrl || DEFAULT_SITE_CONTENT.contacts.telegramChannelUrl;
  const instagram = contacts.instagramUrl || DEFAULT_SITE_CONTENT.contacts.instagramUrl;
  const youtube = contacts.youtubeUrl || DEFAULT_SITE_CONTENT.contacts.youtubeUrl;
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
      secondaryPhone: contacts.phoneSecondary || DEFAULT_SITE_CONTENT.contacts.phoneSecondary,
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
