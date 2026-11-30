import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import type { Database, Json } from "@/integrations/supabase/types";
import type {
  ActivityLogRecord,
  AdminMemberRecord,
  Category,
  CustomerSummary,
  DeliveryDescriptions,
  DeliveryFees,
  DeliveryMethod,
  Language,
  MetalType,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  PaymentDetails,
  PaymentMethod,
  PaymentOptions,
  Product,
  ProductImage,
  PromotionRecord,
  SavedThemePreset,
  SiteContent,
  SiteVersionRecord,
  StaffPermissions,
  StaffRoleLevel,
  StoreSettings,
} from "./types";
import {
  BUILTIN_THEME_PRESETS,
  DEFAULT_ADMIN_PERMISSIONS,
  DEFAULT_DEVELOPER_PERMISSIONS,
  FULL_OWNER_PERMISSIONS,
  mergePaymentDetails,
  mergeSiteContent,
} from "./cms-defaults";

interface StaffContext {
  userId: string;
  email: string;
  roleLevel: StaffRoleLevel;
  permissions: StaffPermissions;
}

function normalizePermissions(raw: unknown, roleLevel: StaffRoleLevel): StaffPermissions {
  if (roleLevel === "owner") return FULL_OWNER_PERMISSIONS;
  const base = roleLevel === "developer" ? DEFAULT_DEVELOPER_PERMISSIONS : DEFAULT_ADMIN_PERMISSIONS;
  const partial = (raw && typeof raw === "object" ? raw : {}) as Partial<StaffPermissions>;
  return { ...base, ...partial, staff: false };
}

async function resolveStaff(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  userId: string,
  emailFromClaims: string | null
): Promise<StaffContext | null> {
  const [{ data: isAdmin }, { data: member }] = await Promise.all([
    supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
    supabase.from("admin_members").select("*").eq("user_id", userId).maybeSingle(),
  ]);

  if (!isAdmin && !member) return null;

  const roleLevel = (member?.role_level as StaffRoleLevel | undefined) ?? "admin";
  return {
    userId,
    email: member?.email ?? emailFromClaims ?? "staff",
    roleLevel,
    permissions: normalizePermissions(member?.permissions, roleLevel),
  };
}

async function assertPermission(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  userId: string,
  emailFromClaims: string | null,
  required?: keyof StaffPermissions | "owner"
): Promise<StaffContext> {
  const staff = await resolveStaff(supabase, userId, emailFromClaims);
  if (!staff) throw new Error("Unauthorized: admin access required");
  if (required === "owner" && staff.roleLevel !== "owner") {
    throw new Error("Forbidden: Owner access required");
  }
  if (required && required !== "owner" && staff.roleLevel !== "owner" && !staff.permissions[required]) {
    throw new Error(`Forbidden: missing '${required}' permission`);
  }
  return staff;
}

async function verifyReauthPassword(email: string, password: string): Promise<void> {
  if (!password || password.length < 4) {
    throw new Error("Reauthentication password is required for this sensitive action.");
  }
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const authClient = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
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
  const { error } = await authClient.auth.signInWithPassword({ email, password });
  if (error) {
    throw new Error("Reauthentication failed: incorrect password.");
  }
}

async function logAdminActivity(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  staff: StaffContext,
  action: string,
  entityType: string,
  entityId: string | null,
  details: Record<string, unknown> = {}
) {
  await supabase.from("admin_activity_logs").insert({
    actor_id: staff.userId,
    actor_email: staff.email,
    actor_role: staff.roleLevel,
    action,
    entity_type: entityType,
    entity_id: entityId,
    details: details as unknown as Json,
  });
}

export const checkAdminAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await resolveStaff(context.supabase, context.userId, email);
    return {
      isAdmin: Boolean(staff),
      roleLevel: staff?.roleLevel ?? null,
      permissions: staff?.permissions ?? null,
      userId: context.userId,
      email,
    };
  });

