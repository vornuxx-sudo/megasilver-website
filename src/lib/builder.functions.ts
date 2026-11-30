import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import type { Database, Json } from "@/integrations/supabase/types";
import type {
  HomeSectionConfig,
  HomeSectionId,
  SectionTemplateRecord,
  SiteContent,
  StaffPermissions,
  StaffRoleLevel,
  StoreMediaRecord,
  StorePageRecord,
} from "./types";
import {
  DEFAULT_ADMIN_PERMISSIONS,
  DEFAULT_DEVELOPER_PERMISSIONS,
  FULL_OWNER_PERMISSIONS,
  mergeSiteContent,
  normalizeSections,
} from "./cms-defaults";
import { validateCustomCss } from "./theme-engine";

const RESERVED_SLUGS = new Set([
  "admin",
  "account",
  "checkout",
  "catalog",
  "product",
  "wishlist",
  "reset-password",
  "api",
  "p",
  "auth",
]);

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "video/mp4",
  "video/webm",
]);

function createPublicServerClient() {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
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

async function assertBuilderAccess(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  userId: string,
  emailFromClaims: string | null,
  anyOf: Array<keyof StaffPermissions | "owner">
): Promise<{ userId: string; email: string; roleLevel: StaffRoleLevel; permissions: StaffPermissions }> {
  const [{ data: isAdmin }, { data: member }] = await Promise.all([
    supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
    supabase.from("admin_members").select("*").eq("user_id", userId).maybeSingle(),
  ]);
  if (!isAdmin && !member) throw new Error("Unauthorized: staff access required");
  const roleLevel = (member?.role_level as StaffRoleLevel | undefined) ?? "admin";
  const base =
    roleLevel === "owner"
      ? FULL_OWNER_PERMISSIONS
      : roleLevel === "developer"
        ? DEFAULT_DEVELOPER_PERMISSIONS
        : DEFAULT_ADMIN_PERMISSIONS;
  const partial = (member?.permissions && typeof member.permissions === "object"
    ? member.permissions
    : {}) as Partial<StaffPermissions>;
  const permissions: StaffPermissions =
    roleLevel === "owner" ? FULL_OWNER_PERMISSIONS : { ...base, ...partial, staff: false };

  const allowed =
    roleLevel === "owner" ||
    anyOf.some((perm) => perm !== "owner" && Boolean(permissions[perm]));
  if (!allowed) {
    throw new Error("Forbidden: insufficient Store Builder permissions");
  }
  return {
    userId,
    email: member?.email ?? emailFromClaims ?? "staff",
    roleLevel,
    permissions,
  };
}

async function recordBuilderLog(
  actor: { userId: string; email: string; roleLevel: StaffRoleLevel },
  action: string,
  entityType: string,
  entityId: string | null,
  details: string
) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin.from("admin_activity_logs").insert({
    actor_id: actor.userId,
    actor_email: actor.email,
    actor_role: actor.roleLevel,
    action,
    entity_type: entityType,
    entity_id: entityId,
    details: { note: details } as Json,
  });
}

function decodeBase64ToBytes(base64: string): Uint8Array {
  const clean = base64.includes(",") ? base64.slice(base64.indexOf(",") + 1) : base64;
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

export const getStoreBuilderAssets = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertBuilderAccess(
      context.supabase,
      context.userId,
      (context.claims?.email as string | undefined) ?? null,
      ["design", "content", "developer_tools", "products"]
    );
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [pagesRes, mediaRes, templatesRes] = await Promise.all([
      supabaseAdmin.from("store_pages").select("*").order("updated_at", { ascending: false }),
      supabaseAdmin.from("store_media").select("*").order("created_at", { ascending: false }).limit(200),
      supabaseAdmin.from("section_templates").select("*").order("created_at", { ascending: false }),
    ]);

    const pages: StorePageRecord[] = (pagesRes.data ?? []).map((p) => ({
      id: p.id,
      slug: p.slug,
      title_uz: p.title_uz,
      title_ru: p.title_ru,
      title_en: p.title_en,
      meta_description: p.meta_description,
      sections: normalizeSections(p.sections),
      draft_sections: p.draft_sections ? normalizeSections(p.draft_sections) : null,
      is_published: p.is_published,
      created_at: p.created_at,
      updated_at: p.updated_at,
    }));

    const media: StoreMediaRecord[] = (mediaRes.data ?? []).map((m) => ({
      id: m.id,
      name: m.name,
      folder: m.folder,
      storage_path: m.storage_path,
      url: m.url,
      mime_type: m.mime_type,
      size_bytes: m.size_bytes,
      alt_text: m.alt_text,
      uploaded_by_email: m.uploaded_by_email,
      created_at: m.created_at,
    }));

    const templates: SectionTemplateRecord[] = (templatesRes.data ?? []).map((t) => ({
      id: t.id,
      name: t.name,
      section_type: t.section_type as HomeSectionId,
      config: t.config as unknown as HomeSectionConfig,
      created_by_email: t.created_by_email,
      created_at: t.created_at,
    }));

    return { pages, media, templates };
  });

