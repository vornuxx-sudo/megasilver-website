import { describe, expect, it } from "vitest";
import {
  UZBEKISTAN_DESTINATIONS,
  buildTelegramOrderLink,
  formatUZS,
  isValidUzbekPhone,
  normalizeUzbekPhone,
} from "@/lib/format";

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
});