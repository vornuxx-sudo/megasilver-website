import { createFileRoute } from "@tanstack/react-router";
import { normalizeUzbekPhone } from "@/lib/format";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const MAX_BYTES = 10 * 1024 * 1024;

export const Route = createFileRoute("/api/public/receipt")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const form = await request.formData();
        const orderNumber = String(form.get("orderNumber") ?? "").trim();
        const customerPhone = String(form.get("customerPhone") ?? "").trim();
        const file = form.get("file");

        if (!orderNumber || !customerPhone || !(file instanceof File)) {
          return Response.json({ error: "Missing order number, phone, or receipt file" }, { status: 400 });
        }
        if (!ALLOWED_TYPES.has(file.type) || file.size <= 0 || file.size > MAX_BYTES) {
          return Response.json({ error: "Only JPG, PNG, WebP, or PDF up to 10MB allowed" }, { status: 400 });
        }

        const normalized = normalizeUzbekPhone(customerPhone);
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: order } = await supabaseAdmin
          .from("orders")
          .select("id, order_number, customer_phone")
          .eq("order_number", orderNumber)
          .maybeSingle();

        if (!order || order.customer_phone !== normalized) {
          return Response.json({ error: "Order not found" }, { status: 404 });
        }

        const ext = (file.name.split(".").pop() || "jpg").replace(/[^a-zA-Z0-9]/g, "").slice(0, 6);
        const path = `receipts/${order.order_number}-${Date.now()}.${ext || "jpg"}`;
        const bytes = await file.arrayBuffer();

        const { error: uploadErr } = await supabaseAdmin.storage
          .from("payment-receipts")
          .upload(path, bytes, { contentType: file.type, upsert: false });

        if (uploadErr) {
          return Response.json({ error: "Failed to upload receipt" }, { status: 500 });
        }

        await supabaseAdmin
          .from("orders")
          .update({
            payment_receipt_path: path,
            payment_status: "receipt_submitted",
            updated_at: new Date().toISOString(),
          })
          .eq("id", order.id);

        return Response.json({ ok: true, path });
      },
    },
  },
});