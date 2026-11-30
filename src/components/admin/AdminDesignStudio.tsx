import { useEffect, useRef, useState } from "react";
import {
  Copy,
  History,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  Trash2,
  Undo2,
} from "lucide-react";
import type { SavedThemePreset, SiteContent, SiteTheme, SiteVersionRecord } from "@/lib/types";
import { BUILTIN_THEME_PRESETS, DEFAULT_THEME } from "@/lib/cms-defaults";
import { AVAILABLE_BODY_FONTS, AVAILABLE_HEADING_FONTS } from "@/lib/theme-engine";

const COLOR_FIELDS: ReadonlyArray<[keyof SiteTheme, string]> = [
  ["ivory", "Main Background"],
  ["obsidian", "Secondary Dark BG"],
  ["charcoal", "Dark Card Surface"],
  ["cardBg", "Light Card Surface"],
  ["gold", "Accent Color"],
  ["textPrimary", "Primary Text"],
  ["textSecondary", "Secondary Text"],
  ["borderColor", "Border Color"],
  ["buttonBg", "Button Background"],
  ["buttonText", "Button Text"],
  ["buttonHover", "Button Hover"],
];

export function AdminDesignStudio({
  draft,
  hasDraft,
  publishedVersion,
  savedThemes,
  versions,
  busy,
  onChangeDraft,
  onChangeThemes,
  onSaveDraft,
  onPublish,
  onDiscardDraft,
  onRestoreVersion,
}: {
  draft: SiteContent;
  hasDraft: boolean;
  publishedVersion: number;
  savedThemes: SavedThemePreset[];
  versions: SiteVersionRecord[];
  busy: boolean;
  onChangeDraft: (next: SiteContent) => void;
  onChangeThemes: (next: SavedThemePreset[]) => void;
  onSaveDraft: () => Promise<void>;
  onPublish: (label: string) => Promise<void>;
  onDiscardDraft: () => Promise<void>;
  onRestoreVersion: (versionId: string) => Promise<void>;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [showPreview, setShowPreview] = useState(true);
  const [newThemeName, setNewThemeName] = useState("");
  const [publishLabel, setPublishLabel] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");

  const pushPreview = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage({ type: "MEGA_SILVER_PREVIEW", content: draft }, window.location.origin);
  };

  useEffect(() => {
    pushPreview();
  }, [draft]);

  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      if ((ev.data as { type?: string } | null)?.type === "MEGA_SILVER_PREVIEW_READY") {
        pushPreview();
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [draft]);

  const setThemeField = <K extends keyof Required<SiteTheme>>(key: K, val: Required<SiteTheme>[K]) => {
    onChangeDraft({ ...draft, theme: { ...draft.theme, [key]: val } });
  };

  const allThemes = savedThemes.length > 0 ? savedThemes : BUILTIN_THEME_PRESETS;

  const createCustomTheme = () => {
    const name = newThemeName.trim() || `Custom Theme ${allThemes.length + 1}`;
    const next: SavedThemePreset = {
      id: `custom-${Date.now()}`,
      name,
      mode: "custom",
      theme: { ...draft.theme },
    };
    onChangeThemes([...allThemes, next]);
    setNewThemeName("");
  };

  const duplicateTheme = (preset: SavedThemePreset) => {
    onChangeThemes([
      ...allThemes,
      {
        id: `custom-${Date.now()}`,
        name: `${preset.name} (Copy)`,
        mode: "custom",
        theme: { ...preset.theme },
      },
    ]);
  };

  const commitRename = (id: string) => {
    if (!renameText.trim()) return;
    onChangeThemes(allThemes.map((t) => (t.id === id ? { ...t, name: renameText.trim() } : t)));
    setRenamingId(null);
    setRenameText("");
  };

  return (
    <div className="mt-6 space-y-6 text-xs">
      {/* Workflow Bar: Save Draft / Preview / Publish / Discard */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="border border-gold/60 bg-gold/10 px-2.5 py-1 font-semibold uppercase text-foreground">
            Live v{publishedVersion}
          </span>
          {hasDraft && (
            <span className="border border-amber-500/50 bg-amber-500/10 px-2.5 py-1 font-medium text-amber-800">
              Unpublished Draft
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="border border-border px-3 py-1.5 uppercase hover:border-obsidian"
          >
            {showPreview ? "Hide Live Preview" : "Show Live Preview"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            value={publishLabel}
            onChange={(e) => setPublishLabel(e.target.value)}
            placeholder="Version note (optional)"
            className="w-44 border border-border bg-ivory px-2.5 py-1.5"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => void onSaveDraft()}
            className="inline-flex items-center gap-1.5 border border-obsidian px-3.5 py-1.5 font-medium uppercase hover:bg-obsidian hover:text-ivory disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onDiscardDraft()}
            className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 uppercase text-muted-foreground hover:border-destructive hover:text-destructive disabled:opacity-50"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Discard
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              await onPublish(publishLabel);
              setPublishLabel("");
            }}
            className="inline-flex items-center gap-1.5 bg-obsidian px-4 py-1.5 font-semibold uppercase tracking-wider text-ivory hover:bg-charcoal disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5 text-gold" />
            Publish Live
          </button>
        </div>
      </div>

      <div className={`grid gap-6 ${showPreview ? "xl:grid-cols-12" : ""}`}>
        {/* Controls Column */}
        <div className={`space-y-6 ${showPreview ? "xl:col-span-6" : ""}`}>
          {/* Theme Presets & Custom Themes */}
          <section className="border border-border bg-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-editorial text-2xl text-foreground">Themes (Luxury / Dark / Light / Custom)</h2>
              <button
                type="button"
                onClick={() => onChangeDraft({ ...draft, theme: { ...DEFAULT_THEME } })}
                className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 hover:border-obsidian"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restore Original Luxury
              </button>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {allThemes.map((preset) => (
                <div key={preset.id} className="flex items-center justify-between gap-2 border border-border bg-ivory p-2.5">
                  <div className="min-w-0 flex-1">
                    {renamingId === preset.id ? (
                      <div className="flex gap-1">
                        <input
                          value={renameText}
                          onChange={(e) => setRenameText(e.target.value)}
                          className="w-full border border-border bg-card px-2 py-1"
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(preset.id)}
                          className="bg-obsidian px-2 text-ivory"
                        >
                          OK
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onChangeDraft({ ...draft, theme: { ...DEFAULT_THEME, ...preset.theme } })}
                        className="text-left hover:text-gold"
                      >
                        <p className="truncate font-semibold text-foreground">{preset.name}</p>
                        <div className="mt-1 flex gap-1">
                          {[preset.theme.ivory, preset.theme.obsidian, preset.theme.gold, preset.theme.buttonBg].map(
                            (hex, i) => (
                              <span
                                key={i}
                                className="inline-block h-3 w-5 border border-border"
                                style={{ backgroundColor: hex }}
                              />
                            )
                          )}
                        </div>
                      </button>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      title="Duplicate theme"
                      onClick={() => duplicateTheme(preset)}
                      className="border border-border p-1 hover:border-obsidian"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                    {preset.mode === "custom" && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(preset.id);
                            setRenameText(preset.name);
                          }}
                          className="border border-border px-1.5 py-0.5 text-[10px] hover:border-obsidian"
                        >
                          Rename
                        </button>
                        <button
                          type="button"
                          title="Delete custom theme"
                          onClick={() => onChangeThemes(allThemes.filter((x) => x.id !== preset.id))}
                          className="border border-border p-1 text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                value={newThemeName}
                onChange={(e) => setNewThemeName(e.target.value)}
                placeholder="New custom theme name..."
                className="flex-1 border border-border bg-ivory px-3 py-2"
              />
              <button
                type="button"
                onClick={createCustomTheme}
                className="inline-flex items-center gap-1.5 border border-obsidian px-4 py-2 font-medium uppercase hover:bg-obsidian hover:text-ivory"
              >
                <Plus className="h-3.5 w-3.5" />
                Save Theme
              </button>
            </div>
          </section>

          {/* Global Colors */}
          <section className="border border-border bg-card p-5">
            <h2 className="font-editorial text-2xl text-foreground">Global Colors</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {COLOR_FIELDS.map(([key, label]) => (
                <label key={key} className="block border border-border bg-ivory p-2.5">
                  <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <input
                      type="color"
                      value={String(draft.theme[key] ?? "#0A0A0C")}
                      onChange={(e) => setThemeField(key, e.target.value as never)}
                      className="h-7 w-9 cursor-pointer border border-border bg-transparent"
                    />
                    <input
                      type="text"
                      value={String(draft.theme[key] ?? "")}
                      onChange={(e) => setThemeField(key, e.target.value as never)}
                      className="w-full border border-border bg-card px-2 py-1 font-mono text-[11px]"
                    />
                  </div>
                </label>
              ))}
            </div>
          </section>

          {/* Typography & Layout */}
          <section className="border border-border bg-card p-5">
            <h2 className="font-editorial text-2xl text-foreground">Typography, Buttons & Layout</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="uppercase text-muted-foreground">Heading Font</span>
                <select
                  value={draft.theme.headingFont}
                  onChange={(e) => setThemeField("headingFont", e.target.value)}
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                >
                  {AVAILABLE_HEADING_FONTS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="uppercase text-muted-foreground">Body Font</span>
                <select
                  value={draft.theme.bodyFont}
                  onChange={(e) => setThemeField("bodyFont", e.target.value)}
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                >
                  {AVAILABLE_BODY_FONTS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="uppercase text-muted-foreground">Heading Size</span>
                <select
                  value={draft.theme.headingScale}
                  onChange={(e) => setThemeField("headingScale", e.target.value as Required<SiteTheme>["headingScale"])}
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                >
                  <option value="compact">Compact</option>
                  <option value="standard">Standard</option>
                  <option value="grand">Grand Luxury</option>
                </select>
              </label>
              <label className="block">
                <span className="uppercase text-muted-foreground">Body Text Size</span>
                <select
                  value={draft.theme.bodySize}
                  onChange={(e) => setThemeField("bodySize", e.target.value as Required<SiteTheme>["bodySize"])}
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                >
                  <option value="14px">14px</option>
                  <option value="15px">15px (Default)</option>
                  <option value="16px">16px</option>
                  <option value="17px">17px</option>
                </select>
              </label>
              <label className="block">
                <span className="uppercase text-muted-foreground">Heading Weight</span>
                <select
                  value={draft.theme.headingWeight}
                  onChange={(e) => setThemeField("headingWeight", e.target.value as Required<SiteTheme>["headingWeight"])}
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                >
                  <option value="400">400 Regular</option>
                  <option value="500">500 Medium</option>
                  <option value="600">600 SemiBold</option>
                  <option value="700">700 Bold</option>
                </select>
              </label>
              <label className="block">
                <span className="uppercase text-muted-foreground">Border Radius</span>
                <select
                  value={draft.theme.borderRadius}
                  onChange={(e) => setThemeField("borderRadius", e.target.value as Required<SiteTheme>["borderRadius"])}
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                >
                  <option value="0px">Sharp Editorial (0px)</option>
                  <option value="4px">Subtle (4px)</option>
                  <option value="8px">Soft (8px)</option>
                  <option value="14px">Rounded (14px)</option>
                </select>
              </label>
              <label className="block">
                <span className="uppercase text-muted-foreground">Card Shadow</span>
                <select
                  value={draft.theme.cardShadow}
                  onChange={(e) => setThemeField("cardShadow", e.target.value as Required<SiteTheme>["cardShadow"])}
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                >
                  <option value="none">Flat (None)</option>
                  <option value="subtle">Subtle Depth</option>
                  <option value="elevated">Elevated</option>
                </select>
              </label>
              <label className="block">
                <span className="uppercase text-muted-foreground">Section Spacing</span>
                <select
                  value={draft.theme.sectionSpacing}
                  onChange={(e) => setThemeField("sectionSpacing", e.target.value as Required<SiteTheme>["sectionSpacing"])}
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                >
                  <option value="compact">Compact</option>
                  <option value="standard">Standard</option>
                  <option value="generous">Generous</option>
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="uppercase text-muted-foreground">Container Width</span>
                <select
                  value={draft.theme.containerWidth}
                  onChange={(e) => setThemeField("containerWidth", e.target.value as Required<SiteTheme>["containerWidth"])}
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                >
                  <option value="1140px">Intimate (1140px)</option>
                  <option value="1280px">Boutique Standard (1280px)</option>
                  <option value="1440px">Wide Editorial (1440px)</option>
                </select>
              </label>
            </div>
          </section>

          {/* Version History */}
          <section className="border border-border bg-card p-5">
            <h2 className="flex items-center gap-2 font-editorial text-2xl text-foreground">
              <History className="h-5 w-5 text-gold" />
              Version History ({versions.length})
            </h2>
            {versions.length === 0 ? (
              <p className="mt-3 text-muted-foreground">Publish changes to create restore points.</p>
            ) : (
              <div className="mt-3 max-h-60 space-y-2 overflow-y-auto">
                {versions.map((v) => (
                  <div key={v.id} className="flex items-center justify-between gap-2 border border-border bg-ivory p-2.5">
                    <div>
                      <p className="font-semibold text-foreground">
                        v{v.version_number} — {v.label}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {v.published_by_email ?? "owner"} · {new Date(v.created_at).toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onRestoreVersion(v.id)}
                      className="border border-obsidian px-2.5 py-1 uppercase hover:bg-obsidian hover:text-ivory disabled:opacity-50"
                    >
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Live Storefront Preview Column */}
        {showPreview && (
          <div className="xl:col-span-6">
            <div className="sticky top-4 border border-border bg-card p-3">
              <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
                <p className="font-semibold uppercase tracking-wider text-foreground">Live Draft Preview</p>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    className={`inline-flex items-center gap-1 border px-2.5 py-1 ${
                      previewDevice === "desktop" ? "border-obsidian bg-obsidian text-ivory" : "border-border"
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    className={`inline-flex items-center gap-1 border px-2.5 py-1 ${
                      previewDevice === "mobile" ? "border-obsidian bg-obsidian text-ivory" : "border-border"
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    Mobile
                  </button>
                </div>
              </div>
              <div className="flex justify-center overflow-auto bg-secondary p-2">
                <iframe
                  ref={iframeRef}
                  src="/"
                  title="Live Storefront Preview"
                  onLoad={pushPreview}
                  className="h-[720px] border border-border bg-ivory transition-all duration-300"
                  style={{ width: previewDevice === "mobile" ? "390px" : "100%" }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}