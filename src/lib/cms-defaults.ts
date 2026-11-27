import type { Category, Language, Product, SiteContent } from "./types";

export const DEFAULT_SITE_CONTENT: SiteContent = {
  theme: {
    obsidian: "#0A0A0C",
    charcoal: "#151518",
    ivory: "#F7F5F0",
    gold: "#C6A66B",
  },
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
  },
  contacts: {
    ownerName: "Begzod Jumaev",
    phonePrimary: "+998 97 612 77 72",
    phoneSecondary: "+998 94 464 77 72",
    telegramChannelUrl: "https://t.me/Megaasilver",
    telegramOwnerUrl: "https://t.me/Megaasilver",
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

export function mergeSiteContent(raw: unknown): SiteContent {
  const partial = (raw && typeof raw === "object" ? raw : {}) as Partial<SiteContent>;
  return {
    theme: { ...DEFAULT_SITE_CONTENT.theme, ...(partial.theme ?? {}) },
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
      editorialTitle: {
        ...DEFAULT_SITE_CONTENT.captions.editorialTitle,
        ...(partial.captions?.editorialTitle ?? {}),
      },
      editorialBody: {
        ...DEFAULT_SITE_CONTENT.captions.editorialBody,
        ...(partial.captions?.editorialBody ?? {}),
      },
    },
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