import { createServerFn } from "@tanstack/react-start";
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from "./demo-products";
import { getRequestHeader } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import type {
  AppliedPromo,
  Category,
  DeliveryDescriptions,
  DeliveryFees,
  DeliveryMethod,
  Language,
  MetalType,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PaymentOptions,
  Product,
  ProductImage,
  StoreSettings,
} from "./types";
import { formatUZS, isValidUzbekPhone, normalizeUzbekPhone } from "./format";
import {
  DEFAULT_PAYMENT_DETAILS,
  DEFAULT_SITE_CONTENT,
  mergePaymentDetails,
  mergeSiteContent,
} from "./cms-defaults";

function createPublicSupabase() {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const DEFAULT_SETTINGS: StoreSettings = {
  id: 1,
  brand_name: "Mega Silver | SEREBRO 925",
  phone: "+998 97 612 77 72",
  instagram_handle: "@mega_silver_uz",
  instagram_url: "https://instagram.com/mega_silver_uz",
  telegram_contact: "@BEKZOD_DJUMAYEV",
  city: "Samarkand, Uzbekistan",
  delivery_fees: {
    samarkand_courier: null,
    samarkand_pickup: 0,
    regional_delivery: null,
  },
  delivery_descriptions_uz: {
    samarkand_courier: "Samarqand shahri bo'ylab kuryer orqali yetkazib berish (tarif tasdiqlanadi)",
    samarkand_pickup: "Samarqand shahridagi do'kondan olib ketish (bepul)",
    regional_delivery: "O'zbekiston viloyatlariga yetkazib berish (tarif tasdiqlanadi)",
  },
  delivery_descriptions_ru: {
    samarkand_courier: "Курьерская доставка по г. Самарканд (стоимость подтверждается менеджером)",
    samarkand_pickup: "Самовывоз из бутика в Самарканде (бесплатно)",
    regional_delivery: "Доставка по регионам Узбекистана (стоимость уточняется менеджером)",
  },
  payment_options: { naqd: true, click: true, payme: true },
  default_language: "uz",
  exchange_policy_uz:
    "Eski 925 probali kumush taqinchoqlaringizni yangi kolleksiyamizdagi mahsulotlarga almashtirishingiz mumkin.",
  exchange_policy_ru:
    "Вы можете обменять старые украшения из серебра 925 пробы на изделия из нашей новой коллекции.",
  site_content: DEFAULT_SITE_CONTENT,
  payment_details: DEFAULT_PAYMENT_DETAILS,
  published_version: 1,
};

function mapProduct(
  row: Database["public"]["Tables"]["products"]["Row"],
  images: ProductImage[]
): Product {
  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    category_id: row.category_id,
    name_uz: row.name_uz,
    name_ru: row.name_ru,
    name_en: row.name_en,
    description_uz: row.description_uz,
    description_ru: row.description_ru,
    description_en: row.description_en,
    price_uzs: Number(row.price_uzs),
    original_price_uzs: row.original_price_uzs !== null ? Number(row.original_price_uzs) : null,
    metal_type: row.metal_type as MetalType,
    weight_grams: row.weight_grams !== null ? Number(row.weight_grams) : null,
    available_sizes: row.available_sizes ?? [],
    stock_quantity: row.stock_quantity,
    is_available: row.is_available,
    is_featured: row.is_featured,
    is_bestseller: row.is_bestseller,
    is_new_arrival: row.is_new_arrival,
    badges: row.badges ?? [],
    hallmark_info: row.hallmark_info,
    care_instructions_uz: row.care_instructions_uz,
    care_instructions_ru: row.care_instructions_ru,
    exchange_eligible: row.exchange_eligible,
    popularity_score: row.popularity_score,
    created_at: row.created_at,
    images: images.sort((a, b) => a.sort_order - b.sort_order),
  };
}

