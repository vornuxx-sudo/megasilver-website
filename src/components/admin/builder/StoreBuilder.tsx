import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Globe,
  GripVertical,
  History,
  Image as ImageIcon,
  Layers,
  Monitor,
  Palette,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Sliders,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ALL_SECTION_TYPES } from "@/lib/cms-defaults";
import { AdminDesignStudio } from "@/components/admin/AdminDesignStudio";
import { BuilderMediaLibrary } from "./BuilderMediaLibrary";
import { BuilderPageManager } from "./BuilderPageManager";
import { BuilderCodeEditor } from "./BuilderCodeEditor";
import { BuilderSectionInspector } from "./BuilderSectionInspector";
import type {
  Category,
  HomeSectionConfig,
  HomeSectionId,
  SavedThemePreset,
  SectionTemplateRecord,
  SiteContent,
  SiteVersionRecord,
  StoreMediaRecord,
  StorePageRecord,
} from "@/lib/types";

type BuilderMode = "visual" | "theme" | "pages" | "media" | "code" | "versions";
type MobilePane = "sections" | "preview" | "inspector" | "theme" | "more";

interface StoreBuilderProps {
  draft: SiteContent;
  hasServerDraft: boolean;
  publishedVersion: number;
  savedThemes: SavedThemePreset[];
  onChangeThemes: (next: SavedThemePreset[]) => void;
  versions: SiteVersionRecord[];
  categories: Category[];
  pages: StorePageRecord[];
  media: StoreMediaRecord[];
  templates: SectionTemplateRecord[];
  canCode: boolean;
  busy: boolean;
  onChangeDraft: (next: SiteContent) => void;
  onSaveDraft: (content: SiteContent, themes: SavedThemePreset[]) => Promise<void>;
  onDiscardDraft: () => Promise<void>;
  onPublish: (content: SiteContent, themes: SavedThemePreset[], label: string) => Promise<void>;
  onRestoreVersion: (versionId: string) => Promise<void>;
  onSaveCodeDraft: (content: SiteContent) => Promise<void>;
  onPublishCode: (content: SiteContent, label: string) => Promise<void>;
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
  onTogglePagePublish: (id: string, publish: boolean) => Promise<void>;
  onDeletePage: (id: string) => Promise<void>;
  onUploadMedia: (payload: {
    name: string;
    folder: string;
    mimeType: string;
    base64: string;
    altText?: string;
    replaceId?: string;
  }) => Promise<StoreMediaRecord>;
  onUpdateMedia: (payload: { id: string; name: string; folder: string; alt_text: string }) => Promise<void>;
  onDeleteMedia: (id: string) => Promise<void>;
  onSaveTemplate: (name: string, section: HomeSectionConfig) => Promise<void>;
  onDeleteTemplate: (id: string) => Promise<void>;
}

