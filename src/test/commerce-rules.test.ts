import { describe, expect, it } from "vitest";
import {
  UZBEKISTAN_DESTINATIONS,
  buildTelegramOrderLink,
  formatUZS,
  isValidUzbekPhone,
  normalizeUzbekPhone,
} from "@/lib/format";
import {
  BUILTIN_THEME_PRESETS,
  mergePaymentDetails,
  mergeSiteContent,
  normalizeSections,
} from "@/lib/cms-defaults";
import { validateCustomCss } from "@/lib/theme-engine";

describe("Mega Silver Uzbekistan commerce rules", () => {
  it("formats UZS prices consistently in Uzbek and Russian", () => {
    expect(formatUZS(850000, "uz")).toBe("850,000 so'm");
    expect(formatUZS(1650000, "ru")).toBe("1,650,000 сум");
    expect(formatUZS(45000, "en")).toBe("45,000 UZS");
  });

  it("validates and normalizes +998 Uzbekistan phone numbers", () => {
    expect(isValidUzbekPhone("+998 97 612 77 72")).toBe(true);
    expect(isValidUzbekPhone("976127772")).toBe(true);
    expect(isValidUzbekPhone("+998 97 612")).toBe(false);
    expect(normalizeUzbekPhone("+998 97 612 77 72")).toBe("+998976127772");
  });

  it("includes all 14 Uzbekistan regions plus Samarkand city separately", () => {
    expect(UZBEKISTAN_DESTINATIONS).toHaveLength(15);
    expect(UZBEKISTAN_DESTINATIONS.some((d) => d.id === "samarkand_city")).toBe(true);
    expect(UZBEKISTAN_DESTINATIONS.some((d) => d.id === "samarkand_region")).toBe(true);
    expect(UZBEKISTAN_DESTINATIONS.some((d) => d.id === "karakalpakstan")).toBe(true);
  });

  it("encodes Telegram fallback deep links safely", () => {
    const url = buildTelegramOrderLink("@mega_silver_uz", "Buyurtma MS-261127-1234");
    expect(url).toBe("https://t.me/mega_silver_uz?text=Buyurtma%20MS-261127-1234");
  });

  it("preserves Click transfer code default and merges custom theme & section defaults", () => {
    const pay = mergePaymentDetails({});
    expect(pay.click_transfer_code).toBe("50510053331244194954");
    expect(BUILTIN_THEME_PRESETS.map((p) => p.mode)).toEqual(["luxury", "dark", "light"]);
    const cms = mergeSiteContent({ theme: { gold: "#D4AF37" } });
    expect(cms.theme.gold).toBe("#D4AF37");
    expect(cms.theme.headingFont).toBe("Cormorant Garamond");
    expect(cms.sections.length).toBe(10);
  });

  it("validates custom Store Builder CSS and preserves added/removed sections", () => {
    expect(validateCustomCss(".hero { color: gold; }").valid).toBe(true);
    expect(validateCustomCss("<script>alert(1)</script>").valid).toBe(false);
    expect(validateCustomCss(".broken { color: red;").valid).toBe(false);
    const custom = normalizeSections([
      { instanceId: "a1", id: "hero", visible: true },
      { instanceId: "a2", id: "custom_banner", visible: true },
    ]);
    expect(custom).toHaveLength(2);
    expect(custom[1]?.id).toBe("custom_banner");
  });
});