import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getStorefrontData } from "@/lib/store.functions";
import { useStore } from "@/storefront/StoreContext";
import { applyCustomCss, applyStoreTheme } from "@/lib/theme-engine";
import { SectionRenderer } from "@/components/storefront/SectionRenderer";
import { WelcomeDialog } from "@/components/storefront/WelcomeDialog";
import type { SiteContent } from "@/lib/types";

export const storefrontQueryOptions = queryOptions({
  queryKey: ["storefront"],
  queryFn: () => getStorefrontData(),
  staleTime: 30_000,
});

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQueryOptions),
  head: () => ({
    meta: [
      { title: "Mega Silver | SEREBRO 925 — Luxury 925 Silver Jewelry Boutique" },
      {
        name: "description",
        content:
          "Discover 925 sterling silver and gold-tone jewelry from Mega Silver | SEREBRO 925 in Samarkand, Uzbekistan. Shop rings, bracelets, earrings, sets, and chains.",
      },
      { property: "og:title", content: "Mega Silver | SEREBRO 925 — Luxury Silver Boutique" },
      {
        property: "og:description",
        content:
          "Timeless 925 sterling silver and gold-tone jewelry crafted to last. Delivery across Uzbekistan.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data } = useSuspenseQuery(storefrontQueryOptions);
  const { lang } = useStore();
  const sectionsRef = useRef<HTMLDivElement>(null);
  const [previewCms, setPreviewCms] = useState<SiteContent | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const cms = previewCms ?? data.settings.site_content;

  useEffect(() => {
    applyStoreTheme(cms.theme);
    applyCustomCss(cms.codeOverrides);
  }, [cms.theme, cms.codeOverrides]);

  // Support live draft preview inside Owner Control Center iframe
  useEffect(() => {
    if (typeof window === "undefined") return;
    const isFramed = window.parent !== window;
    setPreviewMode(isFramed);
    const onMsg = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      const payload = ev.data as {
        type?: string;
        content?: SiteContent;
        selectedSectionId?: string | null;
      } | null;
      if (payload?.type === "MEGA_SILVER_PREVIEW" && payload.content) {
        setPreviewCms(payload.content);
        if (payload.selectedSectionId !== undefined) {
          setSelectedSectionId(payload.selectedSectionId);
        }
      }
    };
    window.addEventListener("message", onMsg);
    if (isFramed) {
      window.parent.postMessage({ type: "MEGA_SILVER_PREVIEW_READY" }, window.location.origin);
    }
    return () => window.removeEventListener("message", onMsg);
  }, []);

  useEffect(() => {
    const root = sectionsRef.current;
    if (!root) return;
    if (cms.theme.animationsEnabled === false) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cleanup: (() => void) | null = null;
    void (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: "power2.out",
              scrollTrigger: { trigger: el, start: "top 98%", once: true },
            }
          );
        });
      }, root);
      cleanup = () => ctx.revert();
    })();

    return () => cleanup?.();
  }, [cms.theme.animationsEnabled]);

  const handleSelectSection = (instanceId: string) => {
    setSelectedSectionId(instanceId);
    if (typeof window !== "undefined" && window.parent !== window) {
      window.parent.postMessage(
        { type: "MEGA_SILVER_SELECT_SECTION", instanceId },
        window.location.origin
      );
    }
  };

  return (
    <div ref={sectionsRef} className="retail-storefront">
      <WelcomeDialog cms={cms} />
      {cms.sections
        .filter((s) => s.visible)
        .map((section, idx) => {
          const key = section.instanceId || `${section.id}-${idx}`;
          return (
            <SectionRenderer
              key={key}
              section={section}
              cms={cms}
              settings={data.settings}
              categories={data.categories}
              products={data.products}
              lang={lang}
              previewMode={previewMode}
              isSelected={selectedSectionId === (section.instanceId || section.id)}
              onSelect={handleSelectSection}
            />
          );
        })}
    </div>
  );
}
