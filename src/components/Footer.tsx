import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Instagram, MapPin, Phone, Send, Youtube } from "lucide-react";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";
import { getStorefrontData } from "@/lib/store.functions";
import type { SiteContent } from "@/lib/types";
import logoAsset from "@/assets/mega-silver-logo.png.asset.json";

export function Footer() {
  const { lang } = useStore();
  const copy = t(lang);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const [previewCms, setPreviewCms] = useState<SiteContent | null>(null);
  const { data: queriedStoreData } = useQuery({
    queryKey: ["storefront"],
    queryFn: () => getStorefrontData(),
    staleTime: 30_000,
  });

  const storeData = hydrated ? queriedStoreData : undefined;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onMsg = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      const payload = ev.data as { type?: string; content?: SiteContent } | null;
      if (payload?.type === "MEGA_SILVER_PREVIEW" && payload.content) {
        setPreviewCms(payload.content);
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  const cms = previewCms ?? storeData?.settings?.site_content;
  const ftr = cms?.codeOverrides?.footerConfig;
  const phonePrimary = cms?.contacts.phonePrimary || "+998 97 612 77 72";
  const phoneSecondary = cms?.contacts.phoneSecondary || "+998 90 464 77 72";
  const instagramUrl = cms?.contacts.instagramUrl || "https://www.instagram.com/mega_silver_uz/";
  const telegramUrl = cms?.contacts.telegramChannelUrl || "https://t.me/Megaasilver";
  const youtubeUrl = cms?.contacts.youtubeUrl || "https://www.youtube.com/@mega_silver_uz";

  if (pathname.startsWith("/admin")) return null;

  return (
    <footer
      className="retail-footer border-t border-border pb-10 pt-12"
      style={{
        backgroundColor: ftr?.bgColor || undefined,
        color: ftr?.textColor || undefined,
      }}
    >
      <div className="store-container px-4 sm:px-6">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-block" aria-label="Mega Silver">
              <img
                src={cms?.codeOverrides?.headerConfig?.logoUrl || logoAsset.url}
                alt={storeData?.settings?.brand_name || "Mega Silver | SEREBRO 925"}
                className={`h-24 w-auto max-w-full object-contain`}
                loading="lazy"
              />
            </Link>
            <p className="mt-1 text-xs tracking-[0.28em] text-foreground uppercase">SEREBRO 925</p>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-foreground/75">
              {cms?.captions?.footerTagline?.[lang] || copy.footer.tagline}
            </p>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold tracking-[0.2em] uppercase text-foreground">
              {copy.footer.navigation}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-foreground/75">
              <li>
                <Link to="/" className="transition-colors hover:text-foreground">
                  {copy.nav.home}
                </Link>
              </li>
              <li>
                <Link to="/catalog" className="transition-colors hover:text-foreground">
                  {copy.nav.catalog}
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="transition-colors hover:text-foreground">
                  {copy.nav.wishlist}
                </Link>
              </li>
              <li>
                <Link to="/account" className="transition-colors hover:text-foreground">
                  {lang === "ru" ? "Личный кабинет" : lang === "en" ? "Account & Orders" : "Shaxsiy hisob"}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold tracking-[0.2em] uppercase text-foreground">
              {copy.footer.contact}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-foreground/75">
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-foreground shrink-0" />
                <span>{copy.footer.location}</span>
              </li>
              <li>
                <a
                  href={`tel:${phonePrimary.replace(/[^\d+]/g, "")}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-foreground"
                >
                  <Phone className="h-4 w-4 text-foreground shrink-0" />
                  <span>{phonePrimary}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${phoneSecondary.replace(/[^\d+]/g, "")}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-foreground"
                >
                  <Phone className="h-4 w-4 text-foreground shrink-0" />
                  <span>{phoneSecondary}</span>
                </a>
              </li>
              <li>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-foreground"
                >
                  <Instagram className="h-4 w-4 text-foreground shrink-0" />
                  <span>@mega_silver_uz</span>
                </a>
              </li>
              <li>
                <a
                  href={telegramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-foreground"
                >
                  <Send className="h-4 w-4 text-foreground shrink-0" />
                  <span>t.me/Megaasilver</span>
                </a>
              </li>
              <li>
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-foreground"
                >
                  <Youtube className="h-4 w-4 text-foreground shrink-0" />
                  <span>YouTube @mega_silver_uz</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            {ftr?.copyrightText ||
              `© ${new Date().getFullYear()} Mega Silver | SEREBRO 925. ${copy.footer.rights}`}
          </p>
          <p className="tracking-[0.15em] uppercase">Samarkand · Uzbekistan</p>
        </div>
      </div>
    </footer>
  );
}