export const getPublicStorePage = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => z.object({ slug: z.string().min(1).max(80) }).parse(data))
  .handler(async ({ data }) => {
    const slug = data.slug.trim().toLowerCase();
    const client = createPublicServerClient();
    const { data: row } = await client
      .from("store_pages")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();
    if (!row) return null;
    return {
      id: row.id,
      slug: row.slug,
      title_uz: row.title_uz,
      title_ru: row.title_ru,
      title_en: row.title_en,
      meta_description: row.meta_description,
      sections: normalizeSections(row.sections),
      draft_sections: null,
      is_published: row.is_published,
      created_at: row.created_at,
      updated_at: row.updated_at,
    } satisfies StorePageRecord;
  });

const pageInputSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().min(2).max(60),
  title_uz: z.string().min(1).max(140),
  title_ru: z.string().min(1).max(140),
  title_en: z.string().min(1).max(140),
  meta_description: z.string().max(300).optional(),
  sections: z.array(z.unknown()),
  publish: z.boolean().optional(),
});

export const saveStorePage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => pageInputSchema.parse(d))
  .handler(async ({ data, context }) => {
    const staff = await assertBuilderAccess(
      context.supabase,
      context.userId,
      (context.claims?.email as string | undefined) ?? null,
      ["content", "design"]
    );
    const cleanSlug = data.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!cleanSlug || RESERVED_SLUGS.has(cleanSlug)) {
      throw new Error(`Slug "${cleanSlug || data.slug}" is reserved or invalid.`);
    }
    const normalized = normalizeSections(data.sections);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const now = new Date().toISOString();

    if (data.id) {
      const patch: Database["public"]["Tables"]["store_pages"]["Update"] = {
        slug: cleanSlug,
        title_uz: data.title_uz.trim(),
        title_ru: data.title_ru.trim(),
        title_en: data.title_en.trim(),
        meta_description: (data.meta_description ?? "").trim(),
        updated_at: now,
      };
      if (data.publish) {
        patch.sections = normalized as unknown as Json;
        patch.draft_sections = null;
        patch.is_published = true;
      } else {
        patch.draft_sections = normalized as unknown as Json;
      }
      const { data: updated, error } = await supabaseAdmin
        .from("store_pages")
        .update(patch)
        .eq("id", data.id)
        .select("*")
        .single();
      if (error || !updated) throw new Error(error?.message ?? "Failed to save page");
      await recordBuilderLog(
        staff,
        data.publish ? "publish_page" : "save_page_draft",
        "store_page",
        updated.id,
        `${data.publish ? "Published" : "Saved draft for"} /p/${cleanSlug}`
      );
      return updated.id;
    } else {
      const { data: created, error } = await supabaseAdmin
        .from("store_pages")
        .insert({
          slug: cleanSlug,
          title_uz: data.title_uz.trim(),
          title_ru: data.title_ru.trim(),
          title_en: data.title_en.trim(),
          meta_description: (data.meta_description ?? "").trim(),
          sections: (data.publish ? normalized : []) as unknown as Json,
          draft_sections: (data.publish ? null : normalized) as unknown as Json,
          is_published: Boolean(data.publish),
        })
        .select("*")
        .single();
      if (error || !created) throw new Error(error?.message ?? "Failed to create page");
      await recordBuilderLog(staff, "create_page", "store_page", created.id, `Created page /p/${cleanSlug}`);
      return created.id;
    }
  });

export const toggleStorePagePublish = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; publish: boolean }) =>
    z.object({ id: z.string().uuid(), publish: z.boolean() }).parse(d)
  )
  .handler(async ({ data, context }) => {
    const staff = await assertBuilderAccess(
      context.supabase,
      context.userId,
      (context.claims?.email as string | undefined) ?? null,
      ["content", "design"]
    );
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin
      .from("store_pages")
      .select("*")
      .eq("id", data.id)
      .single();
    if (!existing) throw new Error("Page not found");
    const patch: Database["public"]["Tables"]["store_pages"]["Update"] = {
      is_published: data.publish,
      updated_at: new Date().toISOString(),
    };
    if (data.publish && existing.draft_sections) {
      patch.sections = existing.draft_sections;
      patch.draft_sections = null;
    }
    const { error } = await supabaseAdmin.from("store_pages").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    await recordBuilderLog(
      staff,
      data.publish ? "publish_page" : "unpublish_page",
      "store_page",
      data.id,
      `${data.publish ? "Published" : "Unpublished"} /p/${existing.slug}`
    );
    return { ok: true };
  });

