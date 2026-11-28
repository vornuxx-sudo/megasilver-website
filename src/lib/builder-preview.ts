// Framing alone is not evidence of an owner editing the store (Lovable also frames it).
export function isBuilderPreviewMessage(origin: string, expectedOrigin: string, payload: unknown): boolean {
  if (origin !== expectedOrigin || !payload || typeof payload !== "object") return false;
  return "type" in payload && payload.type === "MEGA_SILVER_PREVIEW" && "content" in payload && Boolean(payload.content);
}