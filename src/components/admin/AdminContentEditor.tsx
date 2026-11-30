import { useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Save, Send, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Category, HomeSectionId, Language, SiteContent } from "@/lib/types";

const SECTION_LABELS: Record<HomeSectionId, string> = {
  hero: "Hero Banner",
  jewelry_rail: "Silver Display Rail",
  reviews_globe: "Reviews Globe",
  collections: "Featured Collections",
  new_arrivals: "New Arrivals",
  editorial: "Editorial / Brand Story",
  best_sellers: "Best Sellers",
  product_grid: "Custom Product Grid",
  brand_story: "Brand Story & Craft",
  why_choose: "Why Choose Mega Silver",
  authenticity_care: "925 Authenticity, Care & Exchange",
  testimonials: "Client Notes & Highlights",
  instagram: "Instagram Gallery",
  newsletter: "Boutique Updates & VIP",
  faq: "Frequently Asked Questions",
  location_contact: "Samarkand Boutique, Yandex & Contacts",
  custom_banner: "Promotional Banner",
};

export function AdminContentEditor({
  draft,
  categories,
  busy,
  onChangeDraft,
  onSaveDraft,
  onPublish,
  onSaveCategory,
}: {
  draft: SiteContent;
  categories: Category[];
  busy: boolean;
  onChangeDraft: (next: SiteContent) => void;
  onSaveDraft: () => Promise<void>;
  onPublish: (label: string) => Promise<void>;
  onSaveCategory: (cat: { id: string; name_uz: string; name_ru: string; name_en: string | null }) => Promise<void>;
}) {
  const [editLang, setEditLang] = useState<Language>("uz");
  const [uploadingSlot, setUploadingSlot] = useState<"heroUrl" | "editorialUrl" | null>(null);
  const [catEdits, setCatEdits] = useState<Record<string, { uz: string; ru: string; en: string }>>(() =>
    Object.fromEntries(
      categories.map((c) => [c.id, { uz: c.name_uz, ru: c.name_ru, en: c.name_en ?? "" }])
    )
  );

  const uploadBanner = async (slot: "heroUrl" | "editorialUrl", file: File | undefined) => {
    if (!file) return;
    setUploadingSlot(slot);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `site/${slot}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (error) throw error;
      onChangeDraft({
        ...draft,
        images: { ...draft.images, [slot]: `/api/public/media/${encodeURIComponent(path)}` },
      });
      toast.success("Image uploaded — Save Draft or Publish to apply");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingSlot(null);
    }
  };

  type TrilingualCaptionKey = Exclude<keyof SiteContent["captions"], "heroCtaHref">;

  const setCaption = (key: TrilingualCaptionKey, value: string) => {
    onChangeDraft({
      ...draft,
      captions: { ...draft.captions, [key]: { ...draft.captions[key], [editLang]: value } },
    });
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.sections.length) return;
    const copy = [...draft.sections];
    const a = copy[idx]!;
    copy[idx] = copy[target]!;
    copy[target] = a;
    onChangeDraft({ ...draft, sections: copy });
  };

  const toggleSection = (id: HomeSectionId) => {
    onChangeDraft({
      ...draft,
      sections: draft.sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)),
    });
  };

  return (
    <div className="mt-6 space-y-6 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-card p-4">
        <div className="flex items-center gap-2">
          <span className="font-semibold uppercase text-muted-foreground">Editing Language:</span>
          {(["uz", "ru", "en"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setEditLang(code)}
              className={`border px-3 py-1 uppercase ${
                editLang === code ? "border-obsidian bg-obsidian text-ivory" : "border-border bg-ivory"
              }`}
            >
              {code}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void onSaveDraft()}
            className="inline-flex items-center gap-1.5 border border-obsidian px-4 py-2 uppercase hover:bg-obsidian hover:text-ivory disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onPublish("Content update")}
            className="inline-flex items-center gap-1.5 bg-obsidian px-4 py-2 font-semibold uppercase text-ivory disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5 text-gold" />
            Publish Live
          </button>
        </div>
      </div>

      {/* Homepage Sections Order & Visibility */}
      <section className="border border-border bg-card p-5">
        <h2 className="font-editorial text-2xl text-foreground">Homepage Sections (Show / Hide / Reorder)</h2>
        <div className="mt-4 space-y-2">
          {draft.sections.map((sec, idx) => (
            <div
              key={sec.id}
              className="flex items-center justify-between gap-3 border border-border bg-ivory px-3.5 py-2.5"
            >
              <span className={sec.visible ? "font-medium text-foreground" : "line-through text-muted-foreground"}>
                {idx + 1}. {SECTION_LABELS[sec.id]}
              </span>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => moveSection(idx, -1)} className="border border-border p-1.5">
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => moveSection(idx, 1)} className="border border-border p-1.5">
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  className={`inline-flex items-center gap-1 border px-2.5 py-1 uppercase ${
                    sec.visible ? "border-obsidian bg-obsidian text-ivory" : "border-border text-muted-foreground"
                  }`}
                >
                  {sec.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {sec.visible ? "Visible" : "Hidden"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Hero & Editorial Images */}
      <section className="border border-border bg-card p-5">
        <h2 className="font-editorial text-2xl text-foreground">Hero & Editorial Images</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {(
            [
              ["heroUrl", "Hero Banner Image"],
              ["editorialUrl", "Editorial / Brand Story Image"],
            ] as const
          ).map(([slot, label]) => (
            <div key={slot} className="space-y-2 border border-border bg-ivory p-4">
              <p className="font-medium uppercase text-muted-foreground">{label}</p>
              <input
                value={draft.images[slot]}
                onChange={(e) => onChangeDraft({ ...draft, images: { ...draft.images, [slot]: e.target.value } })}
                placeholder="Paste URL or upload file (empty = default)"
                className="w-full border border-border bg-card px-3 py-2"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 bg-obsidian px-3.5 py-2 text-ivory">
                <Upload className="h-3.5 w-3.5" />
                {uploadingSlot === slot ? "Uploading..." : "Upload Image"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void uploadBanner(slot, e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      {/* All Editable Storefront Copy */}
      <section className="border border-border bg-card p-5">
        <h2 className="font-editorial text-2xl text-foreground">Website Copy & Navigation ({editLang.toUpperCase()})</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(
            [
              ["announcement", "Announcement Bar"],
              ["heroEyebrow", "Hero Eyebrow"],
              ["heroHeadline", "Hero Title"],
              ["heroCta", "Hero Button Text"],
              ["navHome", "Nav: Home"],
              ["navCatalog", "Nav: Catalog"],
              ["navWishlist", "Nav: Wishlist"],
              ["collectionsTitle", "Collections Section Title"],
              ["newArrivalsTitle", "New Arrivals Title"],
              ["bestSellersTitle", "Best Sellers Title"],
              ["editorialTitle", "Brand Story Title"],
              ["aboutTitle", "About / Authenticity Title"],
              ["careTitle", "Jewelry Care Title"],
              ["footerHeadline", "Footer Headline"],
              ["footerAccent", "Footer Accent Line"],
              ["footerCta", "Footer Contact Button"],
              ["footerTagline", "Footer Tagline"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block">
              <span className="uppercase text-muted-foreground">{label}</span>
              <input
                value={draft.captions[key][editLang]}
                onChange={(e) => setCaption(key, e.target.value)}
                className="mt-1 w-full border border-border bg-ivory px-3 py-2"
              />
            </label>
          ))}
          <label className="block">
            <span className="uppercase text-muted-foreground">Hero Button Destination URL</span>
            <input
              value={draft.captions.heroCtaHref}
              onChange={(e) =>
                onChangeDraft({ ...draft, captions: { ...draft.captions, heroCtaHref: e.target.value } })
              }
              placeholder="/catalog"
              className="mt-1 w-full border border-border bg-ivory px-3 py-2"
            />
          </label>
          {(
            [
              ["heroSubheadline", "Hero Subtitle"],
              ["editorialBody", "Brand Story Content"],
              ["aboutBody", "About Us / 925 Authenticity Content"],
              ["careBody", "Jewelry Care Information"],
              ["deliveryInfo", "Delivery Information"],
              ["returnPolicy", "Return & Old Silver Exchange Policy"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block sm:col-span-2">
              <span className="uppercase text-muted-foreground">{label}</span>
              <textarea
                rows={2}
                value={draft.captions[key][editLang]}
                onChange={(e) => setCaption(key, e.target.value)}
                className="mt-1 w-full border border-border bg-ivory px-3 py-2"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Category Names */}
      <section className="border border-border bg-card p-5">
        <h2 className="font-editorial text-2xl text-foreground">Category Names (UZ / RU / EN)</h2>
        <div className="mt-4 space-y-2">
          {categories.map((cat) => {
            const row = catEdits[cat.id] ?? { uz: cat.name_uz, ru: cat.name_ru, en: cat.name_en ?? "" };
            return (
              <div key={cat.id} className="grid items-center gap-2 border border-border bg-ivory p-2.5 sm:grid-cols-4">
                <input
                  value={row.uz}
                  onChange={(e) => setCatEdits({ ...catEdits, [cat.id]: { ...row, uz: e.target.value } })}
                  placeholder="UZ"
                  className="border border-border bg-card px-2.5 py-1.5"
                />
                <input
                  value={row.ru}
                  onChange={(e) => setCatEdits({ ...catEdits, [cat.id]: { ...row, ru: e.target.value } })}
                  placeholder="RU"
                  className="border border-border bg-card px-2.5 py-1.5"
                />
                <input
                  value={row.en}
                  onChange={(e) => setCatEdits({ ...catEdits, [cat.id]: { ...row, en: e.target.value } })}
                  placeholder="EN"
                  className="border border-border bg-card px-2.5 py-1.5"
                />
                <button
                  type="button"
                  onClick={() =>
                    void onSaveCategory({
                      id: cat.id,
                      name_uz: row.uz,
                      name_ru: row.ru,
                      name_en: row.en || null,
                    })
                  }
                  className="border border-obsidian py-1.5 uppercase hover:bg-obsidian hover:text-ivory"
                >
                  Save Category
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQs */}
      <section className="border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-2xl text-foreground">FAQ Questions & Answers ({editLang.toUpperCase()})</h2>
          <button
            type="button"
            onClick={() =>
              onChangeDraft({
                ...draft,
                faqs: [
                  ...draft.faqs,
                  {
                    id: `faq-${Date.now()}`,
                    q: { uz: "Yangi savol", ru: "Новый вопрос", en: "New question" },
                    a: { uz: "Javob...", ru: "Ответ...", en: "Answer..." },
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 border border-obsidian px-3 py-1.5 uppercase"
          >
            <Plus className="h-3.5 w-3.5" />
            Add FAQ
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {draft.faqs.map((faq) => (
            <div key={faq.id} className="space-y-2 border border-border bg-ivory p-3">
              <div className="flex gap-2">
                <input
                  value={faq.q[editLang]}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      faqs: draft.faqs.map((f) =>
                        f.id === faq.id ? { ...f, q: { ...f.q, [editLang]: e.target.value } } : f
                      ),
                    })
                  }
                  className="flex-1 border border-border bg-card px-3 py-1.5 font-medium"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({ ...draft, faqs: draft.faqs.filter((x) => x.id !== faq.id) })
                  }
                  className="p-1.5 text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={faq.a[editLang]}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    faqs: draft.faqs.map((f) =>
                      f.id === faq.id ? { ...f, a: { ...f.a, [editLang]: e.target.value } } : f
                    ),
                  })
                }
                className="w-full border border-border bg-card px-3 py-1.5"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}