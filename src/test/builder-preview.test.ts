import { describe, expect, it } from "vitest";
import { isBuilderPreviewMessage } from "@/lib/builder-preview";

describe("Builder preview isolation", () => {
  it("does not disable storefront motion for ordinary framed preview messages", () => {
    expect(isBuilderPreviewMessage("https://store.test", "https://store.test", { type: "PREVIEW_READY" })).toBe(false);
  });
  it("recognizes an explicit same-origin owner draft", () => {
    expect(isBuilderPreviewMessage("https://store.test", "https://store.test", { type: "MEGA_SILVER_PREVIEW", content: {} })).toBe(true);
  });
  it("rejects editor messages from another origin", () => {
    expect(isBuilderPreviewMessage("https://other.test", "https://store.test", { type: "MEGA_SILVER_PREVIEW", content: {} })).toBe(false);
  });
});