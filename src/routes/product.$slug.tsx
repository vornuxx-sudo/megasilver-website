import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "framer-motion";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft, Check, Heart, RefreshCw, ShieldCheck, ShoppingBag, ZoomIn, X } from "lucide-react";
import { toast } from "sonner";
import { getProductBySlug } from "@/lib/store.functions";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";
import { formatUZS, getMetalLabel, resolveProductImageUrl } from "@/lib/format";
import { getLocalizedProductDesc, getLocalizedProductName } from "@/lib/cms-defaults";
import { ProductCard, Stars, placeholderRating } from "@/components/ProductCard";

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

/** Price that counts up to its value, like a rolling counter. */
function RollingPrice({ value, lang }: { value: number; lang: Parameters<typeof formatUZS>[1] }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => formatUZS(Math.round(v), lang));
  useEffect(() => {
    const a = animate(mv, value, { duration: 0.9, ease: [0.22, 1, 0.36, 1] });
    return () => a.stop();
  }, [value, mv]);
  return <motion.span>{text}</motion.span>;
}

/** Little hearts that burst out when a piece is added to the wishlist. */
function HeartBurst({ show }: { show: number }) {
  return (
    <AnimatePresence>
      {show > 0 &&
        Array.from({ length: 6 }).map((_, i) => {
          const ang = (i / 6) * Math.PI * 2;
          return (
            <motion.span
              key={`${show}-${i}`}
              aria-hidden
              initial={{ opacity: 1, x: 0, y: 0, scale: 0.4 }}
              animate={{ opacity: 0, x: Math.cos(ang) * 34, y: Math.sin(ang) * 34, scale: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="pointer-events-none absolute left-1/2 top-1/2 -ml-1.5 -mt-1.5 text-[#d3d7de]"
            >
              <Heart className="h-3 w-3 fill-current" />
            </motion.span>
          );
        })}
    </AnimatePresence>
  );
}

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
  const [burst, setBurst] = useState(0);
  const [added, setAdded] = useState(false);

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
        <h1 className="font-editorial text-4xl text-foreground">404</h1>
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
  const rating = placeholderRating(product);

  const handleAdd = () => {
    if (outOfStock) return;
    if (product.available_sizes.length > 0 && !selectedSize) {
      toast.error(copy.product.sizeRequired);
      return;
    }
    addToCart(product, selectedSize, 1);
    toast.success(`${name} - ${copy.product.addedToast}`);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
    setCartOpen(true);
  };

  return (
    <div className="section-ivory pb-24 pt-6 sm:py-12">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {copy.nav.catalog}
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Gallery */}
          <div>
            <div className="relative aspect-square overflow-hidden rounded-[32px] border border-white/10 bg-[radial-gradient(closest-side,rgba(211,215,222,0.22),rgba(45,55,75,0.9)_75%)]">
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none truncate text-center font-editorial text-[22vw] font-semibold uppercase leading-none text-white/[0.06] lg:text-[9rem]"
              >
                {name.split(" ")[0]}
              </span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={activeImg}
                  src={activeImg}
                  alt={name}
                  initial={{ opacity: 0, scale: 0.92, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.45, y: { duration: 5, repeat: Infinity, ease: "easeInOut" } }}
                  className="absolute inset-[7%] h-[86%] w-[86%] rounded-[24px] object-cover shadow-[0_40px_60px_-25px_rgba(0,0,0,0.9)]"
                />
              </AnimatePresence>
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom image"
                className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 text-foreground hover:bg-background"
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
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border ${
                      idx === activeIdx ? "border-foreground" : "border-border opacity-70 hover:opacity-100"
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
            <p className="text-xs text-muted-foreground">Mega Silver · {getMetalLabel(product.metal_type, lang)}</p>
            <h1 className="mt-2 font-editorial text-3xl font-normal leading-tight text-foreground sm:text-5xl">{name}</h1>

            <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Stars value={rating} />
              <span className="tabular-nums">{rating.toFixed(1)}</span>
            </div>

            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="text-3xl font-bold text-foreground">
                <RollingPrice value={product.price_uzs} lang={lang} />
              </p>
              {product.original_price_uzs && product.original_price_uzs > product.price_uzs && (
                <>
                  <p className="text-base text-muted-foreground line-through">{formatUZS(product.original_price_uzs, lang)}</p>
                  <p className="text-sm font-semibold text-emerald-500">
                    {Math.round((1 - product.price_uzs / product.original_price_uzs) * 100)}%
                  </p>
                </>
              )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">{desc}</p>

            {product.available_sizes.length > 0 && (
              <div className="mt-7">
                <p className="text-xs text-muted-foreground">
                  {copy.product.selectSize}: <span className="text-foreground">{selectedSize ?? "-"}</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.available_sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={selectedSize === size}
                      className={`h-10 min-w-12 rounded-lg border px-3.5 text-sm transition-colors ${
                        selectedSize === size ? "border-foreground text-foreground ring-1 ring-foreground" : "border-border text-foreground/80 hover:border-foreground/50"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className={`mt-4 flex items-center gap-1.5 text-sm ${outOfStock ? "text-destructive" : product.stock_quantity <= 3 ? "text-orange-500" : "text-emerald-500"}`}>
              {outOfStock ? (
                copy.product.outOfStock
              ) : (
                <>
                  {product.stock_quantity <= 3 ? <AlertTriangle className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                  {copy.product.stock}: {product.stock_quantity} {copy.product.pcs}
                </>
              )}
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAdd}
                className="flex h-13 flex-1 items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-foreground text-sm font-semibold text-background transition-transform active:scale-[0.98] disabled:opacity-40"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={added ? "ok" : "add"}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-center gap-2.5"
                  >
                    {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                    {outOfStock ? copy.product.outOfStock : copy.product.addToCart}
                  </motion.span>
                </AnimatePresence>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!wishlisted) setBurst((n) => n + 1);
                  toggleWishlist(product.id);
                }}
                aria-label={copy.nav.wishlist}
                className="relative flex h-13 w-13 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:border-foreground/50"
              >
                <Heart className={`h-5 w-5 stroke-[1.6] ${wishlisted ? "fill-foreground" : ""}`} />
                <HeartBurst show={burst} />
              </button>
            </div>

            {/* Specs */}
            <dl className="mt-8 divide-y divide-border border-y border-border text-sm">
              <div className="flex justify-between py-3">
                <dt className="text-muted-foreground">{copy.product.metal}</dt>
                <dd className="font-medium text-foreground">{getMetalLabel(product.metal_type, lang)}</dd>
              </div>
              {product.weight_grams !== null && (
                <div className="flex justify-between py-3">
                  <dt className="text-muted-foreground">{copy.product.weight}</dt>
                  <dd className="font-medium text-foreground">
                    {product.weight_grams} {copy.product.grams}
                  </dd>
                </div>
              )}
              {product.hallmark_info && (
                <div className="flex justify-between py-3">
                  <dt className="text-muted-foreground">{copy.product.hallmark}</dt>
                  <dd className="font-medium text-foreground">{product.hallmark_info}</dd>
                </div>
              )}
              <div className="flex justify-between py-3">
                <dt className="text-muted-foreground">{copy.product.sku}</dt>
                <dd className="font-medium text-foreground">{product.sku}</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-muted-foreground">{copy.product.stock}</dt>
                <dd className="flex items-center gap-1.5 font-medium text-foreground">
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
                  <p className="font-semibold uppercase tracking-wider text-foreground">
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
                  <span className="font-semibold uppercase tracking-wider text-foreground">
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
            <h2 className="font-editorial text-3xl font-normal text-foreground">
              {copy.product.related}
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {data.related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Phones: price + add button stay reachable above the bottom dock. */}
      <div className="fixed inset-x-3 bottom-[84px] z-30 flex items-center gap-3 rounded-full border border-border bg-card/95 py-2 pl-5 pr-2 shadow-lg backdrop-blur lg:hidden">
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{formatUZS(product.price_uzs, lang)}</span>
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAdd}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background disabled:opacity-40"
        >
          <ShoppingBag className="h-4 w-4" />
          {outOfStock ? copy.product.outOfStock : copy.product.addToCart}
        </button>
      </div>

      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-background text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
          <img src={activeImg} alt={name} className="max-h-[90vh] max-w-[92vw] object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}