import { Plus, Trash2, Image as ImageIcon } from "lucide-react";

import type { Language, SectionStyleConfig } from "@/lib/types";

interface Props {
  sectionId: string;
  cfg: SectionStyleConfig;
  editLang: Language;
  updateSettings: (patch: Partial<SectionStyleConfig>) => void;
  onOpenMediaPicker: (onPicked: (url: string) => void) => void;
}

const input = "mt-1 w-full border border-border bg-background px-2.5 py-2 text-xs text-foreground";
const btn = "inline-flex items-center gap-1.5 border border-border px-2.5 py-1.5 text-[11px] text-foreground hover:border-white/50";

/** Extra editors for the silver rail videos, the "why" cards and the customer counter. */
export function SectionExtras({ sectionId, cfg, editLang, updateSettings, onOpenMediaPicker }: Props) {
  if (sectionId === "jewelry_rail") {
    const videos = cfg.videos ?? [];
    const set = (next: NonNullable<SectionStyleConfig["videos"]>) => updateSettings({ videos: next.length ? next : undefined });
    return (
      <div className="space-y-2.5 border-t border-border pt-3">
        <p className="text-[11px] font-semibold uppercase text-gold">Rail videos</p>
        <p className="text-[11px] text-muted-foreground">
          Each video hangs on the rail and plays with sound when tapped. Leave empty to use your product videos or the default ones. Use mp4 or webm.
        </p>
        {videos.map((v, i) => (
          <div key={i} className="space-y-1.5 border border-border p-2.5">
            <label className="text-[11px] uppercase text-muted-foreground">Video link</label>
            <div className="flex gap-1.5">
              <input
                value={v.url}
                onChange={(e) => set(videos.map((x, k) => (k === i ? { ...x, url: e.target.value } : x)))}
                placeholder="https://... .mp4"
                className={input}
              />
              <button type="button" className={btn} onClick={() => onOpenMediaPicker((url) => set(videos.map((x, k) => (k === i ? { ...x, url } : x))))}>
                <ImageIcon className="h-3.5 w-3.5" /> Library
              </button>
            </div>
            <label className="text-[11px] uppercase text-muted-foreground">Name ({editLang.toUpperCase()})</label>
            <input
              value={v.name?.[editLang] ?? ""}
              onChange={(e) => set(videos.map((x, k) => (k === i ? { ...x, name: { ...x.name, [editLang]: e.target.value } } : x)))}
              className={input}
            />
            <button type="button" className={btn} onClick={() => set(videos.filter((_, k) => k !== i))}>
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>
        ))}
        <button type="button" className={btn} onClick={() => set([...videos, { url: "", name: {} }])}>
          <Plus className="h-3.5 w-3.5" /> Add video
        </button>
      </div>
    );
  }

  if (sectionId === "why_choose") {
    const cards = cfg.cards ?? [];
    const set = (next: NonNullable<SectionStyleConfig["cards"]>) => updateSettings({ cards: next.length ? next : undefined });
    return (
      <div className="space-y-2.5 border-t border-border pt-3">
        <p className="text-[11px] font-semibold uppercase text-gold">Cards</p>
        <p className="text-[11px] text-muted-foreground">Leave empty to use the default three cards.</p>
        {cards.map((c, i) => (
          <div key={i} className="space-y-1.5 border border-border p-2.5">
            <label className="text-[11px] uppercase text-muted-foreground">Title ({editLang.toUpperCase()})</label>
            <input
              value={c.title?.[editLang] ?? ""}
              onChange={(e) => set(cards.map((x, k) => (k === i ? { ...x, title: { ...x.title, [editLang]: e.target.value } } : x)))}
              className={input}
            />
            <label className="text-[11px] uppercase text-muted-foreground">Text ({editLang.toUpperCase()})</label>
            <input
              value={c.body?.[editLang] ?? ""}
              onChange={(e) => set(cards.map((x, k) => (k === i ? { ...x, body: { ...x.body, [editLang]: e.target.value } } : x)))}
              className={input}
            />
            <button type="button" className={btn} onClick={() => set(cards.filter((_, k) => k !== i))}>
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>
        ))}
        <button type="button" className={btn} onClick={() => set([...cards, { title: {}, body: {} }])}>
          <Plus className="h-3.5 w-3.5" /> Add card
        </button>
      </div>
    );
  }

  if (sectionId === "reviews_globe") {
    return (
      <div className="space-y-2.5 border-t border-border pt-3">
        <p className="text-[11px] font-semibold uppercase text-gold">Customer counter</p>
        <label className="text-[11px] uppercase text-muted-foreground">How many customers love us</label>
        <input
          type="number"
          min={0}
          value={cfg.loveCount ?? ""}
          onChange={(e) => updateSettings({ loveCount: e.target.value === "" ? undefined : Math.max(0, Number(e.target.value)) })}
          placeholder="5000"
          className={input}
        />
      </div>
    );
  }

  return null;
}