function mapSettings(
  row: Database["public"]["Tables"]["store_settings"]["Row"] | null
): StoreSettings {
  if (!row) return DEFAULT_SETTINGS;
  return {
    id: row.id,
    brand_name: row.brand_name,
    phone: row.phone,
    instagram_handle: row.instagram_handle,
    instagram_url: row.instagram_url,
    telegram_contact: row.telegram_contact,
    city: row.city,
    delivery_fees: (row.delivery_fees as unknown as DeliveryFees) ?? DEFAULT_SETTINGS.delivery_fees,
    delivery_descriptions_uz:
      (row.delivery_descriptions_uz as unknown as DeliveryDescriptions) ??
      DEFAULT_SETTINGS.delivery_descriptions_uz,
    delivery_descriptions_ru:
      (row.delivery_descriptions_ru as unknown as DeliveryDescriptions) ??
      DEFAULT_SETTINGS.delivery_descriptions_ru,
    payment_options:
      (row.payment_options as unknown as PaymentOptions) ?? DEFAULT_SETTINGS.payment_options,
    default_language: (row.default_language as Language) ?? "uz",
    exchange_policy_uz: row.exchange_policy_uz,
    exchange_policy_ru: row.exchange_policy_ru,
    site_content: mergeSiteContent(row.site_content),
    payment_details: mergePaymentDetails(row.payment_details),
    published_version: row.published_version ?? 1,
  };
}

export const getStorefrontData = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicSupabase();
  const [catRes, prodRes, imgRes, setRes] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order", { ascending: true }),
    supabase.from("products").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("product_images").select("*").order("sort_order", { ascending: true }).limit(500),
    supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
  ]);

  const imagesByProduct = new Map<string, ProductImage[]>();
  for (const img of imgRes.data ?? []) {
    const list = imagesByProduct.get(img.product_id) ?? [];
    list.push({
      id: img.id,
      product_id: img.product_id,
      url: img.url,
      storage_path: img.storage_path,
      alt_uz: img.alt_uz,
      alt_ru: img.alt_ru,
      sort_order: img.sort_order,
    });
    imagesByProduct.set(img.product_id, list);
  }

  const categories: Category[] = (catRes.data ?? []).map((c) => ({
    id: c.id,
    slug: c.slug,
    name_uz: c.name_uz,
    name_ru: c.name_ru,
    name_en: c.name_en,
    sort_order: c.sort_order,
  }));

  const products: Product[] = (prodRes.data ?? []).map((p) =>
    mapProduct(p, imagesByProduct.get(p.id) ?? [])
  );

  const empty = products.length === 0;
  return {
    categories: empty ? DEMO_CATEGORIES : categories,
    products: empty ? DEMO_PRODUCTS : products,
    settings: mapSettings(setRes.data ?? null),
  };
});

export const getProductBySlug = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => input)
  .handler(async ({ data }) => {
    const supabase = createPublicSupabase();
    const { data: prodRow } = await supabase
      .from("products")
      .select("*")
      .eq("slug", data.slug)
      .maybeSingle();

    if (!prodRow) {
      const demo = DEMO_PRODUCTS.find((p) => p.slug === data.slug) ?? null;
      return { product: demo, related: demo ? DEMO_PRODUCTS.filter((p) => p.id !== demo.id).slice(0, 4) : ([] as Product[]) };
    }

    const [imgRes, relRes] = await Promise.all([
      supabase
        .from("product_images")
        .select("*")
        .eq("product_id", prodRow.id)
        .order("sort_order", { ascending: true }),
      supabase
        .from("products")
        .select("*")
        .neq("id", prodRow.id)
        .eq("is_available", true)
        .limit(4),
    ]);

    const relIds = (relRes.data ?? []).map((r) => r.id);
    const relImgRes =
      relIds.length > 0
        ? await supabase
            .from("product_images")
            .select("*")
            .in("product_id", relIds)
            .order("sort_order", { ascending: true })
        : { data: [] };

    const relImgMap = new Map<string, ProductImage[]>();
    for (const img of relImgRes.data ?? []) {
      const list = relImgMap.get(img.product_id) ?? [];
      list.push({
        id: img.id,
        product_id: img.product_id,
        url: img.url,
        storage_path: img.storage_path,
        alt_uz: img.alt_uz,
        alt_ru: img.alt_ru,
        sort_order: img.sort_order,
      });
      relImgMap.set(img.product_id, list);
    }

    const product = mapProduct(
      prodRow,
      (imgRes.data ?? []).map((img) => ({
        id: img.id,
        product_id: img.product_id,
        url: img.url,
        storage_path: img.storage_path,
        alt_uz: img.alt_uz,
        alt_ru: img.alt_ru,
        sort_order: img.sort_order,
      }))
    );

    const related = (relRes.data ?? []).map((r) => mapProduct(r, relImgMap.get(r.id) ?? []));
    return { product, related };
  });

