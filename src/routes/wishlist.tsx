import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { storefrontQueryOptions } from "./index";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";
import { ProductCard } from "@/components/ProductCard";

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

function WishlistPage() {
  const { data } = useSuspenseQuery(storefrontQueryOptions);
  const { lang, wishlist } = useStore();
  const copy = t(lang);

  const saved = data.products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="section-ivory pb-24 pt-10 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <h1 className="font-editorial text-4xl font-normal text-obsidian sm:text-5xl">
          {copy.wishlist.title}
        </h1>

        {saved.length === 0 ? (
          <div className="mt-12 border border-border bg-card py-16 text-center">
            <Heart className="mx-auto h-10 w-10 text-muted-foreground/40 stroke-[1.3]" />
            <p className="mt-4 font-editorial text-2xl text-obsidian">{copy.wishlist.empty}</p>
            <Link
              to="/catalog"
              className="mt-6 inline-block bg-obsidian px-6 py-3 text-xs font-medium tracking-[0.18em] uppercase text-ivory"
            >
              {copy.cart.explore}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {saved.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}