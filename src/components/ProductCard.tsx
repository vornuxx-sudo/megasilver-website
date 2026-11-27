import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { formatUZS, getMetalLabel, resolveProductImageUrl } from "@/lib/format";
import { getLocalizedProductName } from "@/lib/cms-defaults";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";

export function ProductCard({ product }: { product: Product }) {
  const { lang, addToCart, toggleWishlist, isWishlisted } = useStore();
  const copy = t(lang);
  const wishlisted = isWishlisted(product.id);
  const firstImg = product.images[0];
  const imageUrl = firstImg
    ? resolveProductImageUrl(firstImg.url, firstImg.storage_path)
    : "/images/catalog/prod-ring-silver.jpg";
  const name = getLocalizedProductName(product, lang);
  const outOfStock = !product.is_available || product.stock_quantity <= 0;

  const handleQuickAdd = () => {
    if (outOfStock) return;
    const defaultSize = product.available_sizes[0] ?? null;
    addToCart(product, defaultSize, 1);
    toast.success(`${name} — ${copy.product.addedToast}`);
  };

  return (
    <article className="group flex flex-col bg-card border border-border/70 transition-colors duration-300 hover:border-gold/60">
      <div className="relative aspect-square overflow-hidden bg-secondary">
        <Link to="/product/$slug" params={{ slug: product.slug }} className="block h-full w-full">
          <img
            src={imageUrl}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {product.badges.length > 0 && (
          <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1">
            {product.badges.slice(0, 2).map((badge) => (
              <span
                key={badge}
                className="bg-obsidian/85 px-2 py-0.5 text-[10px] tracking-[0.14em] uppercase text-ivory"
              >
                {badge}
              </span>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={copy.nav.wishlist}
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center bg-ivory/90 text-obsidian transition-colors hover:bg-ivory"
        >
          <Heart
            className={`h-4 w-4 stroke-[1.6] ${wishlisted ? "fill-gold text-gold" : "text-obsidian"}`}
          />
        </button>

        {!outOfStock && (
          <button
            type="button"
            onClick={handleQuickAdd}
            className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 bg-obsidian/92 py-2.5 text-[11px] font-medium tracking-[0.16em] uppercase text-ivory opacity-0 transition-all duration-300 group-hover:opacity-100 focus:opacity-100"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {copy.product.addToCart}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
        <div>
          <p className="text-[10px] tracking-[0.16em] uppercase text-muted-foreground">
            {getMetalLabel(product.metal_type, lang)}
          </p>
          <Link
            to="/product/$slug"
            params={{ slug: product.slug }}
            className="mt-1 block font-editorial text-lg leading-snug text-obsidian transition-colors hover:text-gold sm:text-xl"
          >
            {name}
          </Link>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-obsidian sm:text-base">
              {formatUZS(product.price_uzs, lang)}
            </span>
            {product.original_price_uzs && product.original_price_uzs > product.price_uzs && (
              <span className="text-xs text-muted-foreground line-through">
                {formatUZS(product.original_price_uzs, lang)}
              </span>
            )}
          </div>
          {outOfStock && (
            <span className="text-[10px] tracking-wider uppercase text-destructive">
              {copy.product.outOfStock}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}