export function StoreBuilder({
  draft,
  hasServerDraft,
  publishedVersion,
  savedThemes,
  onChangeThemes,
  versions,
  categories,
  pages,
  media,
  templates,
  canCode,
  busy,
  onChangeDraft,
  onSaveDraft,
  onDiscardDraft,
  onPublish,
  onRestoreVersion,
  onSaveCodeDraft,
  onPublishCode,
  onSavePage,
  onTogglePagePublish,
  onDeletePage,
  onUploadMedia,
  onUpdateMedia,
  onDeleteMedia,
  onSaveTemplate,
  onDeleteTemplate,
}: StoreBuilderProps) {
  const [mode, setMode] = useState<BuilderMode>("visual");
  const [mobilePane, setMobilePane] = useState<MobilePane>("preview");
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [selectedTarget, setSelectedTarget] = useState<"header" | "footer" | string>(
    draft.sections[0]?.instanceId || draft.sections[0]?.id || "hero"
  );
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [mediaPickerCb, setMediaPickerCb] = useState<((url: string) => void) | null>(null);
  const [undoStack, setUndoStack] = useState<SiteContent[]>([]);
  const [redoStack, setRedoStack] = useState<SiteContent[]>([]);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const commitDraft = useCallback(
    (next: SiteContent) => {
      setUndoStack((prev) => [...prev.slice(-24), draft]);
      setRedoStack([]);
      onChangeDraft(next);
    },
    [draft, onChangeDraft]
  );

  const handleUndo = () => {
    const prev = undoStack[undoStack.length - 1];
    if (!prev) return;
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s, draft]);
    onChangeDraft(prev);
  };

  const handleRedo = () => {
    const next = redoStack[redoStack.length - 1];
    if (!next) return;
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s, draft]);
    onChangeDraft(next);
  };

  const postPreview = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      {
        type: "MEGA_SILVER_PREVIEW",
        content: draft,
        selectedSectionId: selectedTarget,
      },
      window.location.origin
    );
  }, [draft, selectedTarget]);

  useEffect(() => {
    postPreview();
  }, [postPreview]);

  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      const data = ev.data as { type?: string; instanceId?: string } | null;
      if (data?.type === "MEGA_SILVER_PREVIEW_READY") {
        postPreview();
      } else if (data?.type === "MEGA_SILVER_SELECT_SECTION" && data.instanceId) {
        setSelectedTarget(data.instanceId);
        setMobilePane("inspector");
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [postPreview]);

  const addSection = (id: HomeSectionId, presetConfig?: HomeSectionConfig) => {
    const instanceId = `sec-${id}-${Date.now()}`;
    const nextSec: HomeSectionConfig = presetConfig
      ? { ...presetConfig, instanceId, visible: true }
      : { instanceId, id, visible: true };
    commitDraft({ ...draft, sections: [...draft.sections, nextSec] });
    setSelectedTarget(instanceId);
    setShowAddMenu(false);
    setMobilePane("inspector");
    toast.success("Section added");
  };

  const duplicateSection = (sec: HomeSectionConfig, idx: number) => {
    const copy: HomeSectionConfig = {
      ...sec,
      instanceId: `sec-${sec.id}-${Date.now()}`,
      ...(sec.label ? { label: `${sec.label} (Copy)` } : {}),
    };
    const next = [...draft.sections];
    next.splice(idx + 1, 0, copy);
    commitDraft({ ...draft, sections: next });
    setSelectedTarget(copy.instanceId!);
    toast.success("Section duplicated");
  };

  const deleteSection = (idx: number) => {
    if (!confirm("Remove this section from the homepage?")) return;
    const next = draft.sections.filter((_, i) => i !== idx);
    commitDraft({ ...draft, sections: next });
    setSelectedTarget(next[0]?.instanceId || "header");
  };

  const moveSection = (from: number, to: number) => {
    if (to < 0 || to >= draft.sections.length || from === to) return;
    const next = [...draft.sections];
    const [moved] = next.splice(from, 1);
    if (!moved) return;
    next.splice(to, 0, moved);
    commitDraft({ ...draft, sections: next });
  };

  const toggleSection = (idx: number) => {
    commitDraft({
      ...draft,
      sections: draft.sections.map((s, i) => (i === idx ? { ...s, visible: !s.visible } : s)),
    });
  };

  const subTabs: ReadonlyArray<[BuilderMode, string, typeof Layers, boolean]> = [
    ["visual", "Visual Editor", Layers, true],
    ["theme", "Theme Customizer", Palette, true],
    ["pages", `Page Builder (${pages.length})`, FileText, true],
    ["media", `Media Library (${media.length})`, ImageIcon, true],
    ["code", "Code Editor", Code2, canCode],
    ["versions", `Versions (${versions.length})`, History, true],
  ];

  const renderSectionList = () => (
    <div className="space-y-2">
      <div className="flex items-center justify-between pb-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Storefront Structure
        </p>
        <button
          type="button"
          onClick={() => setShowAddMenu((v) => !v)}
          className="inline-flex items-center gap-1 bg-obsidian px-2.5 py-1.5 text-[10px] font-semibold uppercase text-ivory"
        >
          <Plus className="h-3 w-3 text-gold" />
          Add Section
        </button>
      </div>

      {showAddMenu && (
        <div className="border border-gold bg-ivory p-2.5 space-y-2 max-h-72 overflow-y-auto">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase text-gold">Choose Section to Add</span>
            <button type="button" onClick={() => setShowAddMenu(false)}>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {templates.length > 0 && (
            <div className="space-y-1 border-b border-border pb-2">
              <p className="text-[10px] uppercase text-muted-foreground">Saved Templates</p>
              {templates.map((tpl) => (
                <div key={tpl.id} className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => addSection(tpl.section_type, tpl.config)}
                    className="flex-1 text-left px-2 py-1.5 text-xs bg-card border border-border hover:border-gold"
                  >
                    ★ {tpl.name}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onDeleteTemplate(tpl.id);
                      toast.success("Template removed");
                    }}
                    className="p-1.5 text-destructive"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="space-y-1">
            {ALL_SECTION_TYPES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => addSection(st.id)}
                className="w-full text-left px-2.5 py-2 bg-card border border-border hover:border-gold"
              >
                <p className="text-xs font-medium">{st.label}</p>
                <p className="text-[10px] text-muted-foreground">{st.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setSelectedTarget("header");
          setMobilePane("inspector");
        }}
        className={`w-full flex items-center justify-between border px-3 py-2.5 text-xs ${
          selectedTarget === "header" ? "border-gold bg-obsidian text-ivory" : "border-border bg-ivory"
        }`}
      >
        <span className="font-medium">Header & Announcement Bar</span>
        <span className="text-[10px] uppercase opacity-70">Global</span>
      </button>

      <div className="space-y-1.5">
        {draft.sections.map((sec, idx) => {
          const key = sec.instanceId || sec.id;
          const label = sec.label || ALL_SECTION_TYPES.find((t) => t.id === sec.id)?.label || sec.id;
          const active = selectedTarget === key;
          return (
            <div
              key={key}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null) moveSection(dragIndex, idx);
                setDragIndex(null);
              }}
              className={`border transition-colors ${
                active ? "border-gold bg-obsidian text-ivory" : "border-border bg-card text-foreground"
              }`}
            >
              <div className="flex items-center gap-1.5 px-2 py-2">
                <GripVertical className="h-3.5 w-3.5 shrink-0 cursor-grab opacity-50" />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTarget(key);
                    setMobilePane("inspector");
                  }}
                  className="flex-1 truncate text-left text-xs font-medium"
                >
                  {label}
                </button>
                <button type="button" onClick={() => moveSection(idx, idx - 1)} title="Move up" className="p-1 opacity-75 hover:opacity-100">
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button type="button" onClick={() => moveSection(idx, idx + 1)} title="Move down" className="p-1 opacity-75 hover:opacity-100">
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button type="button" onClick={() => toggleSection(idx)} title="Show/Hide" className="p-1 opacity-75 hover:opacity-100">
                  {sec.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                </button>
                <button type="button" onClick={() => duplicateSection(sec, idx)} title="Duplicate" className="p-1 opacity-75 hover:opacity-100">
                  <Copy className="h-3 w-3" />
                </button>
                <button type="button" onClick={() => deleteSection(idx)} title="Delete" className="p-1 text-destructive">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          setSelectedTarget("footer");
          setMobilePane("inspector");
        }}
        className={`w-full flex items-center justify-between border px-3 py-2.5 text-xs ${
          selectedTarget === "footer" ? "border-gold bg-obsidian text-ivory" : "border-border bg-ivory"
        }`}
      >
        <span className="font-medium">Footer</span>
        <span className="text-[10px] uppercase opacity-70">Global</span>
      </button>
    </div>
  );

  const renderPreviewFrame = () => (
    <div className="flex flex-col border border-border bg-secondary/40">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-3 py-2 text-xs">
        <span className="text-[11px] text-muted-foreground">
          Click any section inside the preview to edit it
        </span>
        <div className="flex items-center gap-1">
          {(
            [
              ["desktop", Monitor, "Desktop"],
              ["tablet", Tablet, "Tablet"],
              ["mobile", Smartphone, "Mobile"],
            ] as const
          ).map(([d, Icon, title]) => (
            <button
              key={d}
              type="button"
              title={title}
              onClick={() => setDevice(d)}
              className={`inline-flex items-center gap-1 border px-2.5 py-1 text-[11px] ${
                device === d ? "border-obsidian bg-obsidian text-ivory" : "border-border bg-ivory"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{title}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-center overflow-auto p-3">
        <iframe
          ref={iframeRef}
          src="/"
          title="Mega Silver Live Storefront Preview"
          onLoad={postPreview}
          style={{
            width: device === "mobile" ? "390px" : device === "tablet" ? "768px" : "100%",
            height: "700px",
          }}
          className="border border-border bg-ivory shadow-sm transition-all duration-300"
        />
      </div>
    </div>
  );

  return (
    <div className="mt-4 space-y-4 pb-20 lg:pb-6">
      {/* Top Action Bar (Undo / Redo / Save Draft / Discard / Publish) */}
      <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border border-border bg-card p-3 shadow-sm">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={undoStack.length === 0}
            onClick={handleUndo}
            title="Undo"
            className="inline-flex min-h-9 items-center gap-1 border border-border px-2.5 text-xs disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Undo</span>
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={handleRedo}
            title="Redo"
            className="inline-flex min-h-9 items-center gap-1 border border-border px-2.5 text-xs disabled:opacity-40"
          >
            <Redo2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Redo</span>
          </button>
          {hasServerDraft && (
            <span className="ml-1 border border-gold bg-gold/15 px-2 py-1 text-[10px] font-semibold uppercase">
              Unsaved Draft Live
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasServerDraft && (
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                if (!confirm("Discard unpublished draft changes?")) return;
                await onDiscardDraft();
              }}
              className="inline-flex min-h-9 items-center gap-1 border border-border px-3 text-xs uppercase text-destructive"
            >
              Discard
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => void onSaveDraft(draft, savedThemes)}
            className="inline-flex min-h-9 items-center gap-1.5 border border-obsidian px-3.5 text-xs font-semibold uppercase"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onPublish(draft, savedThemes, "Store Builder Publish")}
            className="inline-flex min-h-9 items-center gap-1.5 bg-gold px-4 text-xs font-semibold uppercase text-obsidian"
          >
            <Globe className="h-3.5 w-3.5" />
            Publish Live
          </button>
        </div>
      </div>

      {/* Desktop Sub-Navigation */}
      <div className="hidden lg:flex gap-2 overflow-x-auto border-b border-border pb-2">
        {subTabs
          .filter(([, , , ok]) => ok)
          .map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`inline-flex shrink-0 items-center gap-1.5 border px-3.5 py-2 text-xs font-medium uppercase tracking-wider ${
                mode === id ? "border-obsidian bg-obsidian text-ivory" : "border-border bg-card hover:border-gold"
              }`}
            >
              <Icon className="h-3.5 w-3.5 text-gold" />
              {label}
            </button>
          ))}
      </div>

      {/* DESKTOP 3-PANEL VISUAL EDITOR */}
      {mode === "visual" && (
        <>
          <div className="hidden lg:grid lg:grid-cols-12 gap-4 items-start">
            <aside className="lg:col-span-3 border border-border bg-card p-3 max-h-[760px] overflow-y-auto">
              {renderSectionList()}
            </aside>
            <div className="lg:col-span-6">{renderPreviewFrame()}</div>
            <aside className="lg:col-span-3 border border-border bg-card p-4 max-h-[760px] overflow-y-auto">
              <BuilderSectionInspector
                selectedTarget={selectedTarget}
                draft={draft}
                categories={categories}
                onChangeDraft={commitDraft}
                onOpenMediaPicker={(cb) => setMediaPickerCb(() => cb)}
                onSaveTemplate={onSaveTemplate}
              />
            </aside>
          </div>

          {/* DEDICATED MOBILE STORE BUILDER */}
          <div className="lg:hidden space-y-4">
            {mobilePane === "sections" && (
              <div className="border border-border bg-card p-3">{renderSectionList()}</div>
            )}
            {mobilePane === "preview" && renderPreviewFrame()}
            {mobilePane === "inspector" && (
              <div className="border border-border bg-card p-4">
                <BuilderSectionInspector
                  selectedTarget={selectedTarget}
                  draft={draft}
                  categories={categories}
                  onChangeDraft={commitDraft}
                  onOpenMediaPicker={(cb) => setMediaPickerCb(() => cb)}
                  onSaveTemplate={onSaveTemplate}
                />
              </div>
            )}
            {mobilePane === "theme" && (
              <AdminDesignStudio
                draft={draft}
                hasDraft={hasServerDraft}
                publishedVersion={publishedVersion}
                savedThemes={savedThemes}
                versions={versions}
                busy={busy}
                onChangeDraft={commitDraft}
                onChangeThemes={onChangeThemes}
                onSaveDraft={() => onSaveDraft(draft, savedThemes)}
                onDiscardDraft={onDiscardDraft}
                onPublish={(label) => onPublish(draft, savedThemes, label)}
                onRestoreVersion={onRestoreVersion}
              />
            )}
            {mobilePane === "more" && (
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    ["pages", "Page Builder", FileText, true],
                    ["media", "Media Library", ImageIcon, true],
                    ["code", "Code Editor", Code2, canCode],
                    ["versions", "Version History", History, true],
                  ] as const
                )
                  .filter(([, , , ok]) => ok)
                  .map(([m, lbl, Icon]) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      className="flex min-h-20 flex-col items-center justify-center gap-2 border border-border bg-card p-4 text-xs font-semibold uppercase"
                    >
                      <Icon className="h-5 w-5 text-gold" />
                      {lbl}
                    </button>
                  ))}
              </div>
            )}
          </div>
        </>
      )}

      {mode === "theme" && (
        <AdminDesignStudio
          draft={draft}
          hasDraft={hasServerDraft}
          publishedVersion={publishedVersion}
          savedThemes={savedThemes}
          versions={versions}
          busy={busy}
          onChangeDraft={commitDraft}
          onChangeThemes={onChangeThemes}
          onSaveDraft={() => onSaveDraft(draft, savedThemes)}
          onDiscardDraft={onDiscardDraft}
          onPublish={(label) => onPublish(draft, savedThemes, label)}
          onRestoreVersion={onRestoreVersion}
        />
      )}

      {mode === "pages" && (
        <BuilderPageManager
          pages={pages}
          onSavePage={onSavePage}
          onTogglePublish={onTogglePagePublish}
          onDeletePage={onDeletePage}
        />
      )}

      {mode === "media" && (
        <BuilderMediaLibrary
          media={media}
          onUpload={onUploadMedia}
          onUpdate={onUpdateMedia}
          onDelete={onDeleteMedia}
        />
      )}

      {mode === "code" && canCode && (
        <BuilderCodeEditor
          draft={draft}
          versions={versions}
          busy={busy}
          onChangeDraft={commitDraft}
          onSaveCodeDraft={onSaveCodeDraft}
          onPublishCode={onPublishCode}
          onRestoreVersion={onRestoreVersion}
          onPreviewClick={() => {
            setMode("visual");
            setMobilePane("preview");
          }}
        />
      )}

      {mode === "versions" && (
        <div className="border border-border bg-card p-5 space-y-3">
          <h3 className="font-editorial text-2xl">Published Version History</h3>
          {versions.length === 0 ? (
            <p className="text-xs text-muted-foreground">No published snapshots yet. Click Publish Live to create v1.</p>
          ) : (
            <div className="space-y-2">
              {versions.map((v) => (
                <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 border border-border bg-ivory p-3 text-xs">
                  <div>
                    <p className="font-semibold">
                      v{v.version_number} — {v.label}
                    </p>
                    <p className="text-muted-foreground">
                      {v.published_by_email ?? "Owner"} · {new Date(v.created_at).toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm(`Restore version v${v.version_number}?`)) return;
                      await onRestoreVersion(v.id);
                    }}
                    className="inline-flex items-center gap-1.5 border border-obsidian px-3 py-1.5 text-xs uppercase hover:bg-obsidian hover:text-ivory"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Mobile Bottom Navigation for Store Builder */}
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-card text-[10px] uppercase lg:hidden">
        {(
          [
            ["sections", "Sections", Layers],
            ["preview", "Preview", Eye],
            ["inspector", "Edit", Sliders],
            ["theme", "Theme", Palette],
            ["more", "More", Plus],
          ] as const
        ).map(([pane, label, Icon]) => {
          const active = mode === "visual" && mobilePane === pane;
          return (
            <button
              key={pane}
              type="button"
              onClick={() => {
                setMode("visual");
                setMobilePane(pane);
              }}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 ${
                active ? "bg-obsidian text-gold font-semibold" : "text-muted-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Media Picker Modal */}
      {mediaPickerCb && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/70 p-4">
          <div className="max-h-[85vh] w-full max-w-4xl overflow-y-auto border border-gold bg-ivory p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-editorial text-2xl">Select or Upload Image</h3>
              <button type="button" onClick={() => setMediaPickerCb(null)} className="border border-border p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>
            <BuilderMediaLibrary
              media={media}
              onUpload={onUploadMedia}
              onUpdate={onUpdateMedia}
              onDelete={onDeleteMedia}
              onPick={(url) => {
                mediaPickerCb(url);
                setMediaPickerCb(null);
                toast.success("Image applied to section");
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}