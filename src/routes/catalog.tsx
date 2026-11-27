import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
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

function CatalogPage() {
  const { data } = useSuspenseQuery(storefrontQueryOptions);
  const searchParams = Route.useSearch();
  const { lang, recentlyViewed } = useStore();
  const copy = t(lang);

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
    for (const p of data.products) {
      for (const s of p.available_sizes) set.add(s);
    }
    return Array.from(set);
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
  }, [
    data.products,
    data.categories,
    query,
    selectedCategory,
    selectedMetal,
    selectedSize,
    inStockOnly,
    minPrice,
    maxPrice,
    sortBy,
  ]);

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

  return (
    <div className="section-ivory pb-24 pt-10 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-editorial text-4xl font-normal text-obsidian sm:text-5xl">
              {copy.catalog.title}
            </h1>
            <p className="mt-1 text-xs tracking-[0.16em] uppercase text-muted-foreground">
              {filtered.length} {copy.catalog.resultsCount}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.nav.searchPlaceholder}
                className="w-full border border-border bg-card py-2.5 pl-9 pr-3 text-xs text-obsidian focus:border-gold focus:outline-none"
              />
            </div>

            <select
              aria-label={copy.catalog.sort}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="border border-border bg-card px-3 py-2.5 text-xs text-obsidian focus:border-gold focus:outline-none"
            >
              <option value="newest">{copy.catalog.sortNewest}</option>
              <option value="price_asc">{copy.catalog.sortPriceAsc}</option>
              <option value="price_desc">{copy.catalog.sortPriceDesc}</option>
              <option value="popular">{copy.catalog.sortPopular}</option>
            </select>

            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="inline-flex items-center gap-2 border border-obsidian px-3.5 py-2.5 text-xs font-medium tracking-wider uppercase text-obsidian hover:bg-obsidian hover:text-ivory"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {copy.catalog.metal}
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`shrink-0 border px-4 py-2 text-xs font-medium tracking-[0.14em] uppercase transition-colors ${
              selectedCategory === "all"
                ? "border-obsidian bg-obsidian text-ivory"
                : "border-border bg-card text-obsidian hover:border-gold"
            }`}
          >
            {copy.sections.allCategories}
          </button>
          {data.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`shrink-0 border px-4 py-2 text-xs font-medium tracking-[0.14em] uppercase transition-colors ${
                selectedCategory === cat.slug
                  ? "border-obsidian bg-obsidian text-ivory"
                  : "border-border bg-card text-obsidian hover:border-gold"
              }`}
            >
              {getLocalizedCategoryName(cat, lang)}
            </button>
          ))}
        </div>

        {/* Expandable Advanced Filters */}
        {filtersOpen && (
          <div className="mt-4 grid gap-4 border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="block text-[11px] font-medium tracking-wider uppercase text-muted-foreground">
                {copy.catalog.metal}
              </label>
              <select
                value={selectedMetal}
                onChange={(e) => setSelectedMetal(e.target.value)}
                className="mt-1.5 w-full border border-border bg-ivory px-3 py-2 text-xs text-obsidian"
              >
                <option value="all">{copy.catalog.allMetals}</option>
                {METAL_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {getMetalLabel(m, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium tracking-wider uppercase text-muted-foreground">
                {copy.catalog.size}
              </label>
              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                className="mt-1.5 w-full border border-border bg-ivory px-3 py-2 text-xs text-obsidian"
              >
                <option value="all">{copy.catalog.allSizes}</option>
                {allSizes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium tracking-wider uppercase text-muted-foreground">
                {copy.catalog.priceRange} (min)
              </label>
              <input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                className="mt-1.5 w-full border border-border bg-ivory px-3 py-2 text-xs text-obsidian"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium tracking-wider uppercase text-muted-foreground">
                {copy.catalog.priceRange} (max)
              </label>
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="5000000"
                className="mt-1.5 w-full border border-border bg-ivory px-3 py-2 text-xs text-obsidian"
              />
            </div>

            <div className="flex flex-col justify-between gap-2">
              <label className="mt-5 flex items-center gap-2 text-xs text-obsidian">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-obsidian"
                />
                {copy.catalog.inStockOnly}
              </label>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center justify-center gap-1.5 border border-border px-3 py-2 text-xs text-muted-foreground hover:border-obsidian hover:text-obsidian"
              >
                <X className="h-3.5 w-3.5" />
                {copy.catalog.resetFilters}
              </button>
            </div>
          </div>
        )}

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="mt-16 border border-border bg-card py-16 text-center">
            <p className="font-editorial text-2xl text-obsidian">{copy.catalog.empty}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 bg-obsidian px-6 py-2.5 text-xs tracking-[0.18em] uppercase text-ivory"
            >
              {copy.catalog.resetFilters}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Recently Viewed */}
        {recentProducts.length > 0 && (
          <section className="mt-20 border-t border-border pt-12">
            <h2 className="font-editorial text-3xl font-normal text-obsidian">
              {copy.catalog.recentlyViewed}
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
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