const promoValidationSchema = z.object({
  code: z.string().trim().min(1).max(40),
  subtotal_uzs: z.number().finite().min(0).max(1_000_000_000),
});

export const validatePromoCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: z.infer<typeof promoValidationSchema>) =>
    promoValidationSchema.parse(input)
  )
  .handler(async ({ data }): Promise<{ valid: boolean; promo?: AppliedPromo; error?: string }> => {
    const code = data.code.trim().toUpperCase();
    const genericInvalid = {
      valid: false as const,
      error: "Promokod yaroqsiz / Промокод недействителен",
    };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: promo } = await supabaseAdmin
      .from("promotions")
      .select("code, discount_type, discount_value, min_order_uzs, max_uses, used_count, expires_at")
      .eq("code", code)
      .eq("is_active", true)
      .maybeSingle();

    if (
      !promo ||
      (promo.expires_at && new Date(promo.expires_at).getTime() < Date.now()) ||
      (promo.max_uses !== null && promo.used_count >= promo.max_uses) ||
      data.subtotal_uzs < Number(promo.min_order_uzs)
    ) {
      return genericInvalid;
    }

    const rawDiscount =
      promo.discount_type === "percentage"
        ? Math.round((data.subtotal_uzs * Number(promo.discount_value)) / 100)
        : Math.round(Number(promo.discount_value));
    const discount_uzs = Math.min(data.subtotal_uzs, Math.max(0, rawDiscount));

    return {
      valid: true,
      promo: {
        code: promo.code,
        discount_uzs,
      },
    };
  });

const orderInputSchema = z.object({
  idempotencyKey: z.string().min(8).max(120),
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().min(9).max(30),
  telegramUsername: z.string().trim().max(80).optional(),
  telegramInitData: z.string().max(4096).optional(),
  deliveryRegion: z.string().trim().min(2).max(120),
  deliveryMethod: z.enum(["samarkand_courier", "samarkand_pickup", "regional_delivery"]),
  deliveryAddress: z.string().trim().min(3).max(400),
  instructions: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(["naqd", "click", "payme"]),
  promoCode: z.string().trim().max(40).optional(),
  source: z.enum(["web", "telegram_mini_app"]).default("web"),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        size: z.string().max(30).nullable(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1),
});

