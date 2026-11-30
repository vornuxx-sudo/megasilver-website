import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Code2, Eye, FileCode, RotateCcw, Save, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { ALL_SECTION_TYPES } from "@/lib/cms-defaults";
import { validateCustomCss } from "@/lib/theme-engine";
import type { HomeSectionConfig, SiteContent, SiteVersionRecord } from "@/lib/types";

interface VirtualFile {
  path: string;
  label: string;
  kind: "css" | "json";
  group: string;
}

interface BuilderCodeEditorProps {
  draft: SiteContent;
  versions: SiteVersionRecord[];
  busy: boolean;
  onChangeDraft: (next: SiteContent) => void;
  onSaveCodeDraft: (content: SiteContent) => Promise<void>;
  onPublishCode: (content: SiteContent, label: string) => Promise<void>;
  onRestoreVersion: (versionId: string) => Promise<void>;
  onPreviewClick: () => void;
}

export function BuilderCodeEditor({
  draft,
  versions,
  busy,
  onChangeDraft,
  onSaveCodeDraft,
  onPublishCode,
  onRestoreVersion,
  onPreviewClick,
}: BuilderCodeEditorProps) {
  const files = useMemo<VirtualFile[]>(() => {
    const list: VirtualFile[] = [
      { path: "styles/global.css", label: "global.css", kind: "css", group: "Styles" },
      { path: "styles/responsive.css", label: "responsive.css", kind: "css", group: "Styles" },
      { path: "styles/animations.css", label: "animations.css", kind: "css", group: "Styles" },
      { path: "theme/tokens.json", label: "tokens.json", kind: "json", group: "Theme & Layout" },
      { path: "sections/header.json", label: "header.json", kind: "json", group: "Theme & Layout" },
      { path: "sections/footer.json", label: "footer.json", kind: "json", group: "Theme & Layout" },
      { path: "pages/homepage.json", label: "homepage.json", kind: "json", group: "Theme & Layout" },
    ];
    for (const sec of draft.sections) {
      const id = sec.instanceId || sec.id;
      const label = ALL_SECTION_TYPES.find((t) => t.id === sec.id)?.label ?? sec.id;
      list.push({
        path: `sections/${id}.json`,
        label: `${id}.json (${label})`,
        kind: "json",
        group: "Sections",
      });
    }
    return list;
  }, [draft.sections]);

  const [activePath, setActivePath] = useState<string>("styles/global.css");
  const [findText, setFindText] = useState("");
  const [publishLabel, setPublishLabel] = useState("");

  const readFileText = (path: string): string => {
    const ov = draft.codeOverrides;
    if (path === "styles/global.css") return ov?.globalCss ?? "";
    if (path === "styles/responsive.css") return ov?.responsiveCss ?? "";
    if (path === "styles/animations.css") return ov?.animationsCss ?? "";
    if (path === "theme/tokens.json") return JSON.stringify(draft.theme, null, 2);
    if (path === "sections/header.json") return JSON.stringify(ov?.headerConfig ?? {}, null, 2);
    if (path === "sections/footer.json") return JSON.stringify(ov?.footerConfig ?? {}, null, 2);
    if (path === "pages/homepage.json") return JSON.stringify(draft.sections, null, 2);
    if (path.startsWith("sections/")) {
      const inst = path.slice("sections/".length, -".json".length);
      const sec = draft.sections.find((s) => (s.instanceId || s.id) === inst);
      return JSON.stringify(sec ?? {}, null, 2);
    }
    return "";
  };

  const [buffer, setBuffer] = useState<string>(() => readFileText("styles/global.css"));
  const [validationError, setValidationError] = useState<string | null>(null);

  const activeFile = files.find((f) => f.path === activePath) ?? files[0]!;

  const selectFile = (path: string) => {
    setActivePath(path);
    setBuffer(readFileText(path));
    setValidationError(null);
  };

  const applyBufferToDraft = (text: string): SiteContent | null => {
    if (activeFile.kind === "css") {
      const check = validateCustomCss(text);
      if (!check.valid) {
        setValidationError(check.error ?? "Invalid CSS");
        return null;
      }
      setValidationError(null);
      const ov = draft.codeOverrides ?? { globalCss: "", responsiveCss: "", animationsCss: "" };
      const key =
        activeFile.path === "styles/global.css"
          ? "globalCss"
          : activeFile.path === "styles/responsive.css"
            ? "responsiveCss"
            : "animationsCss";
      return { ...draft, codeOverrides: { ...ov, [key]: text } };
    }
    try {
      const parsed = JSON.parse(text);
      setValidationError(null);
      const ov = draft.codeOverrides ?? { globalCss: "", responsiveCss: "", animationsCss: "" };
      if (activeFile.path === "theme/tokens.json") {
        return { ...draft, theme: { ...draft.theme, ...parsed } };
      }
      if (activeFile.path === "sections/header.json") {
        return { ...draft, codeOverrides: { ...ov, headerConfig: parsed } };
      }
      if (activeFile.path === "sections/footer.json") {
        return { ...draft, codeOverrides: { ...ov, footerConfig: parsed } };
      }
      if (activeFile.path === "pages/homepage.json") {
        if (!Array.isArray(parsed)) throw new Error("Homepage sections must be an array");
        return { ...draft, sections: parsed as HomeSectionConfig[] };
      }
      if (activeFile.path.startsWith("sections/")) {
        const inst = activeFile.path.slice("sections/".length, -".json".length);
        return {
          ...draft,
          sections: draft.sections.map((s) =>
            (s.instanceId || s.id) === inst ? { ...s, ...(parsed as HomeSectionConfig) } : s
          ),
        };
      }
      return draft;
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : "Invalid JSON");
      return null;
    }
  };

  const handleEdit = (val: string) => {
    setBuffer(val);
    const updated = applyBufferToDraft(val);
    if (updated) onChangeDraft(updated);
  };

  const handleFormat = () => {
    if (activeFile.kind === "json") {
      try {
        const formatted = JSON.stringify(JSON.parse(buffer), null, 2);
        handleEdit(formatted);
        toast.success("Formatted JSON");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Cannot format invalid JSON");
      }
    } else {
      const formatted = buffer
        .replace(/\s*\{\s*/g, " {\n  ")
        .replace(/;\s*/g, ";\n  ")
        .replace(/\n\s*\}/g, "\n}\n");
      handleEdit(formatted.trim() + "\n");
      toast.success("Formatted CSS");
    }
  };

  const lineCount = Math.max(12, buffer.split("\n").length);
  const matchCount = findText.trim()
    ? buffer.toLowerCase().split(findText.trim().toLowerCase()).length - 1
    : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* File Explorer */}
      <aside className="border border-border bg-card p-3 lg:col-span-3 space-y-3">
        <div className="flex items-center gap-2 border-b border-border pb-2">
          <Code2 className="h-4 w-4 text-gold" />
          <h3 className="text-xs font-semibold uppercase tracking-wider">Storefront Files</h3>
        </div>
        {(["Styles", "Theme & Layout", "Sections"] as const).map((group) => (
          <div key={group} className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{group}</p>
            {files
              .filter((f) => f.group === group)
              .map((f) => (
                <button
                  key={f.path}
                  type="button"
                  onClick={() => selectFile(f.path)}
                  className={`flex w-full items-center gap-2 px-2.5 py-2 text-left text-xs transition-colors ${
                    activePath === f.path
                      ? "bg-obsidian text-ivory font-medium"
                      : "text-foreground hover:bg-secondary"
                  }`}
                >
                  <FileCode className="h-3.5 w-3.5 shrink-0 text-gold" />
                  <span className="truncate">{f.label}</span>
                </button>
              ))}
          </div>
        ))}
      </aside>

      {/* Editor Workspace */}
      <div className="lg:col-span-9 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border border-border bg-card p-3">
          <div className="flex items-center gap-2">
            <span className="bg-obsidian px-2.5 py-1 text-[11px] font-mono text-gold">{activeFile.path}</span>
            {validationError ? (
              <span className="inline-flex items-center gap-1 text-xs text-destructive">
                <AlertTriangle className="h-3.5 w-3.5" />
                {validationError}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Valid {activeFile.kind.toUpperCase()}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <input
                value={findText}
                onChange={(e) => setFindText(e.target.value)}
                placeholder="Find..."
                className="h-8 w-36 border border-border bg-ivory pl-8 pr-2 text-xs"
              />
              {findText.trim() && (
                <span className="ml-1 text-[10px] text-muted-foreground">{matchCount} found</span>
              )}
            </div>
            <button
              type="button"
              onClick={handleFormat}
              className="inline-flex h-8 items-center gap-1 border border-border px-2.5 text-[11px] uppercase hover:border-gold"
            >
              <Sparkles className="h-3 w-3 text-gold" />
              Format
            </button>
            <button
              type="button"
              onClick={onPreviewClick}
              className="inline-flex h-8 items-center gap-1 border border-border px-2.5 text-[11px] uppercase hover:border-gold"
            >
              <Eye className="h-3 w-3" />
              Preview
            </button>
          </div>
        </div>

        {/* Line-numbered Code Surface */}
        <div className="flex border border-obsidian bg-obsidian text-ivory font-mono text-xs overflow-hidden">
          <div className="select-none border-r border-ivory/10 bg-charcoal px-3 py-3 text-right text-silver/50 leading-6">
            {Array.from({ length: lineCount }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <textarea
            value={buffer}
            onChange={(e) => handleEdit(e.target.value)}
            spellCheck={false}
            rows={Math.min(28, Math.max(14, lineCount))}
            className="w-full resize-y bg-obsidian p-3 font-mono text-xs leading-6 text-ivory focus:outline-none"
          />
        </div>

        {/* Save & Validated Publish Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-card p-3">
          <p className="text-[11px] text-muted-foreground">
            Server-side validation blocks unsafe scripts or invalid syntax before publishing. Backend secrets are isolated.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={publishLabel}
              onChange={(e) => setPublishLabel(e.target.value)}
              placeholder="Version label (optional)"
              className="h-9 border border-border bg-ivory px-2.5 text-xs"
            />
            <button
              type="button"
              disabled={busy || Boolean(validationError)}
              onClick={async () => {
                const updated = applyBufferToDraft(buffer);
                if (!updated) return;
                await onSaveCodeDraft(updated);
              }}
              className="inline-flex h-9 items-center gap-1.5 border border-obsidian px-3.5 text-xs font-semibold uppercase disabled:opacity-40"
            >
              <Save className="h-3.5 w-3.5" />
              Save Code Draft
            </button>
            <button
              type="button"
              disabled={busy || Boolean(validationError)}
              onClick={async () => {
                const updated = applyBufferToDraft(buffer);
                if (!updated) return;
                await onPublishCode(updated, publishLabel);
                setPublishLabel("");
              }}
              className="inline-flex h-9 items-center gap-1.5 bg-gold px-4 text-xs font-semibold uppercase text-obsidian disabled:opacity-40"
            >
              Validate & Publish
            </button>
          </div>
        </div>

        {/* Quick Rollback Strip */}
        {versions.length > 0 && (
          <div className="border border-border bg-card p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Recent Code & Storefront Backups
            </p>
            <div className="flex flex-wrap gap-2">
              {versions.slice(0, 5).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={async () => {
                    if (!confirm(`Restore version v${v.version_number} (${v.label})?`)) return;
                    await onRestoreVersion(v.id);
                  }}
                  className="inline-flex items-center gap-1.5 border border-border bg-ivory px-2.5 py-1 text-[11px] hover:border-gold"
                >
                  <RotateCcw className="h-3 w-3 text-gold" />
                  v{v.version_number}: {v.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}