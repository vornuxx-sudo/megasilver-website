import type { Language, MetalType } from "./types";

export function formatUZS(amount: number, lang: Language = "uz"): string {
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return lang === "ru" ? `${formatted} сум` : `${formatted} so'm`;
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
  isSamarkandCity?: boolean;
}

export const UZBEKISTAN_DESTINATIONS: UzbekistanDestination[] = [
  { id: "samarkand_city", uz: "Samarqand shahri", ru: "г. Самарканд", isSamarkandCity: true },
  { id: "samarkand_region", uz: "Samarqand viloyati", ru: "Самаркандская область" },
  { id: "tashkent_city", uz: "Toshkent shahri", ru: "г. Ташкент" },
  { id: "tashkent_region", uz: "Toshkent viloyati", ru: "Ташкентская область" },
  { id: "bukhara", uz: "Buxoro viloyati", ru: "Бухарская область" },
  { id: "jizzakh", uz: "Jizzax viloyati", ru: "Джизакская область" },
  { id: "kashkadarya", uz: "Qashqadaryo viloyati", ru: "Кашкадарьинская область" },
  { id: "navoi", uz: "Navoiy viloyati", ru: "Навоийская область" },
  { id: "namangan", uz: "Namangan viloyati", ru: "Наманганская область" },
  { id: "andijan", uz: "Andijon viloyati", ru: "Андижанская область" },
  { id: "fergana", uz: "Farg'ona viloyati", ru: "Ферганская область" },
  { id: "surkhandarya", uz: "Surxondaryo viloyati", ru: "Сурхандарьинская область" },
  { id: "syrdarya", uz: "Sirdaryo viloyati", ru: "Сырдарьинская область" },
  { id: "khorezm", uz: "Xorazm viloyati", ru: "Хорезмская область" },
  { id: "karakalpakstan", uz: "Qoraqalpog'iston Respublikasi", ru: "Республика Каракалпакстан" },
];

export function getMetalLabel(metal: MetalType, lang: Language): string {
  const map: Record<MetalType, { uz: string; ru: string }> = {
    "925_sterling_silver": {
      uz: "925 probali kumush",
      ru: "Серебро 925 пробы",
    },
    gold_tone_925_silver: {
      uz: "Oltin rangli 925 kumush",
      ru: "Серебро 925 в золотом оттенке",
    },
    gold_plated_925_silver: {
      uz: "Oltin qoplamali 925 kumush",
      ru: "Серебро 925 с позолотой",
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