async function verifyTelegramInitData(
  initData: string,
  botToken: string
): Promise<{ userId: number; username?: string } | null> {
  try {
    const params = new URLSearchParams(initData);
    const hash = params.get("hash");
    if (!hash) return null;
    params.delete("hash");
    const entries = Array.from(params.entries()).sort(([a], [b]) => a.localeCompare(b));
    const dataCheckString = entries.map(([k, v]) => `${k}=${v}`).join("\n");

    const { createHmac } = await import("crypto");
    const secretKey = createHmac("sha256", "WebAppData").update(botToken).digest();
    const computed = createHmac("sha256", secretKey).update(dataCheckString).digest("hex");
    if (computed !== hash) return null;

    const userStr = params.get("user");
    if (!userStr) return null;
    const parsed = JSON.parse(userStr) as { id?: number; username?: string };
    if (typeof parsed.id !== "number") return null;
    return parsed.username
      ? { userId: parsed.id, username: parsed.username }
      : { userId: parsed.id };
  } catch {
    return null;
  }
}

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof orderInputSchema>) => orderInputSchema.parse(input))
  .handler(async ({ data }) => {
    if (!isValidUzbekPhone(data.customerPhone)) {
      throw new Error("Telefon raqami noto'g'ri (+998 formatida) / Неверный номер телефона (формат +998) / Invalid Uzbek phone number (+998 format required)");
    }
    if (data.customerName.trim().length < 4 || !/[a-zA-Zа-яА-ЯёЁ\u0400-\u04FF]{2,}/.test(data.customerName)) {
      throw new Error("Iltimos, haqiqiy ism va familiyangizni kiriting / Укажите настоящее имя и фамилию / Please enter your real full name.");
    }
    if (data.deliveryMethod !== "samarkand_pickup" && data.deliveryAddress.trim().length < 8) {
      throw new Error("Iltimos, to'liq yetkazib berish manzilini kiriting (kamida 8 belgi) / Укажите полный адрес доставки (минимум 8 символов) / Please enter a full delivery address (at least 8 characters).");
    }
    const normalizedPhone = normalizeUzbekPhone(data.customerPhone);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Guest checkout: a bearer token is optional. If present it must be valid and attaches user_id.
    let verifiedUserId: string | null = null;
    let verifiedEmail = "";
    const authHeader = getRequestHeader("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.slice(7).trim();
      if (token && token.split(".").length === 3) {
        const authClient = createPublicSupabase();
        const { data: userData, error: authErr } = await authClient.auth.getUser(token);
        if (!authErr && userData?.user) {
          verifiedUserId = userData.user.id;
          verifiedEmail = (userData.user.email ?? "").toLowerCase();
        }
      }
    }
    const isOwnerTester = verifiedEmail === "ilhomov123456@gmail.com";

    // Separation of duties: staff accounts cannot place self-checkout orders (owner test account exempt).
    if (verifiedUserId && !isOwnerTester) {
      const [{ data: staffMember }, { data: adminRole }] = await Promise.all([
        supabaseAdmin.from("admin_members").select("user_id").eq("user_id", verifiedUserId).maybeSingle(),
        supabaseAdmin.from("user_roles").select("id").eq("user_id", verifiedUserId).eq("role", "admin").maybeSingle(),
      ]);
      if (staffMember || adminRole) {
        throw new Error(
          "Egasi va xodim hisoblari o'zlari buyurtma bera olmaydi, boshqa hisobdan foydalaning / Аккаунты владельца и сотрудников не могут оформлять заказы, используйте другой аккаунт / Store owner and staff accounts cannot place orders. Please use a separate customer account."
        );
      }
    }

    // 1. Idempotency check to prevent duplicate submissions
    const { data: existingOrder } = await supabaseAdmin
      .from("orders")
      .select("id, order_number, total_uzs, subtotal_uzs, discount_uzs, delivery_fee_uzs, delivery_method, payment_method, telegram_notified, created_at")
      .eq("idempotency_key", data.idempotencyKey)
      .maybeSingle();

    if (existingOrder) {
      return {
        orderNumber: existingOrder.order_number,
        subtotalUzs: Number(existingOrder.subtotal_uzs),
        discountUzs: Number(existingOrder.discount_uzs),
        deliveryFeeUzs: Number(existingOrder.delivery_fee_uzs),
        totalUzs: Number(existingOrder.total_uzs),
        deliveryMethod: existingOrder.delivery_method as DeliveryMethod,
        paymentMethod: existingOrder.payment_method as PaymentMethod,
        telegramNotified: existingOrder.telegram_notified,
        createdAt: existingOrder.created_at,
      };
    }

    // 2. Fetch products & settings from DB for authoritative prices & stock
    const productIds = Array.from(new Set(data.items.map((i) => i.productId)));
    const [prodRes, imgRes, setRes] = await Promise.all([
      supabaseAdmin.from("products").select("*").in("id", productIds),
      supabaseAdmin
        .from("product_images")
        .select("*")
        .in("product_id", productIds)
        .order("sort_order", { ascending: true }),
      supabaseAdmin.from("store_settings").select("*").eq("id", 1).maybeSingle(),
    ]);

    if (prodRes.error) {
      console.error("[placeOrder] products query failed:", prodRes.error.message);
      throw new Error("Server sozlamasida xatolik, keyinroq urinib ko'ring / Ошибка настройки сервера, попробуйте позже / Server configuration error, please try again later.");
    }

    const productMap = new Map((prodRes.data ?? []).map((p) => [p.id, p]));
    const imageMap = new Map<string, string>();
    for (const img of imgRes.data ?? []) {
      if (!imageMap.has(img.product_id)) {
        imageMap.set(
          img.product_id,
          img.storage_path ? `/api/public/media/${encodeURIComponent(img.storage_path)}` : img.url
        );
      }
    }

    // Aggregate requested quantities per product to prevent overselling
    const qtyByProduct = new Map<string, number>();
    for (const item of data.items) {
      qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.quantity);
    }

    for (const [productId, totalQty] of qtyByProduct.entries()) {
      const prod = productMap.get(productId);
      if (!prod || !prod.is_available) {
        throw new Error("Tanlangan mahsulot hozir sotuvda emas / Товар недоступен / The selected product is currently unavailable");
      }
      if (prod.stock_quantity < totalQty) {
        throw new Error(
          `Omborda yetarli soni yo'q: ${prod.name_uz} (mavjud: ${prod.stock_quantity}) / Недостаточно на складе: ${prod.name_ru} (доступно: ${prod.stock_quantity}) / Not enough stock: ${prod.name_en ?? prod.name_uz} (available: ${prod.stock_quantity})`
        );
      }
    }
    for (const item of data.items) {
      const prod = productMap.get(item.productId)!;
      if (Array.isArray(prod.available_sizes) && prod.available_sizes.length > 0) {
        if (!item.size || !prod.available_sizes.includes(item.size)) {
          throw new Error(
            `Tanlangan o'lcham mavjud emas: ${prod.name_uz} (${prod.available_sizes.join(", ")}) / Выбранный размер недоступен: ${prod.name_ru} / Selected size unavailable: ${prod.name_en ?? prod.name_uz} (${prod.available_sizes.join(", ")})`
          );
        }
      }
    }

    // 3. Calculate subtotal
    let subtotalUzs = 0;
    const orderItemsPayload = data.items.map((item) => {
      const prod = productMap.get(item.productId)!;
      const unitPrice = Number(prod.price_uzs);
      const lineTotal = unitPrice * item.quantity;
      subtotalUzs += lineTotal;
      return {
        product_id: prod.id,
        product_name_uz: prod.name_uz,
        product_name_ru: prod.name_ru,
        product_image: imageMap.get(prod.id) ?? null,
        selected_size: item.size,
        unit_price_uzs: unitPrice,
        quantity: item.quantity,
        line_total_uzs: lineTotal,
      };
    });

    // 4. Validate promo code if provided
    let discountUzs = 0;
    let appliedPromoId: string | null = null;
    let appliedPromoCode: string | null = null;
    let appliedPromoUsed = 0;

    if (data.promoCode && data.promoCode.trim()) {
      const code = data.promoCode.trim().toUpperCase();
      const { data: promo } = await supabaseAdmin
        .from("promotions")
        .select("*")
        .eq("code", code)
        .eq("is_active", true)
        .maybeSingle();

      if (
        promo &&
        (!promo.expires_at || new Date(promo.expires_at).getTime() >= Date.now()) &&
        (promo.max_uses === null || promo.used_count < promo.max_uses) &&
        subtotalUzs >= Number(promo.min_order_uzs)
      ) {
        const rawDiscount =
          promo.discount_type === "percentage"
            ? Math.round((subtotalUzs * Number(promo.discount_value)) / 100)
            : Math.round(Number(promo.discount_value));
        discountUzs = Math.min(subtotalUzs, Math.max(0, rawDiscount));
        appliedPromoId = promo.id;
        appliedPromoCode = promo.code;
        appliedPromoUsed = promo.used_count;
      }
    }

    // 5. Configured delivery fee (0 if unconfigured/confirmed later)
    const settings = mapSettings(setRes.data ?? null);
    const configuredFee = settings.delivery_fees[data.deliveryMethod];
    const deliveryFeeUzs = typeof configuredFee === "number" && configuredFee > 0 ? configuredFee : 0;
    const totalUzs = Math.max(0, subtotalUzs - discountUzs + deliveryFeeUzs);

    // 6. Optional Telegram initData verification
    const botToken = process.env["TELEGRAM_BOT_TOKEN"];
    const adminChatId = process.env["TELEGRAM_ADMIN_CHAT_ID"];
    let verifiedTgUserId: number | null = null;
    let cleanTgUsername = data.telegramUsername?.replace(/^@/, "").trim() || null;

    if (data.telegramInitData && botToken) {
      const verified = await verifyTelegramInitData(data.telegramInitData, botToken);
      if (verified) {
        verifiedTgUserId = verified.userId;
        if (!cleanTgUsername && verified.username) {
          cleanTgUsername = verified.username;
        }
      }
    }

    // 7. Decrement stock atomically per product
    for (const [productId, totalQty] of qtyByProduct.entries()) {
      const prod = productMap.get(productId)!;
      const newStock = Math.max(0, prod.stock_quantity - totalQty);
      const { error: stockErr } = await supabaseAdmin
        .from("products")
        .update({
          stock_quantity: newStock,
          popularity_score: prod.popularity_score + totalQty,
          updated_at: new Date().toISOString(),
        })
        .eq("id", productId)
        .gte("stock_quantity", totalQty);
      if (stockErr) {
        throw new Error("Ombordagi zaxirani yangilashda xatolik / Ошибка обновления склада / Failed to update stock");
      }
    }

    // 8. Save customer record
    const { data: customer } = await supabaseAdmin
      .from("customers")
      .insert({
        full_name: data.customerName,
        phone: normalizedPhone,
        telegram_username: cleanTgUsername,
        telegram_user_id: verifiedTgUserId,
      })
      .select("id")
      .single();

    // 9. Generate unique order number & insert order
    const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
    const randPart = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `MS-${datePart}-${randPart}`;

    const { data: order, error: orderErr } = await supabaseAdmin
      .from("orders")
      .insert({
        order_number: orderNumber,
        idempotency_key: data.idempotencyKey,
        customer_id: customer?.id ?? null,
        user_id: verifiedUserId,
        customer_name: data.customerName,
        customer_phone: normalizedPhone,
        telegram_username: cleanTgUsername,
        telegram_user_id: verifiedTgUserId,
        delivery_region: data.deliveryRegion,
        delivery_method: data.deliveryMethod,
        delivery_address: data.deliveryAddress,
        delivery_fee_uzs: deliveryFeeUzs,
        instructions: isOwnerTester ? `[TEST ORDER] ${data.instructions ?? ""}`.trim() : data.instructions || null,
        payment_method: data.paymentMethod,
        payment_status: data.paymentMethod === "naqd" ? "pending_manager_review" : "awaiting_receipt",
        promo_code: appliedPromoCode,
        subtotal_uzs: subtotalUzs,
        discount_uzs: discountUzs,
        total_uzs: totalUzs,
        status: "new",
        source: data.source,
        telegram_notified: false,
      })
      .select("id, order_number, created_at")
      .single();

    if (orderErr || !order) {
      throw new Error(orderErr?.message ?? "Buyurtmani saqlashda xatolik / Ошибка сохранения заказа / Failed to save the order");
    }

    await supabaseAdmin
      .from("order_items")
      .insert(orderItemsPayload.map((item) => ({ ...item, order_id: order.id })));

    if (appliedPromoId) {
      await supabaseAdmin
        .from("promotions")
        .update({ used_count: appliedPromoUsed + 1 })
        .eq("id", appliedPromoId);
    }

    // 10. Notify admin via Telegram Bot if configured
    let telegramNotified = false;
    if (botToken && adminChatId) {
      const lines = [
        `<b>Yangi buyurtma: ${order.order_number}</b>`,
        `Mijoz: ${data.customerName}`,
        `Telefon: ${normalizedPhone}`,
        cleanTgUsername ? `Telegram: @${cleanTgUsername}` : null,
        ``,
        `<b>Mahsulotlar:</b>`,
        ...orderItemsPayload.map(
          (i) =>
            `• ${i.product_name_uz}${i.selected_size ? ` (${i.selected_size})` : ""} × ${i.quantity} — ${formatUZS(i.line_total_uzs)}`
        ),
        ``,
        `Oraliq jami: ${formatUZS(subtotalUzs)}`,
        discountUzs > 0 ? `Chegirma (${appliedPromoCode}): -${formatUZS(discountUzs)}` : null,
        deliveryFeeUzs > 0 ? `Yetkazish: ${formatUZS(deliveryFeeUzs)}` : null,
        `<b>Jami: ${formatUZS(totalUzs)}</b>`,
        ``,
        `Hudud: ${data.deliveryRegion}`,
        `Usul: ${data.deliveryMethod}`,
        `Manzil: ${data.deliveryAddress}`,
        `To'lov: ${data.paymentMethod.toUpperCase()}`,
        data.instructions ? `Izoh: ${data.instructions}` : null,
        `Vaqt: ${new Date(order.created_at).toLocaleString("uz-UZ")}`,
      ].filter(Boolean);

      try {
        const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: adminChatId,
            text: lines.join("\n"),
            parse_mode: "HTML",
          }),
        });
        if (tgRes.ok) {
          telegramNotified = true;
          await supabaseAdmin
            .from("orders")
            .update({ telegram_notified: true })
            .eq("id", order.id);
        }
      } catch (err) {
        console.error("Telegram notification failed:", err);
      }
    }

    return {
      orderNumber: order.order_number,
      subtotalUzs,
      discountUzs,
      deliveryFeeUzs,
      totalUzs,
      deliveryMethod: data.deliveryMethod,
      paymentMethod: data.paymentMethod,
      telegramNotified,
      createdAt: order.created_at,
    };
  });

