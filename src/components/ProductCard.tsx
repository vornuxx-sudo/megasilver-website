import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, Check, Heart, ShoppingBag, Star } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { formatUZS, getMetalLabel, resolveProductImageUrl } from "@/lib/format";
import { getLocalizedProductName } from "@/lib/cms-defaults";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";

const TEXT = {
  uz: { inStock: "Mavjud", left: (n: number) => `Faqat ${n} ta qoldi`, off: "chegirma", size: "O'lcham", pcs: "dona" },
  ru: { inStock: "В наличии", left: (n: number) => `Осталось ${n}`, off: "скидка", size: "Размер", pcs: "шт." },
  en: { inStock: "In stock", left: (n: number) => `Only ${n} left`, off: "off", size: "Size", pcs: "pcs" },
} as const;

/** Placeholder star rating (4.0 – 4.9) derived from the product's popularity score until real reviews exist. */
export function placeholderRating(product: Pick<Product, "popularity_score">) {
  return 4 + (Math.abs(Math.round(product.popularity_score)) % 10) / 10;
}

export function Stars({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span className={`inline-flex gap-0.5 ${className}`} role="img" aria-label={`${value.toFixed(1)} / 5`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span key={i} className="relative inline-block h-3 w-3">
            <Star className="absolute inset-0 h-3 w-3 text-muted-foreground/50" strokeWidth={1.5} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className="h-3 w-3 fill-foreground text-foreground" strokeWidth={1.5} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { lang, addToCart, toggleWishlist, isWishlisted, setCartOpen } = useStore();
  const copy = t(lang);
  const tx = TEXT[lang];
  const wishlisted = isWishlisted(product.id);
  const firstImg = product.images[0];
  const imageUrl = firstImg
    ? resolveProductImageUrl(firstImg.url, firstImg.storage_path)
    : "/images/catalog/prod-ring-silver.jpg";
  const name = getLocalizedProductName(product, lang);
  const outOfStock = !product.is_available || product.stock_quantity <= 0;
  const low = !outOfStock && product.stock_quantity <= 3;
  const [size, setSize] = useState<string | null>(product.available_sizes[0] ?? null);
  const rating = placeholderRating(product);
  const off =
    product.original_price_uzs && product.original_price_uzs > product.price_uzs
      ? Math.round((1 - product.price_uzs / product.original_price_uzs) * 100)
      : 0;

  const add = () => {
    if (outOfStock) return;
    addToCart(product, size, 1);
    toast.success(`${name} — ${copy.product.addedToast}`);
    setCartOpen(true);
  };

  return (
    <article className="retail-product group flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground transition-[border-color,box-shadow] duration-300 hover:border-foreground/30 hover:shadow-[0_24px_50px_-28px_rgba(0,0,0,0.6)]">
      <div className="relative aspect-[16/11] overflow-hidden bg-secondary">
        <Link to="/product/$slug" params={{ slug: product.slug }} className="block h-full w-full" aria-label={name}>
          <img
            src={imageUrl}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>
        {product.badges[0] && (
          <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-semibold sm:left-2.5 sm:top-2.5 sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-[11px] text-white backdrop-blur">
            {product.badges[0]}
          </span>
        )}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={copy.nav.wishlist}
          aria-pressed={wishlisted}
          className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-md sm:right-2.5 sm:top-2.5 sm:h-9 sm:w-9 sm:rounded-lg bg-black/70 text-white backdrop-blur transition-transform hover:scale-105"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-white" : ""}`} strokeWidth={1.8} />
        </button>
      </div>

      <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-2 sm:px-3.5 sm:pb-3 sm:pt-3">
        <p className="truncate text-[11px] text-muted-foreground sm:text-xs">{getMetalLabel(product.metal_type, lang)}</p>
        <Link
          to="/product/$slug"
          params={{ slug: product.slug }}
          className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug text-foreground hover:underline sm:mt-1 sm:text-[15px]"
        >
          {name}
        </Link>

        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground sm:mt-2 sm:gap-2 sm:text-xs">
          <Stars value={rating} />
          <span className="tabular-nums">{rating.toFixed(1)}</span>
        </div>

        <div className="mt-1.5 flex items-baseline gap-x-2 overflow-hidden whitespace-nowrap sm:mt-2">
          <span className="text-[14px] font-bold tabular-nums text-foreground sm:text-base">{formatUZS(product.price_uzs, lang)}</span>
          {off > 0 && (
            <>
              <span className="text-[11px] text-muted-foreground line-through sm:text-sm">{formatUZS(product.original_price_uzs!, lang)}</span>
              <span className="text-[11px] font-semibold text-emerald-500">-{off}%</span>
            </>
          )}
        </div>

        {product.available_sizes.length > 0 && (
          <div className="mt-1.5 sm:mt-2">
            <div className="mt-1.5 flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] sm:mt-2" role="group" aria-label={tx.size}>
              {product.available_sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={outOfStock}
                  onClick={() => setSize(s)}
                  aria-pressed={size === s}
                  className={`h-8 min-w-9 shrink-0 rounded-md border px-2.5 text-xs transition-colors disabled:cursor-not-allowed disabled:line-through disabled:opacity-40 ${
                    size === s ? "border-foreground text-foreground ring-1 ring-foreground" : "border-border text-foreground/80 hover:border-foreground/50"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className={`mt-2 mb-2.5 items-center gap-1 text-[11px] sm:mt-2 sm:mb-2 sm:gap-1.5 sm:text-xs ${outOfStock || low ? "flex" : "hidden"}  ${outOfStock ? "text-destructive" : low ? "text-orange-500" : "text-emerald-500"}`}>
          {outOfStock ? (
            copy.product.outOfStock
          ) : low ? (
            <>
              <AlertTriangle className="h-3.5 w-3.5" />
              {tx.left(product.stock_quantity)}
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5" />
              {tx.inStock}
              <span className="hidden text-muted-foreground sm:inline">· {product.stock_quantity} {tx.pcs}</span>
            </>
          )}
        </p>

        <div className="mt-auto pt-2.5">
        <button
          type="button"
          onClick={add}
          disabled={outOfStock}
          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-foreground text-xs font-semibold sm:h-10 sm:gap-2 sm:rounded-xl sm:text-sm text-background transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          {copy.product.addToCart}
        </button>
        </div>
      </div>
    </article>
  );
}