export const deleteStorePage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const staff = await assertBuilderAccess(
      context.supabase,
      context.userId,
      (context.claims?.email as string | undefined) ?? null,
      ["content", "design"]
    );
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("store_pages").select("slug").eq("id", data.id).maybeSingle();
    const { error } = await supabaseAdmin.from("store_pages").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    await recordBuilderLog(staff, "delete_page", "store_page", data.id, `Deleted page /p/${row?.slug ?? data.id}`);
    return { ok: true };
  });

export const uploadStoreMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (d: {
      name: string;
      folder: string;
      mimeType: string;
      base64: string;
      altText?: string;
      replaceId?: string;
    }) =>
      z
        .object({
          name: z.string().min(1).max(140),
          folder: z.string().min(1).max(40),
          mimeType: z.string(),
          base64: z.string().min(10),
          altText: z.string().max(200).optional(),
          replaceId: z.string().uuid().optional(),
        })
        .parse(d)
  )
  .handler(async ({ data, context }) => {
    const staff = await assertBuilderAccess(
      context.supabase,
      context.userId,
      (context.claims?.email as string | undefined) ?? null,
      ["content", "design", "products"]
    );
    if (!ALLOWED_MIME.has(data.mimeType)) {
      throw new Error("Unsupported image format. Please upload JPG, PNG, WebP, GIF, or AVIF.");
    }
    const bytes = decodeBase64ToBytes(data.base64);
    if (bytes.byteLength > 8 * 1024 * 1024) {
      throw new Error("Image exceeds 8MB limit.");
    }
    const safeFolder = data.folder.toLowerCase().replace(/[^a-z0-9_-]/g, "") || "general";
    const safeName = data.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || "image.jpg";
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    if (data.replaceId) {
      const { data: existing } = await supabaseAdmin
        .from("store_media")
        .select("*")
        .eq("id", data.replaceId)
        .maybeSingle();
      if (existing) {
        const { error: upErr } = await supabaseAdmin.storage
          .from("product-images")
          .upload(existing.storage_path, bytes, { contentType: data.mimeType, upsert: true });
        if (upErr) throw new Error(upErr.message);
        const { data: updated, error: dbErr } = await supabaseAdmin
          .from("store_media")
          .update({
            mime_type: data.mimeType,
            size_bytes: bytes.byteLength,
            alt_text: data.altText ?? existing.alt_text,
          })
          .eq("id", existing.id)
          .select("*")
          .single();
        if (dbErr || !updated) throw new Error(dbErr?.message ?? "Replace failed");
        await recordBuilderLog(staff, "replace_media", "store_media", updated.id, `Replaced ${updated.name}`);
        return updated satisfies StoreMediaRecord;
      }
    }

    const storagePath = `media/${safeFolder}/${Date.now()}-${safeName}`;
    const { error: upErr } = await supabaseAdmin.storage
      .from("product-images")
      .upload(storagePath, bytes, { contentType: data.mimeType, upsert: false });
    if (upErr) throw new Error(upErr.message);

    const publicUrl = `/api/public/media/${storagePath}`;
    const { data: inserted, error: dbErr } = await supabaseAdmin
      .from("store_media")
      .insert({
        name: data.name.trim(),
        folder: safeFolder,
        storage_path: storagePath,
        url: publicUrl,
        mime_type: data.mimeType,
        size_bytes: bytes.byteLength,
        alt_text: (data.altText ?? "").trim(),
        uploaded_by_email: staff.email,
      })
      .select("*")
      .single();
    if (dbErr || !inserted) throw new Error(dbErr?.message ?? "Failed to save media record");
    await recordBuilderLog(staff, "upload_media", "store_media", inserted.id, `Uploaded ${inserted.name} to ${safeFolder}`);
    return inserted satisfies StoreMediaRecord;
  });