export const getAdminDashboardData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email);
    const canOrders = staff.roleLevel === "owner" || staff.permissions.orders || staff.permissions.customers;
    const canPayments = staff.roleLevel === "owner" || staff.permissions.payments;
    const canLogs = staff.roleLevel === "owner" || staff.permissions.logs;
    const canStaff = staff.roleLevel === "owner";

    const [catRes, prodRes, imgRes, ordRes, itemRes, promoRes, setRes, verRes, logRes, staffRes] =
      await Promise.all([
        context.supabase.from("categories").select("*").order("sort_order", { ascending: true }),
        context.supabase.from("products").select("*").order("created_at", { ascending: false }).limit(200),
        context.supabase.from("product_images").select("*").order("sort_order", { ascending: true }).limit(500),
        canOrders
          ? context.supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200)
          : Promise.resolve({ data: [] }),
        canOrders
          ? context.supabase.from("order_items").select("*").limit(1000)
          : Promise.resolve({ data: [] }),
        context.supabase.from("promotions").select("*").order("created_at", { ascending: false }).limit(100),
        context.supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
        context.supabase.from("site_versions").select("*").order("created_at", { ascending: false }).limit(25),
        canLogs
          ? context.supabase.from("admin_activity_logs").select("*").order("created_at", { ascending: false }).limit(100)
          : Promise.resolve({ data: [] }),
        canStaff
          ? context.supabase.from("admin_members").select("*").order("created_at", { ascending: true })
          : Promise.resolve({ data: [] }),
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

    const customerMap = new Map<string, CustomerSummary>();
    for (const o of orders) {
      const key = o.customer_phone;
      const existing = customerMap.get(key);
      const spent = o.status !== "cancelled" ? o.total_uzs : 0;
      if (!existing) {
        customerMap.set(key, {
          phone: o.customer_phone,
          full_name: o.customer_name,
          telegram_username: o.telegram_username,
          order_count: 1,
          total_spent_uzs: spent,
          last_order_at: o.created_at,
        });
      } else {
        existing.order_count += 1;
        existing.total_spent_uzs += spent;
      }
    }
    const customers = Array.from(customerMap.values());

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
    const rawPayment = mergePaymentDetails(s?.payment_details);
    const safePayment: PaymentDetails = canPayments
      ? rawPayment
      : { ...rawPayment, card_number: rawPayment.card_number ? "•••• •••• •••• ••••" : "" };

    const rawSavedThemes = Array.isArray(s?.saved_themes)
      ? (s.saved_themes as unknown as SavedThemePreset[])
      : [];
    const savedThemes = rawSavedThemes.length > 0 ? rawSavedThemes : BUILTIN_THEME_PRESETS;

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
          draft_site_content: s.draft_site_content ? mergeSiteContent(s.draft_site_content) : null,
          saved_themes: savedThemes,
          payment_details: safePayment,
          published_version: s.published_version ?? 1,
        }
      : null;

    const versions: SiteVersionRecord[] = (verRes.data ?? []).map((v) => ({
      id: v.id,
      version_number: v.version_number,
      label: v.label,
      site_content: mergeSiteContent(v.site_content),
      published_by_email: v.published_by_email,
      created_at: v.created_at,
    }));

    const activityLogs: ActivityLogRecord[] = (logRes.data ?? []).map((l) => ({
      id: l.id,
      actor_email: l.actor_email,
      actor_role: l.actor_role,
      action: l.action,
      entity_type: l.entity_type,
      entity_id: l.entity_id,
      details: JSON.stringify(l.details ?? {}),
      created_at: l.created_at,
    }));

    const staffMembers: AdminMemberRecord[] = (staffRes.data ?? []).map((m) => {
      const rl = (m.role_level as StaffRoleLevel) ?? "admin";
      return {
        user_id: m.user_id,
        email: m.email,
        role_level: rl,
        permissions: normalizePermissions(m.permissions, rl),
        created_at: m.created_at,
      };
    });

    return {
      staff,
      categories,
      products,
      orders,
      customers,
      promotions,
      settings,
      versions,
      activityLogs,
      staffMembers,
    };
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
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "products");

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

    await logAdminActivity(
      context.supabase,
      staff,
      data.id ? "product.updated" : "product.created",
      "product",
      productId ?? null,
      { sku: data.sku, price_uzs: data.price_uzs, stock_quantity: data.stock_quantity }
    );

    return { id: productId };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "products");
    const { error } = await context.supabase.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    await logAdminActivity(context.supabase, staff, "product.deleted", "product", data.id);
    return { ok: true };
  });

