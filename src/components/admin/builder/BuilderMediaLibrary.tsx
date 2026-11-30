import { useRef, useState } from "react";
import { Check, Copy, Folder, ImagePlus, RefreshCw, Search, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import type { StoreMediaRecord } from "@/lib/types";

const FOLDERS = ["all", "hero", "editorial", "products", "pages", "general"] as const;

interface BuilderMediaLibraryProps {
  media: StoreMediaRecord[];
  onUpload: (payload: {
    name: string;
    folder: string;
    mimeType: string;
    base64: string;
    altText?: string;
    replaceId?: string;
  }) => Promise<StoreMediaRecord>;
  onUpdate: (payload: { id: string; name: string; folder: string; alt_text: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onPick?: (url: string) => void;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function BuilderMediaLibrary({
  media,
  onUpload,
  onUpdate,
  onDelete,
  onPick,
}: BuilderMediaLibraryProps) {
  const [folder, setFolder] = useState<string>("all");
  const [uploadFolder, setUploadFolder] = useState<string>("hero");
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const [editing, setEditing] = useState<StoreMediaRecord | null>(null);
  const [replaceTarget, setReplaceTarget] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);

  const filtered = media.filter((m) => {
    if (folder !== "all" && m.folder !== folder) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return m.name.toLowerCase().includes(q) || m.alt_text.toLowerCase().includes(q);
    }
    return true;
  });

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const list = Array.from(files);
      for (let i = 0; i < list.length; i++) {
        const file = list[i]!;
        setProgress(`Uploading ${i + 1} / ${list.length}: ${file.name}`);
        const base64 = await fileToBase64(file);
        await onUpload({
          name: file.name,
          folder: uploadFolder,
          mimeType: file.type || "image/jpeg",
          base64,
        });
      }
      toast.success(`Uploaded ${list.length} image(s)`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      setProgress("");
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleReplace = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !replaceTarget) return;
    setUploading(true);
    setProgress(`Replacing with ${file.name}...`);
    try {
      const base64 = await fileToBase64(file);
      await onUpload({
        name: file.name,
        folder: uploadFolder,
        mimeType: file.type || "image/jpeg",
        base64,
        replaceId: replaceTarget,
      });
      toast.success("Image replaced cleanly (existing links preserved)");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Replace failed");
    } finally {
      setUploading(false);
      setProgress("");
      setReplaceTarget(null);
      if (replaceRef.current) replaceRef.current.value = "";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
            className="min-h-10 border border-border bg-ivory px-3 text-xs uppercase"
          >
            {FOLDERS.filter((f) => f !== "all").map((f) => (
              <option key={f} value={f}>
                Folder: {f}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-10 items-center gap-2 bg-obsidian px-4 text-xs font-semibold uppercase tracking-wider text-ivory disabled:opacity-50"
          >
            <Upload className="h-4 w-4 text-gold" />
            {uploading ? progress || "Uploading..." : "Upload photos / videos (PC / Phone)"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/mp4,video/webm"
            multiple
            onChange={(e) => void handleFiles(e.target.files)}
            className="hidden"
          />
          <input
            ref={replaceRef}
            type="file"
            accept="image/*,video/mp4,video/webm"
            onChange={(e) => void handleReplace(e.target.files)}
            className="hidden"
          />
        </div>

        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search images..."
            className="min-h-10 w-full border border-border bg-ivory pl-9 pr-3 text-xs"
          />
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {FOLDERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFolder(f)}
            className={`inline-flex shrink-0 items-center gap-1.5 border px-3 py-1.5 text-[11px] uppercase ${
              folder === f ? "border-obsidian bg-obsidian text-ivory" : "border-border bg-card text-foreground"
            }`}
          >
            <Folder className="h-3 w-3 text-gold" />
            {f}
          </button>
        ))}
      </div>

      {editing && (
        <div className="border border-gold bg-card p-4 space-y-3">
          <p className="text-xs font-semibold uppercase text-gold">Edit Media Details</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="Filename"
              className="border border-border bg-ivory px-3 py-2 text-xs"
            />
            <select
              value={editing.folder}
              onChange={(e) => setEditing({ ...editing, folder: e.target.value })}
              className="border border-border bg-ivory px-3 py-2 text-xs"
            >
              {FOLDERS.filter((f) => f !== "all").map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
            <input
              value={editing.alt_text}
              onChange={(e) => setEditing({ ...editing, alt_text: e.target.value })}
              placeholder="Alt text (SEO)"
              className="border border-border bg-ivory px-3 py-2 text-xs"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={async () => {
                await onUpdate({
                  id: editing.id,
                  name: editing.name,
                  folder: editing.folder,
                  alt_text: editing.alt_text,
                });
                setEditing(null);
                toast.success("Media updated");
              }}
              className="bg-obsidian px-4 py-2 text-xs uppercase text-ivory"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="border border-border px-4 py-2 text-xs uppercase"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="border border-dashed border-border bg-card p-10 text-center text-xs text-muted-foreground">
          <ImagePlus className="mx-auto mb-2 h-6 w-6 text-gold" />
          No images in this folder yet. Tap Upload Images to add photos from your PC or phone camera roll.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {filtered.map((item) => (
            <div key={item.id} className="border border-border bg-card flex flex-col">
              <div className="aspect-square overflow-hidden bg-secondary">
                {item.mime_type?.startsWith("video/") ? (
                  <video src={item.url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                ) : (
                  <img src={item.url} alt={item.alt_text || item.name} className="h-full w-full object-cover" />
                )}
              </div>
              <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <p className="truncate text-xs font-medium text-foreground">{item.name}</p>
                  <p className="text-[10px] uppercase text-muted-foreground">
                    {item.folder} · {Math.max(1, Math.round(item.size_bytes / 1024))} KB
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {onPick && (
                    <button
                      type="button"
                      onClick={() => onPick(item.url)}
                      className="flex-1 inline-flex items-center justify-center gap-1 bg-gold px-2 py-1.5 text-[10px] font-semibold uppercase text-obsidian"
                    >
                      <Check className="h-3 w-3" />
                      Select
                    </button>
                  )}
                  <button
                    type="button"
                    title="Copy URL"
                    onClick={() => {
                      void navigator.clipboard?.writeText(item.url);
                      toast.success("Image URL copied");
                    }}
                    className="border border-border p-1.5 hover:border-gold"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    title="Replace image"
                    onClick={() => {
                      setReplaceTarget(item.id);
                      replaceRef.current?.click();
                    }}
                    className="border border-border p-1.5 hover:border-gold"
                  >
                    <RefreshCw className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    className="border border-border px-2 py-1 text-[10px] uppercase hover:border-gold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    title="Delete unused image"
                    onClick={async () => {
                      if (!confirm(`Delete "${item.name}"?`)) return;
                      try {
                        await onDelete(item.id);
                        toast.success("Image deleted");
                      } catch (err) {
                        toast.error(err instanceof Error ? err.message : "Delete failed");
                      }
                    }}
                    className="border border-border p-1.5 text-destructive hover:border-destructive"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}