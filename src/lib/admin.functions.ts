import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import type { Json } from "@/integrations/supabase/types";
import type {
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
  PromotionRecord,
  StoreSettings,
} from "./types";
import { mergeSiteContent } from "./cms-defaults";

async function assertAdmin(
  supabase: Parameters<Parameters<typeof createServerFn>[0] extends never ? never : never> extends never
    ? any
    : any,
  userId: string
) {
  const { data: isAdmin, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error || !isAdmin) {
    throw new Error("Admin access required");
  }
}

export const checkAdminAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    return {
      isAdmin: Boolean(isAdmin),
      userId: context.userId,
      email: (context.claims as { email?: string })?.email ?? null,
    };
  });

export const getAdminDashboardData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);

    const [catRes, prodRes, imgRes, ordRes, itemRes, promoRes, setRes] = await Promise.all([
      context.supabase.from("categories").select("*").order("sort_order", { ascending: true }),
      context.supabase.from("products").select("*").order("created_at", { ascending: false }).limit(200),
      context.supabase.from("product_images").select("*").order("sort_order", { ascending: true }).limit(500),
      context.supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200),
      context.supabase.from("order_items").select("*").limit(1000),
      context.supabase.from("promotions").select("*").order("created_at", { ascending: false }).limit(100),
      context.supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
    ]);

    const imgMap = new Map<string, ProductImage[]>();
    for (const img of imgRes.data ?? []) {
      const list = imgMap.get(img.product_id) ?? [];
      list.push({
        id: img.id,
        product_id: img.product_id,
        url: img.url,
        storage_path: img.storage_path,
        alt_uz: img.alt_uz,
        alt_ru: img.alt_ru,
        sort_order: img.sort_order,
      });
      imgMap.set(img.product_id, list);
    }

    const itemsByOrder = new Map<string, OrderItemRecord[]>();
    for (const it of itemRes.data ?? []) {
      const list = itemsByOrder.get(it.order_id) ?? [];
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
      itemsByOrder.set(it.order_id, list);
    }

    const categories: Category[] = (catRes.data ?? []).map((c) => ({
      id: c.id,
      slug: c.slug,
      name_uz: c.name_uz,
      name_ru: c.name_ru,
      name_en: c.name_en,
      sort_order: c.sort_order,
    }));

    const products: Product[] = (prodRes.data ?? []).map((p) => ({
      id: p.id,
      sku: p.sku,
      slug: p.slug,
      category_id: p.category_id,
      name_uz: p.name_uz,
      name_ru: p.name_ru,
      name_en: p.name_en,
      description_uz: p.description_uz,
      description_ru: p.description_ru,
      description_en: p.description_en,
      price_uzs: Number(p.price_uzs),
      original_price_uzs: p.original_price_uzs !== null ? Number(p.original_price_uzs) : null,
      metal_type: p.metal_type as MetalType,
      weight_grams: p.weight_grams !== null ? Number(p.weight_grams) : null,
      available_sizes: p.available_sizes ?? [],
      stock_quantity: p.stock_quantity,
      is_available: p.is_available,
      is_featured: p.is_featured,
      is_bestseller: p.is_bestseller,
      is_new_arrival: p.is_new_arrival,
      badges: p.badges ?? [],
      hallmark_info: p.hallmark_info,
      care_instructions_uz: p.care_instructions_uz,
      care_instructions_ru: p.care_instructions_ru,
      exchange_eligible: p.exchange_eligible,
      popularity_score: p.popularity_score,
      created_at: p.created_at,
      images: (imgMap.get(p.id) ?? []).sort((a, b) => a.sort_order - b.sort_order),
    }));

    const orders: OrderRecord[] = (ordRes.data ?? []).map((o) => ({
      id: o.id,
      order_number: o.order_number,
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
      promo_code: o.promo_code,
      subtotal_uzs: Number(o.subtotal_uzs),
      discount_uzs: Number(o.discount_uzs),
      total_uzs: Number(o.total_uzs),
      status: o.status as OrderStatus,
      source: o.source as "web" | "telegram_mini_app",
      telegram_notified: o.telegram_notified,
      created_at: o.created_at,
      items: itemsByOrder.get(o.id) ?? [],
    }));

    const promotions: PromotionRecord[] = (promoRes.data ?? []).map((pr) => ({
      id: pr.id,
      code: pr.code,
      discount_type: pr.discount_type as "percentage" | "fixed",
      discount_value: Number(pr.discount_value),
      min_order_uzs: Number(pr.min_order_uzs),
      max_uses: pr.max_uses,
      used_count: pr.used_count,
      expires_at: pr.expires_at,
      is_active: pr.is_active,
      created_at: pr.created_at,
    }));

    const s = setRes.data;
    const settings: StoreSettings | null = s
      ? {
          id: s.id,
          brand_name: s.brand_name,
          phone: s.phone,
          instagram_handle: s.instagram_handle,
          instagram_url: s.instagram_url,
          telegram_contact: s.telegram_contact,
          city: s.city,
          delivery_fees: s.delivery_fees as unknown as DeliveryFees,
          delivery_descriptions_uz: s.delivery_descriptions_uz as unknown as DeliveryDescriptions,
          delivery_descriptions_ru: s.delivery_descriptions_ru as unknown as DeliveryDescriptions,
          payment_options: s.payment_options as unknown as PaymentOptions,
          default_language: s.default_language as Language,
          exchange_policy_uz: s.exchange_policy_uz,
          exchange_policy_ru: s.exchange_policy_ru,
          site_content: mergeSiteContent(s.site_content),
        }
      : null;

    return { categories, products, orders, promotions, settings };
  });

