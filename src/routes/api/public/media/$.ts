import { createFileRoute } from "@tanstack/react-router";

const SAFE_STORAGE_PATH = /^[a-zA-Z0-9._/-]+$/;

function extractMediaPathsFromSiteContent(siteContent: unknown): Set<string> {
  const paths = new Set<string>();
  if (!siteContent || typeof siteContent !== "object") return paths;
  const images = (siteContent as { images?: Record<string, unknown> }).images;
  if (!images || typeof images !== "object") return paths;

  for (const val of Object.values(images)) {
    if (typeof val !== "string") continue;
    const prefix = "/api/public/media/";
    if (val.startsWith(prefix)) {
      const raw = val.slice(prefix.length);
      try {
        paths.add(decodeURIComponent(raw).replace(/^\/+/, ""));
      } catch {
        paths.add(raw.replace(/^\/+/, ""));
      }
    }
  }
  return paths;
}

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const rawPath = params._splat ?? "";
        let storagePath: string;
        try {
          storagePath = decodeURIComponent(rawPath).replace(/^\/+/, "");
        } catch {
          return new Response("Invalid media path", { status: 400 });
        }
        if (
          !storagePath ||
          storagePath.includes("..") ||
          storagePath.includes("\\") ||
          !SAFE_STORAGE_PATH.test(storagePath)
        ) {
          return new Response("Invalid media path", { status: 400 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        // Serve storage objects explicitly published in product_images, store_media, store_settings, or published store_pages
        const [productImageRes, mediaRes, settingsRes] = await Promise.all([
          supabaseAdmin
            .from("product_images")
            .select("id")
            .eq("storage_path", storagePath)
            .limit(1)
            .maybeSingle(),
          supabaseAdmin
            .from("store_media")
            .select("id")
            .eq("storage_path", storagePath)
            .limit(1)
            .maybeSingle(),
          supabaseAdmin
            .from("store_settings")
            .select("site_content")
            .eq("id", 1)
            .maybeSingle(),
        ]);

        const isPublishedProductImage = Boolean(productImageRes.data?.id);
        const isLibraryMedia = Boolean(mediaRes.data?.id);
        const publishedSitePaths = extractMediaPathsFromSiteContent(settingsRes.data?.site_content);
        if (!isPublishedProductImage && !isLibraryMedia && !publishedSitePaths.has(storagePath)) {
          return new Response("Not found", { status: 404 });
        }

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