export const updateStoreMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; name: string; folder: string; alt_text: string }) =>
    z
      .object({
        id: z.string().uuid(),
        name: z.string().min(1).max(140),
        folder: z.string().min(1).max(40),
        alt_text: z.string().max(200),
      })
      .parse(d)
  )
  .handler(async ({ data, context }) => {
    const staff = await assertBuilderAccess(
      context.supabase,
      context.userId,
      (context.claims?.email as string | undefined) ?? null,
      ["content", "design"]
    );
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const safeFolder = data.folder.toLowerCase().replace(/[^a-z0-9_-]/g, "") || "general";
    const { error } = await supabaseAdmin
      .from("store_media")
      .update({ name: data.name.trim(), folder: safeFolder, alt_text: data.alt_text.trim() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    await recordBuilderLog(staff, "update_media", "store_media", data.id, `Updated media ${data.name}`);
    return { ok: true };
  });

export const deleteStoreMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const staff = await assertBuilderAccess(
      context.supabase,
      context.userId,
      (context.claims?.email as string | undefined) ?? null,
      ["content", "design"]
    );
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: media } = await supabaseAdmin.from("store_media").select("*").eq("id", data.id).maybeSingle();
    if (!media) throw new Error("Media not found");

    // Protect published storefront & pages from broken images
    const [settingsRes, pagesRes] = await Promise.all([
      supabaseAdmin.from("store_settings").select("site_content").eq("id", 1).maybeSingle(),
      supabaseAdmin.from("store_pages").select("slug, sections").eq("is_published", true),
    ]);
    const publishedJson = JSON.stringify(settingsRes.data?.site_content ?? {});
    if (publishedJson.includes(media.url) || publishedJson.includes(media.storage_path)) {
      throw new Error("This image is currently used on the published storefront. Replace it before deleting.");
    }
    for (const p of pagesRes.data ?? []) {
      const pageJson = JSON.stringify(p.sections ?? []);
      if (pageJson.includes(media.url) || pageJson.includes(media.storage_path)) {
        throw new Error(`This image is used on published page /p/${p.slug}. Replace it before deleting.`);
      }
    }

    await supabaseAdmin.storage.from("product-images").remove([media.storage_path]);
    const { error } = await supabaseAdmin.from("store_media").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    await recordBuilderLog(staff, "delete_media", "store_media", data.id, `Deleted media ${media.name}`);
    return { ok: true };
  });

export const saveSectionTemplate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { name: string; section_type: string; config: unknown }) =>
    z.object({ name: z.string().min(1).max(100), section_type: z.string().min(1), config: z.unknown() }).parse(d)
  )
  .handler(async ({ data, context }) => {
    const staff = await assertBuilderAccess(
      context.supabase,
      context.userId,
      (context.claims?.email as string | undefined) ?? null,
      ["content", "design"]
    );
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: inserted, error } = await supabaseAdmin
      .from("section_templates")
      .insert({
        name: data.name.trim(),
        section_type: data.section_type,
        config: data.config as Json,
        created_by_email: staff.email,
      })
      .select("*")
      .single();
    if (error || !inserted) throw new Error(error?.message ?? "Failed to save template");
    await recordBuilderLog(staff, "save_section_template", "section_template", inserted.id, `Saved template ${data.name}`);
    return inserted.id;
  });

export const deleteSectionTemplate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const staff = await assertBuilderAccess(
      context.supabase,
      context.userId,
      (context.claims?.email as string | undefined) ?? null,
      ["content", "design"]
    );
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("section_templates").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    await recordBuilderLog(staff, "delete_section_template", "section_template", data.id, "Deleted section template");
    return { ok: true };
  });

export const saveValidatedCodeChanges = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { siteContent: SiteContent; publish: boolean; label?: string }) => d)
  .handler(async ({ data, context }) => {
    const staff = await assertBuilderAccess(
      context.supabase,
      context.userId,
      (context.claims?.email as string | undefined) ?? null,
      ["developer_tools", "owner"]
    );
    const merged = mergeSiteContent(data.siteContent);
    const cssCombined = [
      merged.codeOverrides?.globalCss ?? "",
      merged.codeOverrides?.responsiveCss ?? "",
      merged.codeOverrides?.animationsCss ?? "",
    ].join("\n");
    const check = validateCustomCss(cssCombined);
    if (!check.valid) {
      throw new Error(`Code validation failed: ${check.error}`);
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (!data.publish) {
      const { error } = await supabaseAdmin
        .from("store_settings")
        .update({ draft_site_content: merged as unknown as Json, updated_at: new Date().toISOString() })
        .eq("id", 1);
      if (error) throw new Error(error.message);
      await recordBuilderLog(staff, "save_code_draft", "store_settings", "1", "Saved validated code draft");
      return { ok: true, published: false };
    }

    const { data: current } = await supabaseAdmin
      .from("store_settings")
      .select("published_version")
      .eq("id", 1)
      .maybeSingle();
    const nextVersion = (current?.published_version ?? 1) + 1;
    const { error: upErr } = await supabaseAdmin
      .from("store_settings")
      .update({
        site_content: merged as unknown as Json,
        draft_site_content: null,
        published_version: nextVersion,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    if (upErr) throw new Error(upErr.message);

    await supabaseAdmin.from("site_versions").insert({
      version_number: nextVersion,
      label: data.label?.trim() || `Code Publish v${nextVersion}`,
      site_content: merged as unknown as Json,
      published_by: staff.userId,
      published_by_email: staff.email,
    });
    await recordBuilderLog(staff, "publish_code", "store_settings", "1", `Published validated code v${nextVersion}`);
    return { ok: true, published: true, version: nextVersion };
  });