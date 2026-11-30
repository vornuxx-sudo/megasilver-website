import { useState } from "react";
import { SectionExtras } from "./SectionExtras";
import { BookmarkPlus, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { ALL_SECTION_TYPES } from "@/lib/cms-defaults";
import type { Category, HomeSectionConfig, Language, SectionStyleConfig, SiteContent } from "@/lib/types";

interface BuilderSectionInspectorProps {
  selectedTarget: "header" | "footer" | string;
  draft: SiteContent;
  categories: Category[];
  onChangeDraft: (next: SiteContent) => void;
  onOpenMediaPicker: (onPicked: (url: string) => void) => void;
  onSaveTemplate: (name: string, section: HomeSectionConfig) => Promise<void>;
}

export function BuilderSectionInspector({
  selectedTarget,
  draft,
  categories,
  onChangeDraft,
  onOpenMediaPicker,
  onSaveTemplate,
}: BuilderSectionInspectorProps) {
  const [editLang, setEditLang] = useState<Language>("uz");
  const [templateName, setTemplateName] = useState("");

  if (selectedTarget === "header") {
    const hdr = draft.codeOverrides?.headerConfig ?? {};
    const setHdr = (patch: Partial<NonNullable<NonNullable<SiteContent["codeOverrides"]>["headerConfig"]>>) => {
      const prev = draft.codeOverrides;
      onChangeDraft({
        ...draft,
        codeOverrides: {
          globalCss: prev?.globalCss ?? "",
          responsiveCss: prev?.responsiveCss ?? "",
          animationsCss: prev?.animationsCss ?? "",
          ...(prev?.footerConfig ? { footerConfig: prev.footerConfig } : {}),
          headerConfig: { ...hdr, ...patch },
        },
      });
    };
    return (
      <div className="space-y-4 text-xs">
        <div className="border-b border-border pb-2">
          <p className="text-[10px] uppercase tracking-wider text-gold">Global Chrome</p>
          <h3 className="font-editorial text-xl">Header & Announcement Bar</h3>
        </div>
        <div>
          <label className="text-[11px] uppercase text-muted-foreground">Announcement ({editLang.toUpperCase()})</label>
          <div className="mt-1 flex gap-1 mb-1">
            {(["uz", "ru", "en"] as const).map((l) => (
              <button key={l} type="button" onClick={() => setEditLang(l)} className={`px-2 py-0.5 text-[10px] uppercase border ${editLang === l ? "bg-obsidian text-ivory" : "border-border"}`}>
                {l}
              </button>
            ))}
          </div>
          <input
            value={draft.captions.announcement[editLang]}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                captions: {
                  ...draft.captions,
                  announcement: { ...draft.captions.announcement, [editLang]: e.target.value },
                },
              })
            }
            className="w-full border border-border bg-ivory px-3 py-2"
          />
        </div>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={hdr.showAnnouncement !== false}
            onChange={(e) => setHdr({ showAnnouncement: e.target.checked })}
          />
          Show announcement bar
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={hdr.sticky !== false}
            onChange={(e) => setHdr({ sticky: e.target.checked })}
          />
          Sticky header on scroll
        </label>
        <div>
          <label className="text-[11px] uppercase text-muted-foreground">Custom Logo Image URL</label>
          <div className="mt-1 flex gap-1.5">
            <input
              value={hdr.logoUrl ?? ""}
              onChange={(e) => setHdr({ logoUrl: e.target.value })}
              placeholder="Leave empty for text wordmark"
              className="flex-1 border border-border bg-ivory px-2.5 py-2"
            />
            <button
              type="button"
              onClick={() => onOpenMediaPicker((url) => setHdr({ logoUrl: url }))}
              className="border border-border bg-card px-2.5 hover:border-gold"
              title="Pick from Media Library"
            >
              <ImageIcon className="h-4 w-4 text-gold" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] uppercase text-muted-foreground">Logo Height (px)</label>
            <input
              type="number"
              min={20}
              max={64}
              value={hdr.logoHeightPx ?? 32}
              onChange={(e) => setHdr({ logoHeightPx: Number(e.target.value) || 32 })}
              className="mt-1 w-full border border-border bg-ivory px-2.5 py-1.5"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase text-muted-foreground">Header Bg Color</label>
            <div className="mt-1 flex gap-1">
              <input type="color" value={hdr.bgColor || "#F7F5F0"} onChange={(e) => setHdr({ bgColor: e.target.value })} className="h-8 w-8 border border-border" />
              <input value={hdr.bgColor ?? ""} onChange={(e) => setHdr({ bgColor: e.target.value })} placeholder="Theme default" className="w-full border border-border bg-ivory px-2 py-1" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (selectedTarget === "footer") {
    const ftr = draft.codeOverrides?.footerConfig ?? {};
    const setFtr = (patch: Partial<NonNullable<NonNullable<SiteContent["codeOverrides"]>["footerConfig"]>>) => {
      const prev = draft.codeOverrides;
      onChangeDraft({
        ...draft,
        codeOverrides: {
          globalCss: prev?.globalCss ?? "",
          responsiveCss: prev?.responsiveCss ?? "",
          animationsCss: prev?.animationsCss ?? "",
          ...(prev?.headerConfig ? { headerConfig: prev.headerConfig } : {}),
          footerConfig: { ...ftr, ...patch },
        },
      });
    };
    return (
      <div className="space-y-4 text-xs">
        <div className="border-b border-border pb-2">
          <p className="text-[10px] uppercase tracking-wider text-gold">Global Chrome</p>
          <h3 className="font-editorial text-xl">Footer Settings</h3>
        </div>
        <div>
          <label className="text-[11px] uppercase text-muted-foreground">Footer Tagline ({editLang.toUpperCase()})</label>
          <div className="mt-1 flex gap-1 mb-1">
            {(["uz", "ru", "en"] as const).map((l) => (
              <button key={l} type="button" onClick={() => setEditLang(l)} className={`px-2 py-0.5 text-[10px] uppercase border ${editLang === l ? "bg-obsidian text-ivory" : "border-border"}`}>
                {l}
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            value={draft.captions.footerTagline[editLang]}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                captions: {
                  ...draft.captions,
                  footerTagline: { ...draft.captions.footerTagline, [editLang]: e.target.value },
                },
              })
            }
            className="w-full border border-border bg-ivory p-2.5"
          />
        </div>
        {(["footerHeadline", "footerAccent", "footerCta"] as const).map((key) => (
          <div key={key}>
            <label className="text-[11px] uppercase text-muted-foreground">
              {key === "footerHeadline" ? "Footer Headline" : key === "footerAccent" ? "Footer Accent Line" : "Footer Contact Button"} ({editLang.toUpperCase()})
            </label>
            <input
              value={draft.captions[key][editLang]}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  captions: { ...draft.captions, [key]: { ...draft.captions[key], [editLang]: e.target.value } },
                })
              }
              className="mt-1 w-full border border-border bg-ivory px-2.5 py-2"
            />
          </div>
        ))}
        <div>
          <label className="text-[11px] uppercase text-muted-foreground">Footer Background</label>
          <div className="mt-1 flex gap-1.5">
            <input type="color" value={ftr.bgColor || "#0A0A0C"} onChange={(e) => setFtr({ bgColor: e.target.value })} className="h-8 w-8 border border-border" />
            <input value={ftr.bgColor ?? ""} onChange={(e) => setFtr({ bgColor: e.target.value })} placeholder="Theme default" className="flex-1 border border-border bg-ivory px-2.5 py-1.5" />
          </div>
        </div>
        <div>
          <label className="text-[11px] uppercase text-muted-foreground">Custom Copyright Text</label>
          <input
            value={ftr.copyrightText ?? ""}
            onChange={(e) => setFtr({ copyrightText: e.target.value })}
            placeholder="© 2026 Mega Silver | SEREBRO 925"
            className="mt-1 w-full border border-border bg-ivory px-2.5 py-2"
          />
        </div>
      </div>
    );
  }

  const section = draft.sections.find((s) => (s.instanceId || s.id) === selectedTarget);
  if (!section) {
    return (
      <div className="py-12 text-center text-xs text-muted-foreground">
        Click any section in the list or inside the live preview to customize it.
      </div>
    );
  }

  const meta = ALL_SECTION_TYPES.find((t) => t.id === section.id);
  const cfg = section.settings ?? {};

  const updateSettings = (patch: { [K in keyof SectionStyleConfig]?: SectionStyleConfig[K] | undefined }) => {
    const merged: Record<string, unknown> = { ...cfg };
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined) delete merged[k];
      else merged[k] = v;
    }
    onChangeDraft({
      ...draft,
      sections: draft.sections.map((s) =>
        (s.instanceId || s.id) === selectedTarget ? { ...s, settings: merged as SectionStyleConfig } : s
      ),
    });
  };

  const isHero = section.id === "hero";
  const isProductSec = section.id === "new_arrivals" || section.id === "best_sellers" || section.id === "product_grid";
  const hasImage = isHero || section.id === "editorial" || section.id === "brand_story" || section.id === "custom_banner";

  return (
    <div className="space-y-4 text-xs">
      <div className="border-b border-border pb-2">
        <p className="text-[10px] uppercase tracking-wider text-gold">Selected Section</p>
        <h3 className="font-editorial text-xl">{section.label || meta?.label || section.id}</h3>
        <p className="text-[11px] text-muted-foreground">{meta?.description}</p>
      </div>

      {/* Language Tabs for Section Copy */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase text-muted-foreground">Editing Language</span>
        <div className="flex gap-1">
          {(["uz", "ru", "en"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setEditLang(l)}
              className={`px-2.5 py-1 text-[10px] font-semibold uppercase border ${
                editLang === l ? "border-obsidian bg-obsidian text-ivory" : "border-border bg-ivory"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Heading / Subtitle / Body */}
      <div className="space-y-2.5">
        <div>
          <label className="text-[11px] uppercase text-muted-foreground">Heading ({editLang.toUpperCase()})</label>
          <input
            value={cfg.title?.[editLang] ?? (isHero ? draft.captions.heroHeadline[editLang] : "")}
            onChange={(e) => {
              updateSettings({ title: { ...cfg.title, [editLang]: e.target.value } });
              if (isHero) {
                onChangeDraft({
                  ...draft,
                  captions: {
                    ...draft.captions,
                    heroHeadline: { ...draft.captions.heroHeadline, [editLang]: e.target.value },
                  },
                  sections: draft.sections.map((s) =>
                    (s.instanceId || s.id) === selectedTarget
                      ? { ...s, settings: { ...cfg, title: { ...cfg.title, [editLang]: e.target.value } } }
                      : s
                  ),
                });
              }
            }}
            placeholder="Custom heading..."
            className="mt-1 w-full border border-border bg-ivory px-3 py-2"
          />
        </div>
        <div>
          <label className="text-[11px] uppercase text-muted-foreground">Subtitle ({editLang.toUpperCase()})</label>
          <input
            value={cfg.subtitle?.[editLang] ?? (isHero ? draft.captions.heroSubheadline[editLang] : "")}
            onChange={(e) => updateSettings({ subtitle: { ...cfg.subtitle, [editLang]: e.target.value } })}
            placeholder="Optional subtitle..."
            className="mt-1 w-full border border-border bg-ivory px-3 py-2"
          />
        </div>
        {(section.id === "editorial" || section.id === "brand_story" || section.id === "custom_banner" || section.id === "newsletter" || section.id === "testimonials") && (
          <div>
            <label className="text-[11px] uppercase text-muted-foreground">Body Copy ({editLang.toUpperCase()})</label>
            <textarea
              rows={3}
              value={cfg.body?.[editLang] ?? ""}
              onChange={(e) => updateSettings({ body: { ...cfg.body, [editLang]: e.target.value } })}
              className="mt-1 w-full border border-border bg-ivory p-2.5"
            />
          </div>
        )}
        {(isHero || section.id === "editorial" || section.id === "brand_story" || section.id === "custom_banner" || section.id === "newsletter") && (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] uppercase text-muted-foreground">Button Text</label>
              <input
                value={cfg.ctaLabel?.[editLang] ?? ""}
                onChange={(e) => updateSettings({ ctaLabel: { ...cfg.ctaLabel, [editLang]: e.target.value } })}
                placeholder="Explore Collection"
                className="mt-1 w-full border border-border bg-ivory px-2.5 py-2"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase text-muted-foreground">Button Link</label>
              <input
                value={cfg.ctaHref ?? ""}
                onChange={(e) => updateSettings({ ctaHref: e.target.value })}
                placeholder="/catalog or /p/about-us"
                className="mt-1 w-full border border-border bg-ivory px-2.5 py-2"
              />
            </div>
          </div>
        )}
      </div>

      {/* Image Controls */}
      {hasImage && (
        <div className="space-y-2.5 border-t border-border pt-3">
          <p className="text-[11px] font-semibold uppercase text-gold">Photography</p>
          <div>
            <label className="text-[11px] uppercase text-muted-foreground">Desktop Image</label>
            <div className="mt-1 flex gap-1.5">
              <input
                value={cfg.imageUrl ?? (isHero ? draft.images.heroUrl : "")}
                onChange={(e) => updateSettings({ imageUrl: e.target.value })}
                placeholder="Paste URL or pick from Media Library"
                className="flex-1 border border-border bg-ivory px-2.5 py-2"
              />
              <button
                type="button"
                onClick={() => onOpenMediaPicker((url) => updateSettings({ imageUrl: url }))}
                className="inline-flex items-center gap-1 border border-obsidian bg-obsidian px-3 text-ivory"
              >
                <ImageIcon className="h-3.5 w-3.5 text-gold" />
                Library
              </button>
            </div>
          </div>
          {isHero && (
            <>
              <div>
                <label className="text-[11px] uppercase text-muted-foreground">Camera Film URL (optional)</label>
                <input value={cfg.cameraVideoUrl ?? ""} onChange={e=>updateSettings({cameraVideoUrl:e.target.value})} placeholder="Default supplied camera sequence" className="mt-1 w-full border border-border bg-ivory px-2.5 py-2" />
              </div>
              <div>
                <label className="text-[11px] uppercase text-muted-foreground">Mobile Image (optional)</label>
                <div className="mt-1 flex gap-1.5">
                  <input
                    value={cfg.mobileImageUrl ?? ""}
                    onChange={(e) => updateSettings({ mobileImageUrl: e.target.value })}
                    placeholder="Defaults to desktop image"
                    className="flex-1 border border-border bg-ivory px-2.5 py-2"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenMediaPicker((url) => updateSettings({ mobileImageUrl: url }))}
                    className="border border-border bg-card px-2.5 hover:border-gold"
                  >
                    <ImageIcon className="h-3.5 w-3.5 text-gold" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] uppercase text-muted-foreground">
                    Overlay ({Math.round((cfg.overlayOpacity ?? 0.55) * 100)}%)
                  </label>
                  <input
                    type="range"
                    min={0.1}
                    max={0.9}
                    step={0.05}
                    value={cfg.overlayOpacity ?? 0.55}
                    onChange={(e) => updateSettings({ overlayOpacity: Number(e.target.value) })}
                    className="mt-2 w-full"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase text-muted-foreground">Hero Height</label>
                  <select
                    value={cfg.height ?? "standard"}
                    onChange={(e) => updateSettings({ height: e.target.value as SectionStyleConfig["height"] })}
                    className="mt-1 w-full border border-border bg-ivory px-2 py-2"
                  >
                    <option value="compact">Compact (58vh)</option>
                    <option value="standard">Standard (82vh)</option>
                    <option value="tall">Full Cinematic (94vh)</option>
                  </select>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      <SectionExtras
        sectionId={section.id}
        cfg={cfg}
        editLang={editLang}
        updateSettings={updateSettings}
        onOpenMediaPicker={onOpenMediaPicker}
      />

      {/* Product Section Controls */}
      {isProductSec && (
        <div className="space-y-2.5 border-t border-border pt-3">
          <p className="text-[11px] font-semibold uppercase text-gold">Product Grid Settings</p>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] uppercase text-muted-foreground">Products Shown</label>
              <input
                type="number"
                min={2}
                max={12}
                value={cfg.productLimit ?? 4}
                onChange={(e) => updateSettings({ productLimit: Math.max(1, Number(e.target.value) || 4) })}
                className="mt-1 w-full border border-border bg-ivory px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase text-muted-foreground">Desktop Columns</label>
              <select
                value={cfg.gridColumns ?? 4}
                onChange={(e) => updateSettings({ gridColumns: Number(e.target.value) as 2 | 3 | 4 })}
                className="mt-1 w-full border border-border bg-ivory px-2 py-1.5"
              >
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns</option>
              </select>
            </div>
            {section.id === "product_grid" && (
              <div>
                <label className="text-[11px] uppercase text-muted-foreground">Category Filter</label>
                <select
                  value={cfg.categorySlug ?? ""}
                  onChange={(e) => updateSettings({ categorySlug: e.target.value || undefined })}
                  className="mt-1 w-full border border-border bg-ivory px-2 py-1.5"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name_uz}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="text-[11px] uppercase text-muted-foreground">Sort Order</label>
              <select
                value={cfg.sortBy ?? "newest"}
                onChange={(e) => updateSettings({ sortBy: e.target.value as SectionStyleConfig["sortBy"] })}
                className="mt-1 w-full border border-border bg-ivory px-2 py-1.5"
              >
                <option value="newest">Newest</option>
                <option value="popular">Most Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Style, Layout & Spacing */}
      <div className="space-y-2.5 border-t border-border pt-3">
        <p className="text-[11px] font-semibold uppercase text-gold">Appearance & Spacing</p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] uppercase text-muted-foreground">Background</label>
            <div className="mt-1 flex gap-1">
              <input
                type="color"
                value={cfg.backgroundColor || "#F7F5F0"}
                onChange={(e) => updateSettings({ backgroundColor: e.target.value })}
                className="h-8 w-8 border border-border"
              />
              <input
                value={cfg.backgroundColor ?? ""}
                onChange={(e) => updateSettings({ backgroundColor: e.target.value || undefined })}
                placeholder="Default"
                className="w-full border border-border bg-ivory px-2 py-1"
              />
            </div>
          </div>
          <div>
            <label className="text-[11px] uppercase text-muted-foreground">Text Color</label>
            <div className="mt-1 flex gap-1">
              <input
                type="color"
                value={cfg.textColor || "#0A0A0C"}
                onChange={(e) => updateSettings({ textColor: e.target.value })}
                className="h-8 w-8 border border-border"
              />
              <input
                value={cfg.textColor ?? ""}
                onChange={(e) => updateSettings({ textColor: e.target.value || undefined })}
                placeholder="Default"
                className="w-full border border-border bg-ivory px-2 py-1"
              />
            </div>
          </div>
          <div>
            <label className="text-[11px] uppercase text-muted-foreground">Alignment</label>
            <select
              value={cfg.alignment ?? "left"}
              onChange={(e) => updateSettings({ alignment: e.target.value as SectionStyleConfig["alignment"] })}
              className="mt-1 w-full border border-border bg-ivory px-2 py-1.5"
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] uppercase text-muted-foreground">Vertical Spacing</label>
            <select
              value={cfg.paddingY ?? "standard"}
              onChange={(e) => updateSettings({ paddingY: e.target.value as SectionStyleConfig["paddingY"] })}
              className="mt-1 w-full border border-border bg-ivory px-2 py-1.5"
            >
              <option value="compact">Compact</option>
              <option value="standard">Standard</option>
              <option value="generous">Generous</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-[11px] uppercase text-muted-foreground">Custom CSS Class</label>
          <input
            value={cfg.customClass ?? ""}
            onChange={(e) => updateSettings({ customClass: e.target.value || undefined })}
            placeholder="e.g. promo-glow"
            className="mt-1 w-full border border-border bg-ivory px-2.5 py-1.5 font-mono"
          />
        </div>
      </div>

      {/* Save Reusable Section Template */}
      <div className="border-t border-border pt-3 space-y-2">
        <p className="text-[11px] font-semibold uppercase text-muted-foreground">Save Reusable Template</p>
        <div className="flex gap-1.5">
          <input
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            placeholder="Template name..."
            className="flex-1 border border-border bg-ivory px-2.5 py-1.5"
          />
          <button
            type="button"
            onClick={async () => {
              if (!templateName.trim()) {
                toast.error("Enter a template name");
                return;
              }
              await onSaveTemplate(templateName.trim(), section);
              setTemplateName("");
              toast.success("Section template saved");
            }}
            className="inline-flex items-center gap-1 border border-obsidian bg-obsidian px-3 text-ivory"
          >
            <BookmarkPlus className="h-3.5 w-3.5 text-gold" />
            Save
          </button>
        </div>
      </div>
    </div>
  );
}