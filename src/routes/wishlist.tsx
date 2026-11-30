import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Trash2 } from "lucide-react";
import { storefrontQueryOptions } from "./index";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";
import { ProductCard } from "@/components/ProductCard";
import { formatUZS } from "@/lib/format";

export const Route = createFileRoute("/wishlist")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQueryOptions),
  head: () => ({
    meta: [
      { title: "Sevimlilar | Mega Silver — SEREBRO 925" },
      { name: "description", content: "Your saved 925 sterling silver pieces from Mega Silver." },
      { property: "og:title", content: "Sevimlilar | Mega Silver — SEREBRO 925" },
      { property: "og:description", content: "Your saved 925 sterling silver pieces from Mega Silver." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WishlistPage,
});

const TEXT = {
  uz: { items: "ta buyum", total: "Jami qiymat", clear: "Hammasini o'chirish", more: "Sizga yoqishi mumkin" },
  ru: { items: "изделий", total: "Общая стоимость", clear: "Очистить всё", more: "Вам может понравиться" },
  en: { items: "saved pieces", total: "Total value", clear: "Clear all", more: "You may also like" },
} as const;

const grid = "grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4";

function WishlistPage() {
  const { data } = useSuspenseQuery(storefrontQueryOptions);
  const { lang, wishlist, toggleWishlist } = useStore();
  const copy = t(lang);
  const tx = TEXT[lang];

  const saved = data.products.filter((p) => wishlist.includes(p.id));
  const total = saved.reduce((sum, p) => sum + p.price_uzs, 0);
  const suggestions = data.products
    .filter((p) => !wishlist.includes(p.id) && p.is_available)
    .sort((a, b) => b.popularity_score - a.popularity_score)
    .slice(0, 4);

  return (
    <div className="section-ivory pb-24 pt-8 sm:py-14">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
        <header className="flex flex-wrap items-end justify-between gap-4 rounded-[28px] border border-border bg-[radial-gradient(ellipse_at_20%_0%,rgba(255,255,255,0.10),transparent_60%)] px-6 py-8 sm:px-10 sm:py-12">
          <div>
            <h1 className="font-editorial text-4xl font-normal text-foreground sm:text-6xl">{copy.wishlist.title}</h1>
            {saved.length > 0 && (
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                <span className="font-semibold text-foreground">{saved.length}</span> {tx.items} · {tx.total}{" "}
                <span className="font-semibold text-foreground">{formatUZS(total, lang)}</span>
              </p>
            )}
          </div>
          {saved.length > 0 && (
            <button
              type="button"
              onClick={() => saved.forEach((p) => toggleWishlist(p.id))}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-sm text-foreground hover:border-gold"
            >
              <Trash2 className="h-4 w-4" />
              {tx.clear}
            </button>
          )}
        </header>

        {saved.length === 0 ? (
          <div className="mt-8 rounded-[28px] border border-border bg-card py-16 text-center">
            <Heart className="mx-auto h-12 w-12 stroke-[1.3] text-muted-foreground/40" />
            <p className="mt-4 font-editorial text-2xl text-foreground">{copy.wishlist.empty}</p>
            <Link
              to="/catalog"
              className="mt-6 inline-block rounded-full bg-foreground px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-background"
            >
              {copy.cart.explore}
            </Link>
          </div>
        ) : (
          <motion.div layout className={`mt-6 ${grid}`}>
            <AnimatePresence mode="popLayout" initial={false}>
              {saved.map((p) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="flex [&>article]:w-full"
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {suggestions.length > 0 && (
          <section className="mt-16 border-t border-border pt-10">
            <h2 className="font-editorial text-3xl font-normal text-foreground">{tx.more}</h2>
            <div className={`mt-6 ${grid}`}>
              {suggestions.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