const categoryUpdateSchema = z.object({
  id: z.string().uuid(),
  name_uz: z.string().trim().min(1).max(120),
  name_ru: z.string().trim().min(1).max(120),
  name_en: z.string().trim().max(120).nullable(),
});

export const updateCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: z.infer<typeof categoryUpdateSchema>) => categoryUpdateSchema.parse(input))
  .handler(async ({ data, context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "content");
    const { error } = await context.supabase
      .from("categories")
      .update({ name_uz: data.name_uz, name_ru: data.name_ru, name_en: data.name_en })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    await logAdminActivity(context.supabase, staff, "category.updated", "category", data.id, {
      name_uz: data.name_uz,
      name_ru: data.name_ru,
    });
    return { ok: true };
  });

export const updateOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      id: string;
      status?: OrderStatus;
      estimated_delivery_at?: string | null;
      delivery_fee_uzs?: number;
    }) =>
      z
        .object({
          id: z.string().uuid(),
          status: z.enum(["new", "confirmed", "processing", "shipping", "delivered", "cancelled"]).optional(),
          estimated_delivery_at: z.string().nullable().optional(),
          delivery_fee_uzs: z.number().int().min(0).max(50_000_000).optional(),
        })
        .parse(input)
  )
  .handler(async ({ data, context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "orders");

    const updates: Database["public"]["Tables"]["orders"]["Update"] = {
      updated_at: new Date().toISOString(),
    };
    if (data.status !== undefined) updates.status = data.status;
    if (data.estimated_delivery_at !== undefined) {
      updates.estimated_delivery_at = data.estimated_delivery_at;
    }
    if (data.delivery_fee_uzs !== undefined) {
      const { data: existing } = await context.supabase
        .from("orders")
        .select("subtotal_uzs, discount_uzs")
        .eq("id", data.id)
        .single();
      if (existing) {
        updates.delivery_fee_uzs = data.delivery_fee_uzs;
        updates.total_uzs = Math.max(
          0,
          Number(existing.subtotal_uzs) - Number(existing.discount_uzs) + data.delivery_fee_uzs
        );
      }
    }

    // Permission is already verified above. The service client is used because the orders UPDATE
    // RLS policy silently matches 0 rows for staff-owned orders, which made owner test orders "update" without changing.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: target } = await supabaseAdmin
      .from("orders")
      .select("id, user_id, instructions")
      .eq("id", data.id)
      .maybeSingle();
    if (!target) throw new Error("Order not found");
    if (target.user_id === context.userId && !(target.instructions ?? "").startsWith("[TEST ORDER]")) {
      throw new Error("You cannot change your own order. Only [TEST ORDER] orders are allowed.");
    }
    const { data: changed, error } = await supabaseAdmin.from("orders").update(updates).eq("id", data.id).select("id");
    if (error) throw new Error(error.message);
    if (!changed?.length) throw new Error("Order was not updated");
    await logAdminActivity(
      context.supabase,
      staff,
      "order.updated",
      "order",
      data.id,
      updates as Record<string, unknown>
    );
    return { ok: true };
  });

const reviewPaymentSchema = z.object({
  orderId: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
  reason: z.string().trim().max(300).optional(),
});

