import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const rawPath = params._splat ?? "";
        const storagePath = decodeURIComponent(rawPath).replace(/^\/+/, "");
        if (!storagePath || storagePath.includes("..")) {
          return new Response("Invalid media path", { status: 400 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage
          .from("product-images")
          .download(storagePath);
        if (error || !data) {
          return new Response("Not found", { status: 404 });
        }
        const contentType = data.type || "image/jpeg";
        return new Response(await data.arrayBuffer(), {
          status: 200,
          headers: {
            "Content-Type": contentType,
            "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
          },
        });
      },
    },
  },
});