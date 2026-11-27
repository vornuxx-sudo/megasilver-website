import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Heart, Home, LayoutGrid, ShieldCheck, ShoppingBag, User } from "lucide-react";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";
import { supabase } from "@/integrations/supabase/client";
import { checkAdminAccess } from "@/lib/admin.functions";
import { useServerFn } from "@tanstack/react-start";
import { getStorefrontData } from "@/lib/store.functions";
import type { SiteContent } from "@/lib/types";

export function Header() {
  const { lang, setLang, cartCount, wishlist, setCartOpen, telegram } = useStore();
  const copy = t(lang);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const checkAccessFn = useServerFn(checkAdminAccess);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isStaff, setIsStaff] = useState(false);
  const [previewCms, setPreviewCms] = useState<SiteContent | null>(null);

  const { data: storeData } = useQuery({
    queryKey: ["storefront"],
    queryFn: () => getStorefrontData(),
    staleTime: 30_000,
  });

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
        <div className="section-obsidian border-b border-ivory/10 px-4 py-2 text-center text-[11px] tracking-[0.18em] uppercase text-silver">
        <div className="store-container flex items-center justify-between gap-2">
          <span className="hidden lg:inline text-gold">
            {cms?.contacts.phonePrimary || "+998 97 612 77 72"} · {cms?.contacts.phoneSecondary || "+998 90 464 77 72"}
          </span>
          <p className="mx-auto truncate">{announcement}</p>
          <span className="hidden sm:inline text-silver">
            {storeData?.settings.instagram_handle || "@mega_silver_uz"}
          </span>
        </div>
      </div>
      )}

      <header
        className={`${hdr?.sticky === false ? "relative" : "sticky top-0"} z-40 border-b border-border bg-ivory/95 backdrop-blur-md`}
        style={{
          backgroundColor: hdr?.bgColor || undefined,
          color: hdr?.textColor || undefined,
        }}
      >
        <div className="store-container flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:h-20">
          <Link to="/" className="flex flex-col leading-none group">
            {hdr?.logoUrl ? (
              <img
                src={hdr.logoUrl}
                alt={brandName}
                style={{ height: `${hdr.logoHeightPx || 32}px` }}
                className="w-auto object-contain"
              />
            ) : (
              <>
                <span className="font-editorial text-xl uppercase tracking-[0.16em] text-foreground sm:text-2xl">
                  {brandName}
                </span>
                <span className="mt-0.5 text-[10px] tracking-[0.28em] text-gold uppercase">
                  SEREBRO 925
                </span>
              </>
            )}
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            <Link
              to="/"
              className="text-xs font-medium tracking-[0.16em] uppercase text-foreground/80 transition-colors hover:text-foreground [&.active]:text-foreground [&.active]:underline [&.active]:underline-offset-8"
            >
              {navHome}
            </Link>
            <Link
              to="/catalog"
              className="text-xs font-medium tracking-[0.16em] uppercase text-foreground/80 transition-colors hover:text-foreground [&.active]:text-foreground [&.active]:underline [&.active]:underline-offset-8"
            >
              {navCatalog}
            </Link>
            <Link
              to="/wishlist"
              className="text-xs font-medium tracking-[0.16em] uppercase text-foreground/80 transition-colors hover:text-foreground [&.active]:text-foreground [&.active]:underline [&.active]:underline-offset-8"
            >
              {navWishlist}
            </Link>
            {isStaff && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 text-xs font-semibold tracking-[0.16em] uppercase text-gold transition-colors hover:text-foreground"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {copy.nav.admin}
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {telegram.isTelegram && (
              <span className="hidden rounded-sm border border-gold/40 bg-gold/10 px-2 py-0.5 text-[10px] tracking-wider uppercase text-obsidian sm:inline-block">
                Telegram
              </span>
            )}

            <div
              role="group"
              aria-label="Language"
              className="flex items-center border border-border bg-card p-0.5 text-[11px] font-medium"
            >
              {(["uz", "ru", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-2 py-1 uppercase tracking-wider transition-colors ${
                    lang === code ? "bg-obsidian text-ivory" : "text-muted-foreground hover:text-obsidian"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <Link
              to="/wishlist"
              aria-label={copy.nav.wishlist}
              className="relative hidden h-10 w-10 items-center justify-center text-obsidian transition-colors hover:text-gold md:inline-flex"
            >
              <Heart className="h-5 w-5 stroke-[1.5]" />
              {wishlist.length > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-obsidian">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to="/account"
              aria-label={userEmail ? "Account" : "Sign in"}
              className="inline-flex h-10 items-center gap-1.5 border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:border-gold"
            >
              <User className="h-4 w-4 stroke-[1.6]" />
              <span className="hidden lg:inline max-w-[110px] truncate">
                {userEmail ? userEmail.split("@")[0] : lang === "ru" ? "Войти" : lang === "en" ? "Sign In" : "Kirish"}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={copy.nav.cart}
              className="store-btn-primary relative inline-flex h-10 items-center gap-2 px-3.5 text-xs font-medium tracking-[0.14em] uppercase"
            >
              <ShoppingBag className="h-4 w-4 stroke-[1.6]" />
              <span className="hidden sm:inline">{copy.nav.cart}</span>
              {cartCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-obsidian">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-border bg-ivory/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-5 pt-2 text-[10px] tracking-wider uppercase">
          <Link
            to="/"
            className={`flex flex-col items-center gap-1 py-1 ${
              pathname === "/" ? "text-obsidian font-semibold" : "text-muted-foreground"
            }`}
          >
            <Home className="h-5 w-5 stroke-[1.6]" />
            <span>{copy.nav.home}</span>
          </Link>
          <Link
            to="/catalog"
            className={`flex flex-col items-center gap-1 py-1 ${
              pathname.startsWith("/catalog") ? "text-obsidian font-semibold" : "text-muted-foreground"
            }`}
          >
            <LayoutGrid className="h-5 w-5 stroke-[1.6]" />
            <span>{copy.nav.catalog}</span>
          </Link>
          <Link
            to="/wishlist"
            className={`relative flex flex-col items-center gap-1 py-1 ${
              pathname.startsWith("/wishlist") ? "text-obsidian font-semibold" : "text-muted-foreground"
            }`}
          >
            <Heart className="h-5 w-5 stroke-[1.6]" />
            <span>{copy.nav.wishlist}</span>
            {wishlist.length > 0 && (
              <span className="absolute right-4 top-0.5 h-2 w-2 rounded-full bg-gold" />
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex flex-col items-center gap-1 py-1 text-muted-foreground"
          >
            <ShoppingBag className="h-5 w-5 stroke-[1.6]" />
            <span>{copy.nav.cart}</span>
            {cartCount > 0 && (
              <span className="absolute right-4 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-obsidian">
                {cartCount}
              </span>
            )}
          </button>
          <Link
            to={isStaff ? "/admin" : "/account"}
            className="flex flex-col items-center gap-1 py-1 text-muted-foreground"
          >
            {isStaff ? <ShieldCheck className="h-5 w-5 stroke-[1.6]" /> : <User className="h-5 w-5 stroke-[1.6]" />}
            <span>{isStaff ? copy.nav.admin : lang === "ru" ? "Аккаунт" : lang === "en" ? "Account" : "Hisob"}</span>
          </Link>
        </div>
      </nav>
    </>
  );
}