import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Heart, Home, Menu, Search, ShieldCheck, ShoppingBag, User, X, Gem } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BusinessCardButton } from "@/components/BusinessCard";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";
import { supabase } from "@/integrations/supabase/client";
import { checkAdminAccess } from "@/lib/admin.functions";
import { useServerFn } from "@tanstack/react-start";
import { getStorefrontData } from "@/lib/store.functions";
import type { SiteContent } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { getLocalizedCategoryName } from "@/lib/cms-defaults";
import { BrandLogo } from "@/components/BrandLogo";
import { LimelightNav } from "@/components/ui/limelight-nav";

export function Header() {
  const { lang, setLang, cartCount, wishlist, setCartOpen } = useStore();
  const copy = t(lang);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const cinematic = pathname === "/";
  const checkAccessFn = useServerFn(checkAdminAccess);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isStaff, setIsStaff] = useState(false);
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

  useEffect(() => {
    let active = true;
    const loadAuth = async () => {
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      if (!data.user) {
        setUserEmail(null);
        setIsStaff(false);
        return;
      }
      setUserEmail(data.user.email ?? "Account");
      try {
        const access = await checkAccessFn();
        if (active) setIsStaff(Boolean(access.isAdmin));
      } catch {
        if (active) setIsStaff(false);
      }
    };
    void loadAuth();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        void loadAuth();
      }
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [checkAccessFn]);

  const cms = previewCms ?? storeData?.settings?.site_content;
  const hdr = cms?.codeOverrides?.headerConfig;
  const brandName = (storeData?.settings?.brand_name?.split("|")[0]?.trim() || "MEGA SILVER").toUpperCase();
  const announcement = cms?.captions?.announcement?.[lang] || copy.announcement;
  const navHome = cms?.captions?.navHome?.[lang] || copy.nav.home;
  const navCatalog = cms?.captions?.navCatalog?.[lang] || copy.nav.catalog;
  const navWishlist = cms?.captions?.navWishlist?.[lang] || copy.nav.wishlist;

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      {hdr?.showAnnouncement !== false && (
        <div className="bg-[#1b2232] px-4 py-2.5 text-center text-xs font-medium tracking-wide text-[#e6e8ec]">
          <Link to="/catalog">{announcement}</Link>
        </div>
      )}
      <header className={`${hdr?.sticky === false ? "relative" : "sticky top-0"} retail-header cinema-header z-40 border-b border-border bg-background`} style={{ backgroundColor: hdr?.bgColor || undefined, color: hdr?.textColor || undefined }}>
        <div className="retail-header-row">
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</Button>
          <Link to="/" className="retail-brand" aria-label={brandName}>
            {hdr?.logoUrl ? <img src={hdr.logoUrl} alt={brandName} className="w-auto max-w-24 object-contain" style={{ height: `${hdr.logoHeightPx || 32}px` }} /> : <BrandLogo className="h-12 text-[#f5f5f5]" />}
            <span className="hidden xl:block text-lg font-medium">{brandName}</span>
          </Link>
          <nav aria-label="Main navigation" className="hidden min-w-0 flex-1 items-center gap-5 lg:flex">
            <Link to="/catalog" search={{ sort: "newest" }} className="retail-nav-link">{lang === "en" ? "NEW IN" : lang === "ru" ? "НОВИНКИ" : "YANGILIKLAR"}</Link>
            {storeData?.categories.slice(0, 5).map(cat => <Link key={cat.id} to="/catalog" search={{ category: cat.slug }} className="retail-nav-link">{getLocalizedCategoryName(cat, lang)}</Link>)}
            <Link to="/catalog" className="retail-nav-link">{navCatalog}</Link>
          </nav>
          <div className="flex items-center gap-0.5 sm:gap-2">
            <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex"><Link to="/catalog" aria-label={copy.nav.searchPlaceholder}><Search /></Link></Button>
            <select aria-label="Language" value={lang} onChange={event => { const value = event.target.value; if (value === "uz" || value === "ru" || value === "en") setLang(value); }} className="retail-language text-[10px] uppercase bg-transparent">
              <option value="uz">UZ</option><option value="ru">RU</option><option value="en">EN</option>
            </select>
            <BusinessCardButton />
            <ThemeToggle />
            {isStaff && <Button asChild variant="ghost" size="icon"><Link to="/admin" aria-label={copy.nav.admin}><ShieldCheck /></Link></Button>}
          </div>
        </div>
        {menuOpen && <nav aria-label="Mobile navigation" className="retail-mobile-menu border-t border-border bg-background p-5 lg:hidden">
          <Link to="/" onClick={() => setMenuOpen(false)}>{navHome}</Link>
          <Link to="/catalog" onClick={() => setMenuOpen(false)}>{navCatalog}</Link>
          {storeData?.categories.map(cat => <Link key={cat.id} to="/catalog" search={{ category: cat.slug }} onClick={() => setMenuOpen(false)}>{getLocalizedCategoryName(cat, lang)}</Link>)}
          <Link to="/wishlist" onClick={() => setMenuOpen(false)}><Heart className="h-4 w-4" />{navWishlist}</Link>
          <Link to="/account" onClick={() => setMenuOpen(false)}><User className="h-4 w-4" />{lang === "ru" ? "Аккаунт" : lang === "en" ? "Account" : "Hisob"}</Link>
        </nav>}
      </header>
        <div className="store-bottom-dock" onClick={() => setMenuOpen(false)}>
          <LimelightNav activeId={pathname === "/" ? "home" : pathname.startsWith("/catalog") || pathname.startsWith("/product/") ? "catalog" : pathname.startsWith("/wishlist") ? "wishlist" : pathname.startsWith("/account") ? "account" : ""} items={[
            { id: "home", icon: <Home />, label: navHome, to: "/" },
            { id: "catalog", icon: <Gem />, label: navCatalog, to: "/catalog" },
            { id: "wishlist", icon: <Heart />, label: navWishlist, to: "/wishlist", count: wishlist.length },
            { id: "account", icon: <User />, label: userEmail ? (lang === "ru" ? "Аккаунт" : lang === "en" ? "Account" : "Hisob") : (lang === "ru" ? "Войти" : lang === "en" ? "Sign in" : "Kirish"), to: "/account" },
            { id: "cart", icon: <ShoppingBag />, label: copy.nav.cart, onClick: () => setCartOpen(true), count: cartCount },
          ]} />
        </div>
    </>
  );
}
