import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpDown, Search, SlidersHorizontal, X } from "lucide-react";
import { storefrontQueryOptions } from "./index";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";
import { ProductCard } from "@/components/ProductCard";
import type { MetalType } from "@/lib/types";
import { getMetalLabel } from "@/lib/format";
import { getLocalizedCategoryName } from "@/lib/cms-defaults";

interface CatalogSearch {
  category?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "popular";
}

export const Route = createFileRoute("/catalog")({
  validateSearch: (search: Record<string, unknown>): CatalogSearch => {
    const res: CatalogSearch = {};
    if (typeof search["category"] === "string") res.category = search["category"];
    if (
      search["sort"] === "newest" ||
      search["sort"] === "price_asc" ||
      search["sort"] === "price_desc" ||
      search["sort"] === "popular"
    ) {
      res.sort = search["sort"];
    }
    return res;
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQueryOptions),
  head: () => ({
    meta: [
      { title: "Katalog | Mega Silver — SEREBRO 925" },
      {
        name: "description",
        content: "Browse 925 sterling silver rings, bracelets, earrings, sets, chains, and luxury gift boxes.",
      },
      { property: "og:title", content: "Katalog | Mega Silver — SEREBRO 925" },
      {
        property: "og:description",
        content: "Filter and discover 925 sterling silver and gold-tone jewelry from Mega Silver.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CatalogPage,
});

const METAL_OPTIONS: MetalType[] = [
  "925_sterling_silver",
  "gold_tone_925_silver",
  "gold_plated_925_silver",
];

const TEXT = {
  uz: { filters: "Filtrlar", clear: "Hammasini tozalash", active: "Faol filtrlar", inStock: "Mavjud", from: "dan", to: "gacha", sort: "Saralash" },
  ru: { filters: "Фильтры", clear: "Сбросить всё", active: "Активные фильтры", inStock: "В наличии", from: "от", to: "до", sort: "Сортировка" },
  en: { filters: "Filters", clear: "Clear all", active: "Active filters", inStock: "In stock", from: "from", to: "to", sort: "Sort" },
} as const;

const pill = "shrink-0 rounded-full border px-4 py-2 text-xs font-medium tracking-[0.1em] uppercase transition-colors";
const on = "border-foreground bg-foreground text-background";
const off = "border-border bg-card text-foreground hover:border-gold";
const field =
  "mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none";
const label = "block text-[11px] font-medium uppercase tracking-wider text-muted-foreground";

function CatalogPage() {
  const { data } = useSuspenseQuery(storefrontQueryOptions);
  const searchParams = Route.useSearch();
  const { lang, recentlyViewed } = useStore();
  const copy = t(lang);
  const tx = TEXT[lang];

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.category ?? "all");
  const [selectedMetal, setSelectedMetal] = useState<string>("all");
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc" | "popular">(
    searchParams.sort ?? "newest"
  );
  const [filtersOpen, setFiltersOpen] = useState(false);

  const allSizes = useMemo(() => {
    const set = new Set<string>();
    for (const p of data.products) for (const s of p.available_sizes) set.add(s);
    return Array.from(set);
  }, [data.products]);

  const catCount = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of data.products) {
      const k = p.category_id ?? "";
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    return m;
  }, [data.products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;
    const catId =
      selectedCategory === "all"
        ? null
        : data.categories.find((c) => c.slug === selectedCategory)?.id ?? null;

    const list = data.products.filter((p) => {
      if (catId && p.category_id !== catId) return false;
      if (selectedMetal !== "all" && p.metal_type !== selectedMetal) return false;
      if (selectedSize !== "all" && !p.available_sizes.includes(selectedSize)) return false;
      if (inStockOnly && (!p.is_available || p.stock_quantity <= 0)) return false;
      if (min !== null && !Number.isNaN(min) && p.price_uzs < min) return false;
      if (max !== null && !Number.isNaN(max) && p.price_uzs > max) return false;
      if (q) {
        const haystack =
          `${p.name_uz} ${p.name_ru} ${p.name_en ?? ""} ${p.description_uz} ${p.description_ru} ${p.description_en ?? ""} ${p.sku}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price_asc") return a.price_uzs - b.price_uzs;
      if (sortBy === "price_desc") return b.price_uzs - a.price_uzs;
      if (sortBy === "popular") return b.popularity_score - a.popularity_score;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [data.products, data.categories, query, selectedCategory, selectedMetal, selectedSize, inStockOnly, minPrice, maxPrice, sortBy]);

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => data.products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, data.products]
  );

  const resetFilters = () => {
    setQuery("");
    setSelectedCategory("all");
    setSelectedMetal("all");
    setSelectedSize("all");
    setInStockOnly(false);
    setMinPrice("");
    setMaxPrice("");
    setSortBy("newest");
  };

  // One removable chip per active filter.
  const chips: { key: string; text: string; clear: () => void }[] = [];
  if (query.trim()) chips.push({ key: "q", text: `"${query.trim()}"`, clear: () => setQuery("") });
  if (selectedMetal !== "all")
    chips.push({ key: "m", text: getMetalLabel(selectedMetal as MetalType, lang), clear: () => setSelectedMetal("all") });
  if (selectedSize !== "all")
    chips.push({ key: "s", text: `${copy.catalog.size}: ${selectedSize}`, clear: () => setSelectedSize("all") });
  if (inStockOnly) chips.push({ key: "i", text: tx.inStock, clear: () => setInStockOnly(false) });
  if (minPrice) chips.push({ key: "min", text: `${tx.from} ${Number(minPrice).toLocaleString()}`, clear: () => setMinPrice("") });
  if (maxPrice) chips.push({ key: "max", text: `${tx.to} ${Number(maxPrice).toLocaleString()}`, clear: () => setMaxPrice("") });
  const filterCount = chips.filter((c) => c.key !== "q").length;

  const sorts = [
    ["newest", copy.catalog.sortNewest],
    ["popular", copy.catalog.sortPopular],
    ["price_asc", copy.catalog.sortPriceAsc],
    ["price_desc", copy.catalog.sortPriceDesc],
  ] as const;

  return (
    <div className="section-ivory pb-24 pt-8 sm:py-14">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
        <header className="rounded-[28px] border border-border bg-[radial-gradient(ellipse_at_20%_0%,rgba(255,255,255,0.10),transparent_60%)] px-6 py-8 sm:px-10 sm:py-12">
          <h1 className="font-editorial text-4xl font-normal text-foreground sm:text-6xl">{copy.catalog.title}</h1>
          <p className="mt-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            <span className="font-semibold text-foreground">{filtered.length}</span> {copy.catalog.resultsCount}
          </p>
        </header>

        <div className="sticky top-[72px] z-20 -mx-4 mt-5 bg-background/80 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:border-border">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.nav.searchPlaceholder}
                className="w-full rounded-full border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground focus:border-gold focus:outline-none"
              />
            </div>
            <label className="relative inline-flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground" />
              <select
                aria-label={tx.sort}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="appearance-none rounded-full border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground focus:border-gold focus:outline-none"
              >
                {sorts.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${
                filtersOpen || filterCount ? on : off
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              {tx.filters}
              {filterCount > 0 && <span className="rounded-full bg-background/20 px-1.5 text-xs">{filterCount}</span>}
            </button>
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`${pill} ${selectedCategory === "all" ? on : off}`}
            >
              {copy.sections.allCategories} <span className="opacity-60">{data.products.length}</span>
            </button>
            {data.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`${pill} ${selectedCategory === cat.slug ? on : off}`}
              >
                {getLocalizedCategoryName(cat, lang)} <span className="opacity-60">{catCount.get(cat.id) ?? 0}</span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence initial={false}>
          {filtersOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label className={label}>{copy.catalog.metal}</label>
                  <select value={selectedMetal} onChange={(e) => setSelectedMetal(e.target.value)} className={field}>
                    <option value="all">{copy.catalog.allMetals}</option>
                    {METAL_OPTIONS.map((m) => (
                      <option key={m} value={m}>
                        {getMetalLabel(m, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={label}>{copy.catalog.size}</label>
                  <select value={selectedSize} onChange={(e) => setSelectedSize(e.target.value)} className={field}>
                    <option value="all">{copy.catalog.allSizes}</option>
                    {allSizes.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={label}>{copy.catalog.priceRange} (min)</label>
                  <input type="number" min={0} value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="0" className={field} />
                </div>
                <div>
                  <label className={label}>{copy.catalog.priceRange} (max)</label>
                  <input type="number" min={0} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="5000000" className={field} />
                </div>
                <label className="flex items-center gap-2 self-end pb-2.5 text-sm text-foreground">
                  <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} className="h-4 w-4" />
                  {copy.catalog.inStockOnly}
                </label>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {chips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2" aria-label={tx.active}>
            {chips.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={c.clear}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground hover:border-gold"
              >
                {c.text}
                <X className="h-3 w-3" />
              </button>
            ))}
            <button type="button" onClick={resetFilters} className="px-2 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground">
              {tx.clear}
            </button>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="mt-12 rounded-[28px] border border-border bg-card py-16 text-center">
            <p className="font-editorial text-2xl text-foreground">{copy.catalog.empty}</p>
            <button type="button" onClick={resetFilters} className="mt-5 rounded-full bg-foreground px-6 py-2.5 text-xs uppercase tracking-[0.18em] text-background">
              {copy.catalog.resetFilters}
            </button>
          </div>
        ) : (
          <motion.div layout className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {filtered.map((product) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="flex [&>article]:w-full"
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {recentProducts.length > 0 && (
          <section className="mt-20 border-t border-border pt-12">
            <h2 className="font-editorial text-3xl font-normal text-foreground">{copy.catalog.recentlyViewed}</h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {recentProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
