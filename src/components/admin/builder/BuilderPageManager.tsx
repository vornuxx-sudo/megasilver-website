import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, FilePlus, Globe, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ALL_SECTION_TYPES } from "@/lib/cms-defaults";
import type { HomeSectionConfig, HomeSectionId, StorePageRecord } from "@/lib/types";

const PAGE_STARTERS: ReadonlyArray<{
  slug: string;
  title_uz: string;
  title_ru: string;
  title_en: string;
  sections: HomeSectionId[];
}> = [
  { slug: "about-us", title_uz: "Biz haqimizda", title_ru: "О нас", title_en: "About Us", sections: ["brand_story", "why_choose", "location_contact"] },
  { slug: "jewelry-care", title_uz: "Kumush parvarishi", title_ru: "Уход за серебром", title_en: "Jewelry Care", sections: ["authenticity_care", "faq"] },
  { slug: "delivery", title_uz: "Yetkazib berish", title_ru: "Доставка", title_en: "Delivery Information", sections: ["custom_banner", "location_contact"] },
  { slug: "return-policy", title_uz: "Qaytarish va almashtirish", title_ru: "Возврат и обмен", title_en: "Return Policy", sections: ["authenticity_care", "faq"] },
  { slug: "contact", title_uz: "Aloqa", title_ru: "Контакты", title_en: "Contact Us", sections: ["location_contact", "faq"] },
];

interface BuilderPageManagerProps {
  pages: StorePageRecord[];
  onSavePage: (payload: {
    id?: string;
    slug: string;
    title_uz: string;
    title_ru: string;
    title_en: string;
    meta_description: string;
    sections: HomeSectionConfig[];
    publish: boolean;
  }) => Promise<void>;
  onTogglePublish: (id: string, publish: boolean) => Promise<void>;
  onDeletePage: (id: string) => Promise<void>;
}

