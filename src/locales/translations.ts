import type { Language } from "@/lib/types";
import { translations } from "@/config/siteConfig";
export { translations } from "@/config/siteConfig";
export function t(lang: Language) {
  return translations[lang];
}
