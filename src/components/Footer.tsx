import { useEffect, useMemo, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useStore } from "@/storefront/StoreContext";
import { getStorefrontData } from "@/lib/store.functions";
import { DEFAULT_SITE_CONTENT, siteConfig } from "@/config/siteConfig";
import type { SiteContent } from "@/lib/types";
import logoAsset from "@/assets/mega-silver-logo.png.asset.json";
import ContactSection from "@/components/footer/ContactSection";
import { createFooterContent } from "@/components/footer/content";

export function Footer() {
  const { lang } = useStore();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [hydrated, setHydrated] = useState(false);
  const [previewCms, setPreviewCms] = useState<SiteContent | null>(null);
  const { data: queriedStoreData } = useQuery({
    queryKey: ["storefront"],
    queryFn: () => getStorefrontData(),
    staleTime: 30_000,
  });

  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const payload = event.data as { type?: string; content?: SiteContent } | null;
      if (payload?.type === "MEGA_SILVER_PREVIEW" && payload.content)
        setPreviewCms(payload.content);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const storeData = hydrated ? queriedStoreData : undefined;
  const cms = previewCms ?? storeData?.settings?.site_content ?? DEFAULT_SITE_CONTENT;
  const brandName = storeData?.settings?.brand_name || siteConfig.brand.fullName;
  const content = useMemo(() => createFooterContent(lang, cms, brandName), [lang, cms, brandName]);
  const footerConfig = cms.codeOverrides?.footerConfig;

  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="machines-footer">
      <ContactSection
        content={content}
        logoUrl={cms.codeOverrides?.headerConfig?.logoUrl || logoAsset.url}
        logoAlt={brandName}
        {...(footerConfig?.bgColor ? { stageColor: footerConfig.bgColor } : {})}
        {...(footerConfig?.textColor ? { inkColor: footerConfig.textColor } : {})}
      />
    </footer>
  );
}
