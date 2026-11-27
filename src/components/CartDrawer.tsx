import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";
import { formatUZS } from "@/lib/format";
import { validatePromoCode } from "@/lib/store.functions";
import { supabase } from "@/integrations/supabase/client";

export function CartDrawer() {
  const {
    lang,
    cart,
    subtotalUzs,
    appliedPromo,
    setAppliedPromo,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
  } = useStore();
  const copy = t(lang);
  const navigate = useNavigate();
  const checkPromo = useServerFn(validatePromoCode);
  const [promoInput, setPromoInput] = useState("");
  const [checkingPromo, setCheckingPromo] = useState(false);

  const discountUzs = appliedPromo ? Math.min(subtotalUzs, appliedPromo.discount_uzs) : 0;
  const totalUzs = Math.max(0, subtotalUzs - discountUzs);

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      toast.error(
        lang === "ru"
          ? "Войдите в аккаунт, чтобы применить промокод"
          : lang === "en"
            ? "Sign in to your account to apply a promo code"
            : "Promokod qo'llash uchun hisobingizga kiring"
      );
      return;
    }
    setCheckingPromo(true);
    try {
      const res = await checkPromo({
        data: { code: promoInput.trim(), subtotal_uzs: subtotalUzs },
      });
      if (res.valid && res.promo) {
        setAppliedPromo(res.promo);
        setPromoInput("");
        toast.success(`${res.promo.code} — -${formatUZS(res.promo.discount_uzs, lang)}`);
      } else {
        toast.error(res.error ?? "Promokod yaroqsiz");
      }
    } catch {
      toast.error("Promokodni tekshirishda xatolik");
    } finally {
      setCheckingPromo(false);
    }
  };

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side="right"
        data-lenis-prevent
        className="flex w-full flex-col bg-ivory p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="flex items-center gap-2.5 font-editorial text-2xl font-normal tracking-wide text-obsidian">
            <ShoppingBag className="h-5 w-5 text-gold stroke-[1.5]" />
            {copy.cart.title}
          </SheetTitle>
        </SheetHeader>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <ShoppingBag className="h-12 w-12 text-muted-foreground/40 stroke-[1.2]" />
            <p className="mt-4 font-editorial text-2xl text-obsidian">{copy.cart.emptyTitle}</p>
            <p className="mt-2 text-sm text-muted-foreground">{copy.cart.emptyDesc}</p>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                void navigate({ to: "/catalog" });
              }}
              className="mt-6 bg-obsidian px-6 py-3 text-xs font-medium tracking-[0.18em] uppercase text-ivory transition-colors hover:bg-charcoal"
            >
              {copy.cart.explore}
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <ul className="divide-y divide-border">
                {cart.map((item) => (
                  <li key={`${item.productId}-${item.size ?? "one"}`} className="flex gap-4 py-4">
                    <img
                      src={item.image}
                      alt={lang === "ru" ? item.name_ru : item.name_uz}
                      className="h-20 w-20 shrink-0 object-cover bg-secondary"
                    />
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-obsidian">
                            {lang === "ru" ? item.name_ru : item.name_uz}
                          </p>
                          {item.size && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {copy.cart.sizeLabel}: {item.size}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.size)}
                          aria-label="Remove item"
                          className="text-muted-foreground transition-colors hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center border border-border bg-card">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.productId, item.size, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center text-obsidian hover:bg-secondary"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-medium">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.productId, item.size, item.quantity + 1)}
                            disabled={item.quantity >= item.maxStock}
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center text-obsidian hover:bg-secondary disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-sm font-semibold text-obsidian">
                          {formatUZS(item.price_uzs * item.quantity, lang)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="safe-bottom border-t border-border bg-card px-6 py-5">
              {appliedPromo ? (
                <div className="mb-4 flex items-center justify-between border border-gold/40 bg-gold/10 px-3 py-2 text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-obsidian">
                    <Tag className="h-3.5 w-3.5 text-gold" />
                    {appliedPromo.code} (-{formatUZS(discountUzs, lang)})
                  </span>
                  <button
                    type="button"
                    onClick={() => setAppliedPromo(null)}
                    aria-label={copy.cart.removePromo}
                    className="text-muted-foreground hover:text-obsidian"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="mb-4 flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={copy.cart.promoPlaceholder}
                    className="flex-1 border border-border bg-ivory px-3 py-2 text-xs uppercase tracking-wider text-obsidian placeholder:normal-case placeholder:text-muted-foreground focus:border-gold focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={checkingPromo || !promoInput.trim()}
                    onClick={handleApplyPromo}
                    className="border border-obsidian px-4 py-2 text-xs font-medium tracking-wider uppercase text-obsidian transition-colors hover:bg-obsidian hover:text-ivory disabled:opacity-40"
                  >
                    {copy.cart.applyPromo}
                  </button>
                </div>
              )}

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>{copy.cart.subtotal}</span>
                  <span>{formatUZS(subtotalUzs, lang)}</span>
                </div>
                {discountUzs > 0 && (
                  <div className="flex justify-between text-gold">
                    <span>{copy.cart.discount}</span>
                    <span>-{formatUZS(discountUzs, lang)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-border pt-2.5 text-base font-semibold text-obsidian">
                  <span>{copy.cart.total}</span>
                  <span>{formatUZS(totalUzs, lang)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  void navigate({ to: "/checkout" });
                }}
                className="mt-4 w-full bg-obsidian py-3.5 text-xs font-medium tracking-[0.2em] uppercase text-ivory transition-colors hover:bg-charcoal"
              >
                {copy.cart.checkout}
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}