const saveProductSchema = z.object({
  id: z.string().uuid().optional(),
  sku: z.string().trim().min(2).max(60),
  slug: z.string().trim().min(2).max(120),
  category_id: z.string().uuid().nullable(),
  name_uz: z.string().trim().min(2).max(200),
  name_ru: z.string().trim().min(2).max(200),
  name_en: z.string().trim().max(200).nullable().optional(),
  description_uz: z.string().max(2000),
  description_ru: z.string().max(2000),
  description_en: z.string().max(2000).nullable().optional(),
  price_uzs: z.number().int().min(0),
  original_price_uzs: z.number().int().min(0).nullable(),
  metal_type: z.enum(["925_sterling_silver", "gold_tone_925_silver", "gold_plated_925_silver"]),
  weight_grams: z.number().min(0).nullable(),
  available_sizes: z.array(z.string()),
  stock_quantity: z.number().int().min(0),
  is_available: z.boolean(),
  is_featured: z.boolean(),
  is_bestseller: z.boolean(),
  is_new_arrival: z.boolean(),
  badges: z.array(z.string()),
  hallmark_info: z.string().max(60).nullable(),
  care_instructions_uz: z.string().max(1000).nullable(),
  care_instructions_ru: z.string().max(1000).nullable(),
  exchange_eligible: z.boolean(),
  images: z.array(
    z.object({
      url: z.string().min(1),
      storage_path: z.string().nullable(),
    })
  ),
});

export const saveProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: z.infer<typeof saveProductSchema>) => saveProductSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);

    const payload = {
      sku: data.sku,
      slug: data.slug,
      category_id: data.category_id,
      name_uz: data.name_uz,
      name_ru: data.name_ru,
      name_en: data.name_en ?? null,
      description_uz: data.description_uz,
      description_ru: data.description_ru,
      description_en: data.description_en ?? null,
      price_uzs: data.price_uzs,
      original_price_uzs: data.original_price_uzs,
      metal_type: data.metal_type,
      weight_grams: data.weight_grams,
      available_sizes: data.available_sizes,
      stock_quantity: data.stock_quantity,
      is_available: data.is_available,
      is_featured: data.is_featured,
      is_bestseller: data.is_bestseller,
      is_new_arrival: data.is_new_arrival,
      badges: data.badges,
      hallmark_info: data.hallmark_info,
      care_instructions_uz: data.care_instructions_uz,
      care_instructions_ru: data.care_instructions_ru,
      exchange_eligible: data.exchange_eligible,
      updated_at: new Date().toISOString(),
    };

    let productId = data.id;
    if (productId) {
      const { error } = await context.supabase
        .from("products")
        .update(payload)
        .eq("id", productId);
      if (error) throw new Error(error.message);
    } else {
      const { data: created, error } = await context.supabase
        .from("products")
        .insert(payload)
        .select("id")
        .single();
      if (error || !created) throw new Error(error?.message ?? "Failed to create product");
      productId = created.id;
    }

    await context.supabase.from("product_images").delete().eq("product_id", productId);
    if (data.images.length > 0) {
      const { error: imgErr } = await context.supabase.from("product_images").insert(
        data.images.map((img, idx) => ({
          product_id: productId!,
          url: img.url,
          storage_path: img.storage_path,
          alt_uz: data.name_uz,
          alt_ru: data.name_ru,
          sort_order: idx,
        }))
      );
      if (imgErr) throw new Error(imgErr.message);
    }

    return { id: productId };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: { id: string; status: OrderStatus }) =>
      z
        .object({
          id: z.string().uuid(),
          status: z.enum(["new", "confirmed", "processing", "shipping", "delivered", "cancelled"]),
        })
        .parse(input)
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("orders")
      .update({ status: data.status, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const promoSchema = z.object({
  id: z.string().uuid().optional(),
  code: z.string().trim().min(2).max(40),
  discount_type: z.enum(["percentage", "fixed"]),
  discount_value: z.number().positive(),
  min_order_uzs: z.number().int().min(0),
  max_uses: z.number().int().positive().nullable(),
  expires_at: z.string().nullable(),
  is_active: z.boolean(),
});

export const savePromotion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: z.infer<typeof promoSchema>) => promoSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const payload = {
      code: data.code.toUpperCase(),
      discount_type: data.discount_type,
      discount_value: data.discount_value,
      min_order_uzs: data.min_order_uzs,
      max_uses: data.max_uses,
      expires_at: data.expires_at,
      is_active: data.is_active,
    };
    if (data.id) {
      const { error } = await context.supabase.from("promotions").update(payload).eq("id", data.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await context.supabase.from("promotions").insert(payload);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const deletePromotion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("promotions").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateStoreSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: StoreSettings) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("store_settings")
      .update({
        phone: data.phone,
        instagram_handle: data.instagram_handle,
        instagram_url: data.instagram_url,
        telegram_contact: data.telegram_contact,
        delivery_fees: data.delivery_fees as unknown as Record<string, number | null>,
        delivery_descriptions_uz: data.delivery_descriptions_uz as unknown as Record<string, string>,
        delivery_descriptions_ru: data.delivery_descriptions_ru as unknown as Record<string, string>,
        payment_options: data.payment_options as unknown as Record<string, boolean>,
        default_language: data.default_language,
        exchange_policy_uz: data.exchange_policy_uz,
        exchange_policy_ru: data.exchange_policy_ru,
        site_content: data.site_content as unknown as Json,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    if (error) throw new Error(error.message);
    return { ok: true };
  });