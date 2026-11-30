import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { saveProduct } from "@/lib/admin.functions";
import type { Category, MetalType, Product } from "@/lib/types";
import { resolveProductImageUrl } from "@/lib/format";

const BADGE_OPTIONS = ["925 Serebro", "Oltin rang", "Yangi", "Sotuvda", "Chegirma"];

interface ImageDraft {
  url: string;
  storage_path: string | null;
}

export function AdminProductForm({
  product,
  categories,
  onSaved,
  onClose,
}: {
  product: Product | null;
  categories: Category[];
  onSaved: () => void;
  onClose: () => void;
}) {
  const saveFn = useServerFn(saveProduct);
  const [sku, setSku] = useState(product?.sku ?? `MS-${Date.now().toString().slice(-5)}`);
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [categoryId, setCategoryId] = useState<string>(
    product?.category_id ?? categories[0]?.id ?? ""
  );
  const [nameUz, setNameUz] = useState(product?.name_uz ?? "");
  const [nameRu, setNameRu] = useState(product?.name_ru ?? "");
  const [nameEn, setNameEn] = useState(product?.name_en ?? "");
  const [descUz, setDescUz] = useState(product?.description_uz ?? "");
  const [descRu, setDescRu] = useState(product?.description_ru ?? "");
  const [descEn, setDescEn] = useState(product?.description_en ?? "");
  const [priceUzs, setPriceUzs] = useState(String(product?.price_uzs ?? 0));
  const [origPrice, setOrigPrice] = useState(
    product?.original_price_uzs !== null && product?.original_price_uzs !== undefined
      ? String(product.original_price_uzs)
      : ""
  );
  const [metalType, setMetalType] = useState<MetalType>(
    product?.metal_type ?? "925_sterling_silver"
  );
  const [weight, setWeight] = useState(
    product?.weight_grams !== null && product?.weight_grams !== undefined
      ? String(product.weight_grams)
      : ""
  );
  const [sizesStr, setSizesStr] = useState((product?.available_sizes ?? []).join(", "));
  const [stock, setStock] = useState(String(product?.stock_quantity ?? 1));
  const [isAvailable, setIsAvailable] = useState(product?.is_available ?? true);
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false);
  const [isBestseller, setIsBestseller] = useState(product?.is_bestseller ?? false);
  const [isNewArrival, setIsNewArrival] = useState(product?.is_new_arrival ?? true);
  const [badges, setBadges] = useState<string[]>(product?.badges ?? ["925 Serebro"]);
  const [hallmark, setHallmark] = useState(product?.hallmark_info ?? "925");
  const [exchangeEligible, setExchangeEligible] = useState(product?.exchange_eligible ?? true);
  const [images, setImages] = useState<ImageDraft[]>(
    product?.images.map((i) => ({ url: i.url, storage_path: i.storage_path })) ?? []
  );
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (error) throw error;
      setImages((prev) => [
        ...prev,
        { url: `/api/public/media/${encodeURIComponent(path)}`, storage_path: path },
      ]);
      toast.success("Rasm yuklandi");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Yuklashda xatolik");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const cur = next[idx]!;
      next[idx] = next[target]!;
      next[target] = cur;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalSlug =
      slug.trim() ||
      nameUz
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
      `product-${Date.now()}`;

    setSaving(true);
    try {
      await saveFn({
        data: {
          ...(product?.id ? { id: product.id } : {}),
          sku: sku.trim(),
          slug: finalSlug,
          category_id: categoryId || null,
          name_uz: nameUz.trim(),
          name_ru: nameRu.trim() || nameUz.trim(),
          name_en: nameEn.trim() || null,
          description_uz: descUz.trim(),
          description_ru: descRu.trim(),
          description_en: descEn.trim() || null,
          price_uzs: Math.max(0, Math.round(Number(priceUzs) || 0)),
          original_price_uzs: origPrice.trim() ? Math.max(0, Math.round(Number(origPrice))) : null,
          metal_type: metalType,
          weight_grams: weight.trim() ? Number(weight) : null,
          available_sizes: sizesStr
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          stock_quantity: Math.max(0, Math.round(Number(stock) || 0)),
          is_available: isAvailable,
          is_featured: isFeatured,
          is_bestseller: isBestseller,
          is_new_arrival: isNewArrival,
          badges,
          hallmark_info: hallmark.trim() || null,
          care_instructions_uz: product?.care_instructions_uz ?? null,
          care_instructions_ru: product?.care_instructions_ru ?? null,
          exchange_eligible: exchangeEligible,
          images,
        },
      });
      toast.success("Mahsulot saqlandi");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Saqlashda xatolik");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/70 p-4 overflow-y-auto">
      <div
        data-lenis-prevent
        className="my-8 max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-border bg-ivory p-6 sm:p-8"
      >
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2 className="font-editorial text-2xl text-foreground">
            {product ? "Mahsulotni tahrirlash" : "Yangi mahsulot qo'shish"}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5 text-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-sm">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">Nomi (UZ) *</label>
              <input
                required
                value={nameUz}
                onChange={(e) => setNameUz(e.target.value)}
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">Название (RU) *</label>
              <input
                required
                value={nameRu}
                onChange={(e) => setNameRu(e.target.value)}
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">Name (EN)</label>
              <input
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">SKU *</label>
              <input
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">Kategoriya</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_uz} / {c.name_ru}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">Metal turi</label>
              <select
                value={metalType}
                onChange={(e) => setMetalType(e.target.value as MetalType)}
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              >
                <option value="925_sterling_silver">925 Sterling Silver</option>
                <option value="gold_tone_925_silver">Gold-tone 925 Silver</option>
                <option value="gold_plated_925_silver">Gold-plated 925 Silver</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">Narx (UZS) *</label>
              <input
                type="number"
                min={0}
                required
                value={priceUzs}
                onChange={(e) => setPriceUzs(e.target.value)}
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">Eski narx</label>
              <input
                type="number"
                min={0}
                value={origPrice}
                onChange={(e) => setOrigPrice(e.target.value)}
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">Og'irlik (g)</label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">Zaxira (dona)</label>
              <input
                type="number"
                min={0}
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">
                O'lchamlar (vergul bilan: 16, 17, 18)
              </label>
              <input
                value={sizesStr}
                onChange={(e) => setSizesStr(e.target.value)}
                placeholder="16, 17, 18, 19"
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">Slug / Proba</label>
              <div className="mt-1 flex gap-2">
                <input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="auto-slug"
                  className="flex-1 border border-border bg-card px-3 py-2"
                />
                <input
                  value={hallmark}
                  onChange={(e) => setHallmark(e.target.value)}
                  placeholder="925"
                  className="w-20 border border-border bg-card px-2 py-2"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">Tavsif (UZ)</label>
              <textarea
                rows={2}
                value={descUz}
                onChange={(e) => setDescUz(e.target.value)}
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">Описание (RU)</label>
              <textarea
                rows={2}
                value={descRu}
                onChange={(e) => setDescRu(e.target.value)}
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase text-muted-foreground">Description (EN)</label>
              <textarea
                rows={2}
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
                className="mt-1 w-full border border-border bg-card px-3 py-2"
              />
            </div>
          </div>

          {/* Badges & flags */}
          <div className="flex flex-wrap gap-3 text-xs">
            {BADGE_OPTIONS.map((b) => (
              <label key={b} className="flex items-center gap-1.5 border border-border bg-card px-2.5 py-1.5">
                <input
                  type="checkbox"
                  checked={badges.includes(b)}
                  onChange={() =>
                    setBadges((prev) => (prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b]))
                  }
                />
                {b}
              </label>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} />
              Sotuvda (Available)
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={isNewArrival} onChange={(e) => setIsNewArrival(e.target.checked)} />
              Yangi kelgan
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={isBestseller} onChange={(e) => setIsBestseller(e.target.checked)} />
              Best Seller
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              Featured
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={exchangeEligible}
                onChange={(e) => setExchangeEligible(e.target.checked)}
              />
              Eski kumush almashtirish
            </label>
          </div>

          {/* Images */}
          <div className="border-t border-border pt-4">
            <p className="text-xs font-medium uppercase text-muted-foreground">Mahsulot rasmlari / videolari (mp4, webm)</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 border border-obsidian bg-obsidian px-3.5 py-2 text-xs text-ivory">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? "Yuklanmoqda..." : "Fayl yuklash"}
                <input
                  type="file"
                  accept="image/*,video/mp4,video/webm"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Yoki rasm URL manzilini kiriting..."
                className="flex-1 border border-border bg-card px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!urlInput.trim()) return;
                  setImages((prev) => [...prev, { url: urlInput.trim(), storage_path: null }]);
                  setUrlInput("");
                }}
                className="border border-obsidian px-3 py-2 text-xs uppercase"
              >
                Qo'shish
              </button>
            </div>

            {images.length > 0 && (
              <ul className="mt-3 space-y-2">
                {images.map((img, idx) => (
                  <li
                    key={`${img.url}-${idx}`}
                    className="flex items-center justify-between gap-2 border border-border bg-card p-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={resolveProductImageUrl(img.url, img.storage_path)}
                        alt=""
                        className="h-10 w-10 object-cover bg-secondary"
                      />
                      <span className="truncate text-xs text-muted-foreground">{img.url}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => moveImage(idx, -1)} className="p-1 hover:text-gold">
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => moveImage(idx, 1)} className="p-1 hover:text-gold">
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1 text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <button type="button" onClick={onClose} className="border border-border px-5 py-2.5 text-xs uppercase">
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-obsidian px-6 py-2.5 text-xs font-semibold tracking-wider uppercase text-ivory disabled:opacity-50"
            >
              {saving ? "Saqlanmoqda..." : "Saqlash"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}