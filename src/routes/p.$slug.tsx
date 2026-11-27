import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { getPublicStorePage } from "@/lib/builder.functions";
import { getStorefrontData } from "@/lib/store.functions";
import { useStore } from "@/storefront/StoreContext";
import { applyCustomCss, applyStoreTheme } from "@/lib/theme-engine";
import { SectionRenderer } from "@/components/storefront/SectionRenderer";
import type { HomeSectionConfig, SiteContent } from "@/lib/types";

const pageQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["store-page", slug],
    queryFn: async () => {
      const [page, storefront] = await Promise.all([
        getPublicStorePage({ data: { slug } }),
        getStorefrontData(),
      ]);
      return { page, storefront };
    },
    staleTime: 30_000,
  });

export const Route = createFileRoute("/p/$slug")({
  loader: async ({ context, params }) => {
    const res = await context.queryClient.ensureQueryData(pageQueryOptions(params.slug));
    if (!res.page) throw notFound();
    return res;
  },
  head: ({ loaderData }) => {
    const page = loaderData?.page;
    const title = page ? `${page.title_en || page.title_uz} | Mega Silver` : "Page | Mega Silver";
    const desc = page?.meta_description || "Mega Silver | SEREBRO 925 luxury 925 sterling silver boutique.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: CustomStorePage,
});

function CustomStorePage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(pageQueryOptions(slug));
  const { lang } = useStore();
  const [previewSections, setPreviewSections] = useState<HomeSectionConfig[] | null>(null);
  const [previewCms, setPreviewCms] = useState<SiteContent | null>(null);

  const cms = previewCms ?? data.storefront.settings.site_content;
  const sections = previewSections ?? data.page?.sections ?? [];

  useEffect(() => {
    applyStoreTheme(cms.theme);
    applyCustomCss(cms.codeOverrides);
  }, [cms.theme, cms.codeOverrides]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onMsg = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      const payload = ev.data as {
        type?: string;
        content?: SiteContent;
        pageSections?: HomeSectionConfig[];
      } | null;
      if (payload?.type === "MEGA_SILVER_PREVIEW") {
        if (payload.content) setPreviewCms(payload.content);
        if (payload.pageSections) setPreviewSections(payload.pageSections);
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  if (!data.page) {
    return (
      <div className="section-ivory py-24 text-center">
        <h1 className="font-editorial text-4xl">Page not found</h1>
        <Link to="/" className="store-btn-primary mt-6 inline-block px-6 py-3 text-xs uppercase">
          Back to Store
        </Link>
      </div>
    );
  }

  const pageTitle =
    lang === "ru" ? data.page.title_ru : lang === "en" ? data.page.title_en : data.page.title_uz;

  return (
    <div>
      {sections.length === 0 ? (
        <div className="section-ivory store-section">
          <div className="store-container px-4 sm:px-6">
            <h1 className="font-editorial text-4xl sm:text-5xl">{pageTitle}</h1>
            {data.page.meta_description && (
              <p className="mt-4 max-w-2xl text-base text-muted-foreground">{data.page.meta_description}</p>
            )}
          </div>
        </div>
      ) : (
        sections
          .filter((s) => s.visible)
          .map((section, idx) => (
            <SectionRenderer
              key={section.instanceId || `${section.id}-${idx}`}
              section={section}
              cms={cms}
              settings={data.storefront.settings}
              categories={data.storefront.categories}
              products={data.storefront.products}
              lang={lang}
            />
          ))
      )}
    </div>
  );
}