export const reviewOrderPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: z.infer<typeof reviewPaymentSchema>) => reviewPaymentSchema.parse(input))
  .handler(async ({ data, context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "payments");

    const { data: targetOrder, error: fetchErr } = await context.supabase
      .from("orders")
      .select("id, user_id")
      .eq("id", data.orderId)
      .maybeSingle();
    if (fetchErr) throw new Error(fetchErr.message);
    if (!targetOrder) throw new Error("Order not found");
    if (targetOrder.user_id && targetOrder.user_id === context.userId) {
      throw new Error("Forbidden: you cannot review or approve payment for your own order.");
    }

    const updates: Database["public"]["Tables"]["orders"]["Update"] = {
      payment_status: data.decision,
      payment_reviewed_by: staff.email,
      payment_reviewed_at: new Date().toISOString(),
      payment_rejection_reason: data.decision === "rejected" ? data.reason ?? "Receipt rejected" : null,
      updated_at: new Date().toISOString(),
    };
    if (data.decision === "approved") {
      updates.status = "confirmed";
    }

    const { error } = await context.supabase.from("orders").update(updates).eq("id", data.orderId);
    if (error) throw new Error(error.message);
    await logAdminActivity(context.supabase, staff, `payment.${data.decision}`, "order", data.orderId, {
      reason: data.reason ?? null,
    });
    return { ok: true };
  });

export const getOrderReceiptUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { orderId: string }) => z.object({ orderId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "payments");
    const { data: order } = await context.supabase
      .from("orders")
      .select("payment_receipt_path")
      .eq("id", data.orderId)
      .single();
    if (!order?.payment_receipt_path) {
      throw new Error("No payment receipt uploaded for this order.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: blob, error } = await supabaseAdmin.storage
      .from("payment-receipts")
      .download(order.payment_receipt_path);
    if (error || !blob) throw new Error("Could not load payment receipt");
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    const dataBase64 = btoa(binary);
    const mimeType = blob.type || "application/octet-stream";
    setResponseHeader("Cache-Control", "no-store");
    await logAdminActivity(context.supabase, staff, "payment.receipt_viewed", "order", data.orderId);
    return { dataBase64, mimeType };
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
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "promotions");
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
    await logAdminActivity(
      context.supabase,
      staff,
      data.id ? "promotion.updated" : "promotion.created",
      "promotion",
      data.id ?? payload.code,
      { code: payload.code, is_active: payload.is_active }
    );
    return { ok: true };
  });

export const deletePromotion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "promotions");
    const { error } = await context.supabase.from("promotions").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    await logAdminActivity(context.supabase, staff, "promotion.deleted", "promotion", data.id);
    return { ok: true };
  });

export const saveDraftSiteContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { draft: SiteContent; savedThemes?: SavedThemePreset[] }) => input)
  .handler(async ({ data, context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "design");

    const updates: Database["public"]["Tables"]["store_settings"]["Update"] = {
      draft_site_content: data.draft as unknown as Json,
      updated_at: new Date().toISOString(),
    };
    if (data.savedThemes) {
      updates.saved_themes = data.savedThemes as unknown as Json;
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("store_settings").update(updates).eq("id", 1);
    if (error) throw new Error(error.message);
    await logAdminActivity(context.supabase, staff, "site.draft_saved", "site_content", "1");
    return { ok: true };
  });

export const discardDraftSiteContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "design");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("store_settings")
      .update({ draft_site_content: null, updated_at: new Date().toISOString() })
      .eq("id", 1);
    if (error) throw new Error(error.message);
    await logAdminActivity(context.supabase, staff, "site.draft_discarded", "site_content", "1");
    return { ok: true };
  });