export function BuilderPageManager({
  pages,
  onSavePage,
  onTogglePublish,
  onDeletePage,
}: BuilderPageManagerProps) {
  const [editing, setEditing] = useState<{
    id?: string;
    slug: string;
    title_uz: string;
    title_ru: string;
    title_en: string;
    meta_description: string;
    sections: HomeSectionConfig[];
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const startNew = (starter?: (typeof PAGE_STARTERS)[number]) => {
    setEditing({
      slug: starter?.slug ?? "",
      title_uz: starter?.title_uz ?? "",
      title_ru: starter?.title_ru ?? "",
      title_en: starter?.title_en ?? "",
      meta_description: "",
      sections: (starter?.sections ?? ["custom_banner"]).map((id, i) => ({
        instanceId: `pg-${id}-${Date.now()}-${i}`,
        id,
        visible: true,
      })),
    });
  };

  const addSection = (id: HomeSectionId) => {
    if (!editing) return;
    setEditing({
      ...editing,
      sections: [
        ...editing.sections,
        { instanceId: `pg-${id}-${Date.now()}`, id, visible: true },
      ],
    });
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    if (!editing) return;
    const next = [...editing.sections];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target]!, next[idx]!];
    setEditing({ ...editing, sections: next });
  };

  const submit = async (publish: boolean) => {
    if (!editing || !editing.slug.trim() || !editing.title_uz.trim()) {
      toast.error("Slug and Uzbek title are required");
      return;
    }
    setBusy(true);
    try {
      await onSavePage({
        ...editing,
        title_ru: editing.title_ru || editing.title_uz,
        title_en: editing.title_en || editing.title_uz,
        publish,
      });
      toast.success(publish ? "Page published!" : "Page draft saved");
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save page");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-card p-4">
        <div>
          <h3 className="font-editorial text-2xl">Website Page Builder</h3>
          <p className="text-xs text-muted-foreground">
            Create custom pages at <code className="text-foreground">/p/your-slug</code>. Core store routes (checkout, account, admin) are protected.
          </p>
        </div>
        <button
          type="button"
          onClick={() => startNew()}
          className="inline-flex min-h-10 items-center gap-2 bg-obsidian px-4 text-xs font-semibold uppercase tracking-wider text-ivory"
        >
          <FilePlus className="h-4 w-4 text-gold" />
          New Custom Page
        </button>
      </div>

      {!editing && (
        <div className="flex flex-wrap gap-2">
          {PAGE_STARTERS.map((st) => (
            <button
              key={st.slug}
              type="button"
              onClick={() => startNew(st)}
              className="border border-border bg-card px-3 py-1.5 text-xs hover:border-gold"
            >
              + Quick Template: {st.title_en}
            </button>
          ))}
        </div>
      )}

      {editing && (
        <div className="border border-gold bg-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-editorial text-xl">
              {editing.id ? `Edit Page: /p/${editing.slug}` : "Create New Page"}
            </h4>
            <button type="button" onClick={() => setEditing(null)} className="text-xs uppercase text-muted-foreground">
              Cancel
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-[11px] uppercase text-muted-foreground">URL Slug (/p/...)</label>
              <input
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                placeholder="about-us"
                className="mt-1 w-full border border-border bg-ivory px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase text-muted-foreground">Title (UZ)</label>
              <input
                value={editing.title_uz}
                onChange={(e) => setEditing({ ...editing, title_uz: e.target.value })}
                className="mt-1 w-full border border-border bg-ivory px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase text-muted-foreground">Title (RU)</label>
              <input
                value={editing.title_ru}
                onChange={(e) => setEditing({ ...editing, title_ru: e.target.value })}
                className="mt-1 w-full border border-border bg-ivory px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase text-muted-foreground">Title (EN)</label>
              <input
                value={editing.title_en}
                onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
                className="mt-1 w-full border border-border bg-ivory px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="text-[11px] uppercase text-muted-foreground">SEO Meta Description</label>
            <input
              value={editing.meta_description}
              onChange={(e) => setEditing({ ...editing, meta_description: e.target.value })}
              className="mt-1 w-full border border-border bg-ivory px-3 py-2 text-xs"
            />
          </div>

          <div className="border-t border-border pt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase">Page Sections ({editing.sections.length})</p>
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    addSection(e.target.value as HomeSectionId);
                    e.target.value = "";
                  }
                }}
                className="border border-border bg-ivory px-3 py-1.5 text-xs"
              >
                <option value="">+ Add Section...</option>
                {ALL_SECTION_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              {editing.sections.map((sec, idx) => (
                <div key={sec.instanceId || idx} className="flex items-center justify-between border border-border bg-ivory px-3 py-2 text-xs">
                  <span className="font-medium">
                    {ALL_SECTION_TYPES.find((t) => t.id === sec.id)?.label ?? sec.id}
                  </span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => moveSection(idx, -1)} className="border border-border p-1">
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button type="button" onClick={() => moveSection(idx, 1)} className="border border-border p-1">
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          sections: editing.sections.map((s, i) => (i === idx ? { ...s, visible: !s.visible } : s)),
                        })
                      }
                      className="border border-border p-1"
                    >
                      {sec.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          sections: editing.sections.filter((_, i) => i !== idx),
                        })
                      }
                      className="border border-border p-1 text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void submit(false)}
              className="inline-flex min-h-10 items-center gap-2 border border-obsidian px-4 text-xs font-semibold uppercase"
            >
              <Save className="h-3.5 w-3.5" />
              Save Draft
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void submit(true)}
              className="inline-flex min-h-10 items-center gap-2 bg-gold px-5 text-xs font-semibold uppercase text-obsidian"
            >
              <Globe className="h-3.5 w-3.5" />
              Publish Page
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {pages.map((p) => (
          <div key={p.id} className="border border-border bg-card p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-editorial text-xl">{p.title_en || p.title_uz}</p>
                <p className="text-xs text-muted-foreground">/p/{p.slug}</p>
              </div>
              <span
                className={`px-2 py-0.5 text-[10px] font-semibold uppercase ${
                  p.is_published ? "bg-gold/20 text-foreground border border-gold" : "bg-secondary text-muted-foreground"
                }`}
              >
                {p.is_published ? "Published" : "Draft"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{p.sections.length} section(s)</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    id: p.id,
                    slug: p.slug,
                    title_uz: p.title_uz,
                    title_ru: p.title_ru,
                    title_en: p.title_en,
                    meta_description: p.meta_description,
                    sections: p.draft_sections ?? p.sections,
                  })
                }
                className="border border-border px-3 py-1.5 text-xs uppercase hover:border-gold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onTogglePublish(p.id, !p.is_published);
                  toast.success(p.is_published ? "Page unpublished" : "Page published");
                }}
                className="border border-border px-3 py-1.5 text-xs uppercase hover:border-obsidian"
              >
                {p.is_published ? "Unpublish" : "Publish"}
              </button>
              {p.is_published && (
                <a
                  href={`/p/${p.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 border border-border px-2.5 py-1.5 text-xs hover:border-gold"
                >
                  <ExternalLink className="h-3 w-3" />
                  View
                </a>
              )}
              <button
                type="button"
                onClick={async () => {
                  if (!confirm(`Delete page /p/${p.slug}?`)) return;
                  await onDeletePage(p.id);
                  toast.success("Page deleted");
                }}
                className="ml-auto border border-border p-1.5 text-destructive hover:border-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}