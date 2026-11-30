import type { Language, Product } from "./types";
import { getLocalizedProductName } from "./cms-defaults";
import { resolveProductImageUrl } from "./format";

export interface DisplayPiece {
  id: string;
  name: string;
  image: string;
  price: number;
  sizes: string[];
  metal: "silver" | "gold";
  product?: Product;
}

const T = (uz: string, ru: string, en: string) => ({ uz, ru, en });

/** Women's-only fallback pieces, used when the live catalog has too few items. */
const FALLBACK = [
  { id: "f-ring-silver", n: T("Kumush uzuk", "Серебряное кольцо", "Silver ring"), img: "/images/catalog/prod-ring-silver.jpg", price: 420000, sizes: ["16", "17", "18", "19"], metal: "silver" },
  { id: "f-ring-gold", n: T("Tilo rangli uzuk", "Кольцо в золотом оттенке", "Gold-tone ring"), img: "/images/catalog/prod-ring-gold.jpg", price: 480000, sizes: ["16", "17", "18", "19"], metal: "gold" },
  { id: "f-earrings", n: T("Kumush sirg'a", "Серебряные серьги", "Silver earrings"), img: "/images/catalog/prod-earrings-silver.jpg", price: 360000, sizes: [], metal: "silver" },
  { id: "f-bracelet", n: T("Nozik bilaguzuk", "Тонкий браслет", "Dainty bracelet"), img: "/images/catalog/prod-bracelet-silver.jpg", price: 390000, sizes: [], metal: "silver" },
  { id: "f-chain", n: T("Taqinchoqli sepochka", "Цепочка с подвеской", "Pendant necklace"), img: "/images/catalog/prod-chain-silver.jpg", price: 450000, sizes: [], metal: "silver" },
  { id: "f-set", n: T("Sovg'a komplekti", "Подарочный комплект", "Gift set"), img: "/images/catalog/prod-set-luxury.jpg", price: 890000, sizes: [], metal: "silver" },
] as const;

const MENS = /erkak|men's|\bmen\b|мужск/i;

export function getDisplayPieces(products: Product[], lang: Language, min = 6): DisplayPiece[] {
  const live: DisplayPiece[] = products
    .filter((p) => p.is_available && p.stock_quantity > 0)
    .filter((p) => !MENS.test(`${p.name_uz} ${p.name_ru} ${p.name_en ?? ""}`))
    .map((p) => {
      const img = p.images[0];
      return {
        id: p.id,
        name: getLocalizedProductName(p, lang),
        image: img ? resolveProductImageUrl(img.url, img.storage_path) : "/images/catalog/prod-ring-silver.jpg",
        price: p.price_uzs,
        sizes: p.available_sizes,
        metal: p.metal_type === "925_sterling_silver" ? ("silver" as const) : ("gold" as const),
        product: p,
      };
    });
  if (live.length >= min) return live;
  const extra = FALLBACK.filter((f) => !live.some((l) => l.image === f.img)).map<DisplayPiece>((f) => ({
    id: f.id,
    name: f.n[lang],
    image: f.img,
    price: f.price,
    sizes: [...f.sizes],
    metal: f.metal,
  }));
  return [...live, ...extra].slice(0, Math.max(min, live.length));
}
