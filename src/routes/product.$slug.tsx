import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, Heart, RefreshCw, ShieldCheck, ShoppingBag, ZoomIn, X } from "lucide-react";
import { toast } from "sonner";
import { getProductBySlug } from "@/lib/store.functions";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";
import { formatUZS, getMetalLabel, resolveProductImageUrl } from "@/lib/format";
import { getLocalizedProductDesc, getLocalizedProductName } from "@/lib/cms-defaults";
import { ProductCard } from "@/components/ProductCard";

const productQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["product", slug],
    queryFn: () => getProductBySlug({ data: { slug } }),
  });

export const Route = createFileRoute("/product/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(productQueryOptions(params.slug)),
  head: ({ loaderData }) => {
    const p = loaderData?.product;
    const title = p ? `${p.name_uz} | Mega Silver 925` : "Mahsulot | Mega Silver 925";
    const desc = p?.description_uz || "925 sterling silver jewelry from Mega Silver | SEREBRO 925.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(productQueryOptions(slug));
  const navigate = useNavigate();
  const { lang, addToCart, toggleWishlist, isWishlisted, trackViewed, setCartOpen, telegram } =
    useStore();
  const copy = t(lang);

  const product = data.product;
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    if (!product) return;
    trackViewed(product.id);
    setActiveIdx(0);
    setSelectedSize(product.available_sizes[0] ?? null);
  }, [product, trackViewed]);

  useEffect(() => {
    telegram.setBackButton(true, () => void navigate({ to: "/catalog" }));
    return () => telegram.setBackButton(false);
  }, [telegram, navigate]);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-24 text-center">
        <h1 className="font-editorial text-4xl text-obsidian">404</h1>
        <Link
          to="/catalog"
          className="mt-6 inline-block bg-obsidian px-6 py-3 text-xs uppercase tracking-[0.18em] text-ivory"
        >
          {copy.cart.explore}
        </Link>
      </div>
    );
  }

  const images =
    product.images.length > 0
      ? product.images.map((i) => resolveProductImageUrl(i.url, i.storage_path))
      : ["/images/catalog/prod-ring-silver.jpg"];
  const activeImg = images[activeIdx] ?? images[0]!;
  const name = getLocalizedProductName(product, lang);
  const desc = getLocalizedProductDesc(product, lang);
  const care = lang === "ru" ? product.care_instructions_ru : product.care_instructions_uz;
  const outOfStock = !product.is_available || product.stock_quantity <= 0;
  const wishlisted = isWishlisted(product.id);

  const handleAdd = () => {
    if (outOfStock) return;
    if (product.available_sizes.length > 0 && !selectedSize) {
      toast.error(copy.product.sizeRequired);
      return;
    }
    addToCart(product, selectedSize, 1);
    toast.success(`${name} — ${copy.product.addedToast}`);
    setCartOpen(true);
  };

  return (
    <div className="section-ivory pb-24 pt-6 sm:py-12">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-muted-foreground hover:text-obsidian"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {copy.nav.catalog}
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Gallery */}
          <div>
            <div className="relative aspect-square overflow-hidden border border-border bg-secondary">
              <img
                src={activeImg}
                alt={name}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom image"
                className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center bg-ivory/90 text-obsidian hover:bg-ivory"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                {images.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`h-20 w-20 shrink-0 overflow-hidden border ${
                      idx === activeIdx ? "border-obsidian" : "border-border opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <div className="flex flex-wrap gap-2">
              {product.badges.map((badge) => (
                <span
                  key={badge}
                  className="bg-obsidian px-2.5 py-1 text-[10px] tracking-[0.16em] uppercase text-ivory"
                >
                  {badge}
                </span>
              ))}
            </div>

            <h1 className="mt-4 font-editorial text-3xl font-normal leading-tight text-obsidian sm:text-5xl">
              {name}
            </h1>

            <div className="mt-5 flex items-baseline gap-3">
              <p className="text-2xl font-semibold text-obsidian">
                {formatUZS(product.price_uzs, lang)}
              </p>
              {product.original_price_uzs && product.original_price_uzs > product.price_uzs && (
                <p className="text-base text-muted-foreground line-through">
                  {formatUZS(product.original_price_uzs, lang)}
                </p>
              )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">{desc}</p>

            {product.available_sizes.length > 0 && (
              <div className="mt-7">
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-obsidian">
                  {copy.product.selectSize}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.available_sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-12 border px-3.5 py-2 text-xs font-medium transition-colors ${
                        selectedSize === size
                          ? "border-obsidian bg-obsidian text-ivory"
                          : "border-border bg-card text-obsidian hover:border-gold"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 flex gap-3">
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAdd}
                className="flex flex-1 items-center justify-center gap-2.5 bg-obsidian py-4 text-xs font-semibold tracking-[0.2em] uppercase text-ivory transition-colors hover:bg-charcoal disabled:opacity-40"
              >
                <ShoppingBag className="h-4 w-4" />
                {outOfStock ? copy.product.outOfStock : copy.product.addToCart}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={copy.nav.wishlist}
                className="flex h-13 w-13 items-center justify-center border border-obsidian bg-card text-obsidian hover:border-gold"
              >
                <Heart
                  className={`h-5 w-5 stroke-[1.6] ${wishlisted ? "fill-gold text-gold" : ""}`}
                />
              </button>
            </div>

            {/* Specs */}
            <dl className="mt-8 divide-y divide-border border-y border-border text-sm">
              <div className="flex justify-between py-3">
                <dt className="text-muted-foreground">{copy.product.metal}</dt>
                <dd className="font-medium text-obsidian">{getMetalLabel(product.metal_type, lang)}</dd>
              </div>
              {product.weight_grams !== null && (
                <div className="flex justify-between py-3">
                  <dt className="text-muted-foreground">{copy.product.weight}</dt>
                  <dd className="font-medium text-obsidian">
                    {product.weight_grams} {copy.product.grams}
                  </dd>
                </div>
              )}
              {product.hallmark_info && (
                <div className="flex justify-between py-3">
                  <dt className="text-muted-foreground">{copy.product.hallmark}</dt>
                  <dd className="font-medium text-obsidian">{product.hallmark_info}</dd>
                </div>
              )}
              <div className="flex justify-between py-3">
                <dt className="text-muted-foreground">{copy.product.sku}</dt>
                <dd className="font-medium text-obsidian">{product.sku}</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-muted-foreground">{copy.product.stock}</dt>
                <dd className="flex items-center gap-1.5 font-medium text-obsidian">
                  {!outOfStock ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-gold" />
                      {product.stock_quantity} {copy.product.pcs}
                    </>
                  ) : (
                    <span className="text-destructive">{copy.product.outOfStock}</span>
                  )}
                </dd>
              </div>
            </dl>

            {care && (
              <div className="mt-6 flex gap-3 border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <div>
                  <p className="font-semibold uppercase tracking-wider text-obsidian">
                    {copy.product.care}
                  </p>
                  <p className="mt-1">{care}</p>
                </div>
              </div>
            )}

            {product.exchange_eligible && (
              <div className="mt-3 flex gap-3 border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground">
                <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <p>
                  <span className="font-semibold uppercase tracking-wider text-obsidian">
                    {copy.product.exchange}:{" "}
                  </span>
                  {lang === "ru"
                    ? "Доступен обмен старого серебра 925 пробы."
                    : "Eski 925 probali kumushni almashtirish imkoniyati mavjud."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {data.related.length > 0 && (
          <section className="mt-20 border-t border-border pt-12">
            <h2 className="font-editorial text-3xl font-normal text-obsidian">
              {copy.product.related}
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {data.related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/92 p-4"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center bg-ivory text-obsidian"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={activeImg}
            alt={name}
            className="max-h-[90vh] max-w-[92vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}