export const getMyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<OrderRecord[]> => {
    const { data: ordersData, error } = await context.supabase
      .from("orders")
      .select("*")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);

    const orderIds = (ordersData ?? []).map((o) => o.id);
    const itemsRes =
      orderIds.length > 0
        ? await context.supabase.from("order_items").select("*").in("order_id", orderIds)
        : { data: [] };

    const byOrder = new Map<string, OrderItemRecord[]>();
    for (const it of itemsRes.data ?? []) {
      const list = byOrder.get(it.order_id) ?? [];
      list.push({
        id: it.id,
        order_id: it.order_id,
        product_id: it.product_id,
        product_name_uz: it.product_name_uz,
        product_name_ru: it.product_name_ru,
        product_image: it.product_image,
        selected_size: it.selected_size,
        unit_price_uzs: Number(it.unit_price_uzs),
        quantity: it.quantity,
        line_total_uzs: Number(it.line_total_uzs),
      });
      byOrder.set(it.order_id, list);
    }

    return (ordersData ?? []).map((o) => ({
      id: o.id,
      order_number: o.order_number,
      user_id: o.user_id,
      customer_name: o.customer_name,
      customer_phone: o.customer_phone,
      telegram_username: o.telegram_username,
      delivery_region: o.delivery_region,
      delivery_method: o.delivery_method as DeliveryMethod,
      delivery_address: o.delivery_address,
      delivery_fee_uzs: Number(o.delivery_fee_uzs),
      instructions: o.instructions,
      payment_method: o.payment_method as PaymentMethod,
      payment_status: o.payment_status,
      payment_receipt_path: o.payment_receipt_path,
      payment_reviewed_by: o.payment_reviewed_by,
      payment_reviewed_at: o.payment_reviewed_at,
      payment_rejection_reason: o.payment_rejection_reason,
      estimated_delivery_at: o.estimated_delivery_at,
      updated_at: o.updated_at,
      promo_code: o.promo_code,
      subtotal_uzs: Number(o.subtotal_uzs),
      discount_uzs: Number(o.discount_uzs),
      total_uzs: Number(o.total_uzs),
      status: o.status as OrderStatus,
      source: o.source as "web" | "telegram_mini_app",
      telegram_notified: o.telegram_notified,
      created_at: o.created_at,
      items: byOrder.get(o.id) ?? [],
    }));
  });