import type { Category, Product } from "./types";

/** Demo pieces shown only while the live catalog is empty. Replace by adding real products in the admin. */
export const DEMO_CATEGORIES: Category[] = [
  { id: "demo-cat-ring", slug: "uzuk", name_uz: "Uzuklar", name_ru: "Кольца", name_en: "Rings", sort_order: 0 },
  { id: "demo-cat-earrings", slug: "sirg-a", name_uz: "Sirg'alar", name_ru: "Серьги", name_en: "Earrings", sort_order: 1 },
  { id: "demo-cat-bracelets", slug: "bilaguzuk", name_uz: "Bilaguzuklar", name_ru: "Браслеты", name_en: "Bracelets", sort_order: 2 },
  { id: "demo-cat-chains", slug: "zanjir", name_uz: "Zanjirlar", name_ru: "Цепочки", name_en: "Chains", sort_order: 3 },
  { id: "demo-cat-sets", slug: "komplekt", name_uz: "Komplektlar", name_ru: "Комплекты", name_en: "Sets", sort_order: 4 },
];

const mk = (
  id: string, uz: string, ru: string, en: string, cat: string,
  metal: Product["metal_type"], price: number, sizes: string[], img: string, i: number,
): Product => ({
  id: `demo-${id}`,
  sku: `DEMO-${id.toUpperCase()}`,
  slug: `demo-${id}`,
  category_id: `demo-cat-${cat}`,
  name_uz: uz,
  name_ru: ru,
  name_en: en,
  description_uz: "Namuna mahsulot. Haqiqiy mahsulotlarni admin panelda qo'shing.",
  description_ru: "Демо-товар. Добавьте настоящие товары в админ-панели.",
  description_en: "Demo piece. Add your real products in the admin panel.",
  price_uzs: price,
  original_price_uzs: null,
  metal_type: metal,
  weight_grams: null,
  available_sizes: sizes,
  stock_quantity: 5,
  is_available: true,
  is_featured: i < 4,
  is_bestseller: i % 3 === 0,
  is_new_arrival: i < 6,
  badges: ["925"],
  hallmark_info: "925",
  care_instructions_uz: null,
  care_instructions_ru: null,
  exchange_eligible: true,
  popularity_score: 100 - i,
  created_at: new Date(2026, 0, 30 - i).toISOString(),
  images: [{ id: `demo-img-${id}`, product_id: `demo-${id}`, url: `/images/catalog/${img}.jpg`, storage_path: null, alt_uz: uz, alt_ru: ru, sort_order: 0 }],
});

export const DEMO_PRODUCTS: Product[] = [
  mk("ring-silver", "Nozik kumush uzuk", "Тонкое серебряное кольцо", "Dainty silver ring", "ring", "925_sterling_silver", 420000, ["16", "17", "18", "19"], "prod-ring-silver", 0),
  mk("ring-gold", "Tilo qatlamli uzuk", "Кольцо с золотым слоем", "Gold-layer ring", "ring", "gold_plated_925_silver", 480000, ["16", "17", "18", "19"], "prod-ring-gold", 1),
  mk("earrings-1", "Kumush sirg'a", "Серебряные серьги", "Silver earrings", "earrings", "925_sterling_silver", 360000, [], "prod-earrings-silver", 2),
  mk("bracelet-1", "Nozik bilaguzuk", "Тонкий браслет", "Dainty bracelet", "bracelets", "925_sterling_silver", 390000, [], "prod-bracelet-silver", 3),
  mk("chain-1", "Taqinchoqli sepochka", "Цепочка с подвеской", "Pendant necklace", "chains", "925_sterling_silver", 450000, [], "prod-chain-silver", 4),
  mk("set-1", "Sovg'a komplekti", "Подарочный комплект", "Gift set", "sets", "925_sterling_silver", 890000, [], "prod-set-luxury", 5),
  mk("ring-2", "Kumush uzuk Luna", "Серебряное кольцо Luna", "Luna silver ring", "ring", "925_sterling_silver", 440000, ["16", "17", "18"], "prod-ring-silver", 6),
  mk("earrings-2", "Tilo qatlamli sirg'a", "Серьги с золотым слоем", "Gold-layer earrings", "earrings", "gold_plated_925_silver", 410000, [], "prod-earrings-silver", 7),
  mk("bracelet-2", "Kumush braslet Aura", "Серебряный браслет Aura", "Aura silver bracelet", "bracelets", "925_sterling_silver", 470000, [], "prod-bracelet-silver", 8),
  mk("chain-2", "Kumush zanjir", "Серебряная цепочка", "Silver chain", "chains", "925_sterling_silver", 380000, [], "prod-chain-silver", 9),
  mk("giftbox-1", "Sovg'a qutisi", "Подарочная коробка", "Gift box", "sets", "925_sterling_silver", 150000, [], "prod-giftbox", 10),
  mk("set-2", "Kumush komplekt Elegance", "Серебряный комплект Elegance", "Elegance silver set", "sets", "925_sterling_silver", 950000, [], "prod-set-luxury", 11),
];
