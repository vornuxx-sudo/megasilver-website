import { Link, useRouterState } from "@tanstack/react-router";
import { Heart, Home, LayoutGrid, ShieldCheck, ShoppingBag } from "lucide-react";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";

export function Header() {
  const { lang, setLang, cartCount, wishlist, setCartOpen, telegram } = useStore();
  const copy = t(lang);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <div className="section-obsidian border-b border-ivory/10 px-4 py-2 text-center text-[11px] tracking-[0.18em] uppercase text-silver">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-2">
          <span className="hidden sm:inline text-gold">+998 97 612 77 72</span>
          <p className="mx-auto truncate">{copy.announcement}</p>
          <span className="hidden sm:inline text-silver">@mega_silver_uz</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-ivory/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-20">
          <Link to="/" className="flex flex-col leading-none group">
            <span className="font-editorial text-xl tracking-[0.16em] text-obsidian sm:text-2xl">
              MEGA SILVER
            </span>
            <span className="mt-0.5 text-[10px] tracking-[0.28em] text-gold uppercase">
              SEREBRO 925
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            <Link
              to="/"
              className="text-xs font-medium tracking-[0.16em] uppercase text-obsidian/80 transition-colors hover:text-obsidian [&.active]:text-obsidian [&.active]:underline [&.active]:underline-offset-8"
            >
              {copy.nav.home}
            </Link>
            <Link
              to="/catalog"
              className="text-xs font-medium tracking-[0.16em] uppercase text-obsidian/80 transition-colors hover:text-obsidian [&.active]:text-obsidian [&.active]:underline [&.active]:underline-offset-8"
            >
              {copy.nav.catalog}
            </Link>
            <Link
              to="/wishlist"
              className="text-xs font-medium tracking-[0.16em] uppercase text-obsidian/80 transition-colors hover:text-obsidian [&.active]:text-obsidian [&.active]:underline [&.active]:underline-offset-8"
            >
              {copy.nav.wishlist}
            </Link>
            <Link
              to="/admin"
              className="text-xs font-medium tracking-[0.16em] uppercase text-muted-foreground transition-colors hover:text-obsidian"
            >
              {copy.nav.admin}
            </Link>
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
              <button
                type="button"
                onClick={() => setLang("uz")}
                className={`px-2 py-1 tracking-wider transition-colors ${
                  lang === "uz" ? "bg-obsidian text-ivory" : "text-muted-foreground hover:text-obsidian"
                }`}
              >
                UZ
              </button>
              <button
                type="button"
                onClick={() => setLang("ru")}
                className={`px-2 py-1 tracking-wider transition-colors ${
                  lang === "ru" ? "bg-obsidian text-ivory" : "text-muted-foreground hover:text-obsidian"
                }`}
              >
                RU
              </button>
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

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={copy.nav.cart}
              className="relative inline-flex h-10 items-center gap-2 border border-obsidian bg-obsidian px-3.5 text-xs font-medium tracking-[0.14em] uppercase text-ivory transition-colors hover:bg-charcoal"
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
            to="/admin"
            className="flex flex-col items-center gap-1 py-1 text-muted-foreground"
          >
            <ShieldCheck className="h-5 w-5 stroke-[1.6]" />
            <span>{copy.nav.admin}</span>
          </Link>
        </div>
      </nav>
    </>
  );
}