export const publishSiteContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { content: SiteContent; savedThemes?: SavedThemePreset[]; label?: string }) => input)
  .handler(async ({ data, context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "design");

    const { data: current } = await context.supabase
      .from("store_settings")
      .select("published_version, site_content")
      .eq("id", 1)
      .single();

    const nextVersion = (current?.published_version ?? 1) + 1;
    const updates: Database["public"]["Tables"]["store_settings"]["Update"] = {
      site_content: data.content as unknown as Json,
      draft_site_content: null,
      published_version: nextVersion,
      updated_at: new Date().toISOString(),
    };
    if (data.savedThemes) {
      updates.saved_themes = data.savedThemes as unknown as Json;
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("store_settings").update(updates).eq("id", 1);
    if (error) throw new Error(error.message);

    await context.supabase.from("site_versions").insert({
      version_number: nextVersion,
      label: data.label?.trim() || `Version v${nextVersion}`,
      site_content: data.content as unknown as Json,
      published_by: staff.userId,
      published_by_email: staff.email,
    });

    await logAdminActivity(context.supabase, staff, "site.published", "site_content", `v${nextVersion}`, {
      version: nextVersion,
      label: data.label ?? null,
    });
    return { ok: true, version: nextVersion };
  });

export const restoreSiteVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { versionId: string }) => z.object({ versionId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "design");

    const [{ data: versionRow }, { data: current }] = await Promise.all([
      context.supabase.from("site_versions").select("*").eq("id", data.versionId).single(),
      context.supabase.from("store_settings").select("published_version").eq("id", 1).single(),
    ]);
    if (!versionRow) throw new Error("Version not found");

    const nextVersion = (current?.published_version ?? 1) + 1;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("store_settings")
      .update({
        site_content: versionRow.site_content,
        draft_site_content: null,
        published_version: nextVersion,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    if (error) throw new Error(error.message);

    await context.supabase.from("site_versions").insert({
      version_number: nextVersion,
      label: `Restored from v${versionRow.version_number}`,
      site_content: versionRow.site_content,
      published_by: staff.userId,
      published_by_email: staff.email,
    });

    await logAdminActivity(context.supabase, staff, "site.version_restored", "site_version", data.versionId, {
      restored_from: versionRow.version_number,
      new_version: nextVersion,
    });
    return { ok: true, version: nextVersion };
  });

const deliveryFeesSchema = z.object({
  samarkand_courier: z.number().int().min(0).max(50_000_000).nullable(),
  samarkand_pickup: z.number().int().min(0).max(50_000_000).nullable(),
  regional_delivery: z.number().int().min(0).max(50_000_000).nullable(),
});

export const updateStoreSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { settings: StoreSettings; reauthPassword?: string }) => input)
  .handler(async ({ data, context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "settings");
    const s = data.settings;

    if (!s.brand_name.trim() || !s.phone.trim()) {
      throw new Error("Business name and primary phone are required.");
    }
    const validatedDeliveryFees = deliveryFeesSchema.parse(s.delivery_fees);

    // Require reauthentication if payment details are being modified
    const { data: existingRow } = await context.supabase
      .from("store_settings")
      .select("payment_details")
      .eq("id", 1)
      .single();
    const prevPay = JSON.stringify(mergePaymentDetails(existingRow?.payment_details));
    const nextPay = JSON.stringify(mergePaymentDetails(s.payment_details));
    if (prevPay !== nextPay) {
      if (staff.roleLevel !== "owner" && !staff.permissions.payments) {
        throw new Error("Forbidden: missing 'payments' permission");
      }
      await verifyReauthPassword(staff.email, data.reauthPassword ?? "");
    }

    const { error } = await context.supabase
      .from("store_settings")
      .update({
        brand_name: s.brand_name.trim(),
        phone: s.phone.trim(),
        instagram_handle: s.instagram_handle.trim(),
        instagram_url: s.instagram_url.trim(),
        telegram_contact: s.telegram_contact.trim(),
        delivery_fees: validatedDeliveryFees as unknown as Record<string, number | null>,
        delivery_descriptions_uz: s.delivery_descriptions_uz as unknown as Record<string, string>,
        delivery_descriptions_ru: s.delivery_descriptions_ru as unknown as Record<string, string>,
        payment_options: s.payment_options as unknown as Record<string, boolean>,
        payment_details: mergePaymentDetails(s.payment_details) as unknown as Json,
        default_language: s.default_language,
        exchange_policy_uz: s.exchange_policy_uz,
        exchange_policy_ru: s.exchange_policy_ru,
        site_content: s.site_content as unknown as Json,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    if (error) throw new Error(error.message);

    await logAdminActivity(context.supabase, staff, "settings.updated", "store_settings", "1", {
      payment_changed: prevPay !== nextPay,
    });
    return { ok: true };
  });

const staffUpsertSchema = z.object({
  email: z.string().trim().email().max(160),
  roleLevel: z.enum(["admin", "developer"]),
  permissions: z.object({
    products: z.boolean(),
    orders: z.boolean(),
    customers: z.boolean(),
    payments: z.boolean(),
    promotions: z.boolean(),
    design: z.boolean(),
    content: z.boolean(),
    settings: z.boolean(),
    staff: z.boolean(),
    logs: z.boolean(),
    developer_tools: z.boolean(),
  }),
  reauthPassword: z.string().min(4),
});

export const grantOrUpdateStaffMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: z.infer<typeof staffUpsertSchema>) => staffUpsertSchema.parse(input))
  .handler(async ({ data, context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "owner");
    await verifyReauthPassword(staff.email, data.reauthPassword);

    const targetEmail = data.email.toLowerCase();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: usersList, error: listErr } = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 200,
    });
    if (listErr) throw new Error("Could not look up account");
    const targetUser = usersList.users.find((u) => u.email?.toLowerCase() === targetEmail);
    if (!targetUser) {
      throw new Error(
        "That email has not created an account yet. Ask them to sign up on /account first, then grant access here."
      );
    }

    const { data: existingMember } = await supabaseAdmin
      .from("admin_members")
      .select("role_level")
      .eq("user_id", targetUser.id)
      .maybeSingle();
    if (existingMember?.role_level === "owner") {
      throw new Error("Owner accounts cannot be modified here.");
    }

    const safePerms: StaffPermissions = { ...data.permissions, staff: false };
    await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: targetUser.id, role: "admin" }, { onConflict: "user_id,role" });
    const { error: upsertErr } = await supabaseAdmin.from("admin_members").upsert({
      user_id: targetUser.id,
      email: targetEmail,
      role_level: data.roleLevel,
      permissions: safePerms as unknown as Json,
      granted_by: staff.userId,
      updated_at: new Date().toISOString(),
    });
    if (upsertErr) throw new Error(upsertErr.message);

    await logAdminActivity(context.supabase, staff, "staff.updated", "admin_member", targetUser.id, {
      email: targetEmail,
      roleLevel: data.roleLevel,
      permissions: safePerms,
    });
    return { ok: true };
  });

export const revokeStaffMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string; reauthPassword: string }) =>
    z.object({ userId: z.string().uuid(), reauthPassword: z.string().min(4) }).parse(input)
  )
  .handler(async ({ data, context }) => {
    const email = (context.claims as { email?: string })?.email ?? null;
    const staff = await assertPermission(context.supabase, context.userId, email, "owner");
    await verifyReauthPassword(staff.email, data.reauthPassword);

    if (data.userId === staff.userId) {
      throw new Error("You cannot revoke your own owner access.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: target } = await supabaseAdmin
      .from("admin_members")
      .select("role_level, email")
      .eq("user_id", data.userId)
      .maybeSingle();
    if (target?.role_level === "owner") {
      throw new Error("Owner accounts cannot be revoked.");
    }

    await supabaseAdmin.from("admin_members").delete().eq("user_id", data.userId);
    await supabaseAdmin.from("user_roles").delete().eq("user_id", data.userId).eq("role", "admin");

    await logAdminActivity(context.supabase, staff, "staff.revoked", "admin_member", data.userId, {
      email: target?.email ?? null,
    });
    return { ok: true };
  });