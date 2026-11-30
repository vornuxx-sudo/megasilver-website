import { describe, expect, it } from "vitest";
import { SITE_ANIMATION } from "@/config/siteConfig";

describe("Liquid checkout focus physics", () => {
  it("uses the requested spring stiffness, damping and mass", () => {
    expect(SITE_ANIMATION.liquid.focusSpring).toEqual({ stiffness: 380, damping: 28, mass: 0.8 });
  });
});