import type { Language, MetalType } from "./types";

export function formatUZS(amount: number, lang: Language = "uz"): string {
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (lang === "ru") return `${formatted} сум`;
  if (lang === "en") return `${formatted} UZS`;
  return `${formatted} so'm`;
}

export function normalizeUzbekPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("998") && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.length === 9) {
    return `+998${digits}`;
  }
  return raw.trim();
}

export function isValidUzbekPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return (digits.startsWith("998") && digits.length === 12) || digits.length === 9;
}

export function formatUzbekPhoneDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  const full = digits.length === 9 ? `998${digits}` : digits;
  if (full.length !== 12 || !full.startsWith("998")) return raw;
  return `+998 ${full.slice(3, 5)} ${full.slice(5, 8)} ${full.slice(8, 10)} ${full.slice(10, 12)}`;
}

export interface UzbekistanDestination {
  id: string;
  uz: string;
  ru: string;
  en: string;
  isSamarkandCity?: boolean;
}

export const UZBEKISTAN_DESTINATIONS: UzbekistanDestination[] = [
  { id: "samarkand_city", uz: "Samarqand shahri", ru: "г. Самарканд", en: "Samarkand City", isSamarkandCity: true },
  { id: "samarkand_region", uz: "Samarqand viloyati", ru: "Самаркандская область", en: "Samarkand Region" },
  { id: "tashkent_city", uz: "Toshkent shahri", ru: "г. Ташкент", en: "Tashkent City" },
  { id: "tashkent_region", uz: "Toshkent viloyati", ru: "Ташкентская область", en: "Tashkent Region" },
  { id: "bukhara", uz: "Buxoro viloyati", ru: "Бухарская область", en: "Bukhara Region" },
  { id: "jizzakh", uz: "Jizzax viloyati", ru: "Джизакская область", en: "Jizzakh Region" },
  { id: "kashkadarya", uz: "Qashqadaryo viloyati", ru: "Кашкадарьинская область", en: "Kashkadarya Region" },
  { id: "navoi", uz: "Navoiy viloyati", ru: "Навоийская область", en: "Navoi Region" },
  { id: "namangan", uz: "Namangan viloyati", ru: "Наманганская область", en: "Namangan Region" },
  { id: "andijan", uz: "Andijon viloyati", ru: "Андижанская область", en: "Andijan Region" },
  { id: "fergana", uz: "Farg'ona viloyati", ru: "Ферганская область", en: "Fergana Region" },
  { id: "surkhandarya", uz: "Surxondaryo viloyati", ru: "Сурхандарьинская область", en: "Surkhandarya Region" },
  { id: "syrdarya", uz: "Sirdaryo viloyati", ru: "Сырдарьинская область", en: "Syrdarya Region" },
  { id: "khorezm", uz: "Xorazm viloyati", ru: "Хорезмская область", en: "Khorezm Region" },
  { id: "karakalpakstan", uz: "Qoraqalpog'iston Respublikasi", ru: "Республика Каракалпакстан", en: "Republic of Karakalpakstan" },
];

export function getMetalLabel(metal: MetalType, lang: Language): string {
  const map: Record<MetalType, { uz: string; ru: string; en: string }> = {
    "925_sterling_silver": {
      uz: "925 probali kumush",
      ru: "Серебро 925 пробы",
      en: "925 Sterling Silver",
    },
    gold_tone_925_silver: {
      uz: "Oltin rangli 925 kumush",
      ru: "Серебро 925 в золотом оттенке",
      en: "Gold-Tone 925 Silver",
    },
    gold_plated_925_silver: {
      uz: "Oltin qoplamali 925 kumush",
      ru: "Серебро 925 с позолотой",
      en: "Gold-Plated 925 Silver",
    },
  };
  return map[metal][lang];
}

export function buildTelegramOrderLink(
  telegramHandle: string,
  message: string
): string {
  const cleanHandle = telegramHandle.replace(/^@/, "").trim() || "mega_silver_uz";
  return `https://t.me/${cleanHandle}?text=${encodeURIComponent(message)}`;
}

export function resolveProductImageUrl(url: string, storagePath: string | null): string {
  if (storagePath) {
    return `/api/public/media/${encodeURIComponent(storagePath)}`;
  }
  return url;
}