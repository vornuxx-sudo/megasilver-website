import { useState } from "react";
import { Plus, RotateCcw, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Language, SiteContent } from "@/lib/types";
import { DEFAULT_SITE_CONTENT } from "@/lib/cms-defaults";

export function AdminSiteEditor({
  content,
  onChange,
  onSave,
}: {
  content: SiteContent;
  onChange: (next: SiteContent) => void;
  onSave: () => Promise<void>;
}) {
  const [editLang, setEditLang] = useState<Language>("uz");
  const [uploadingSlot, setUploadingSlot] = useState<"heroUrl" | "editorialUrl" | null>(null);
  const [saving, setSaving] = useState(false);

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
      onChange({
        ...content,
        images: { ...content.images, [slot]: `/api/public/media/${encodeURIComponent(path)}` },
      });
      toast.success("Rasm yuklandi — saqlashni bosing");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Yuklashda xatolik");
    } finally {
      setUploadingSlot(null);
    }
  };

  const updateCaption = (key: keyof SiteContent["captions"], value: string) => {
    onChange({
      ...content,
      captions: {
        ...content.captions,
        [key]: { ...content.captions[key], [editLang]: value },
      },
    });
  };

  const updateFaq = (id: string, field: "q" | "a", value: string) => {
    onChange({
      ...content,
      faqs: content.faqs.map((f) =>
        f.id === id ? { ...f, [field]: { ...f[field], [editLang]: value } } : f
      ),
    });
  };

  const addFaq = () => {
    onChange({
      ...content,
      faqs: [
        ...content.faqs,
        {
          id: `faq-${Date.now()}`,
          q: { uz: "Yangi savol", ru: "Новый вопрос", en: "New question" },
          a: { uz: "Javob matni...", ru: "Текст ответа...", en: "Answer text..." },
        },
      ],
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="mt-6 space-y-6 text-xs">
      {/* 1. Theme Colors */}
      <section className="border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-2xl text-obsidian">Dizayn va ranglar (Theme)</h2>
          <button
            type="button"
            onClick={() => onChange({ ...content, theme: DEFAULT_SITE_CONTENT.theme })}
            className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 hover:border-obsidian"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Standart ranglar
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {(
            [
              ["obsidian", "Obsidian (To'q fon)"],
              ["charcoal", "Charcoal (Kartalar)"],
              ["ivory", "Warm Ivory (Asosiy fon)"],
              ["gold", "Champagne Gold (Aksent)"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block border border-border bg-ivory p-3">
              <span className="block text-[11px] uppercase text-muted-foreground">{label}</span>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="color"
                  value={content.theme[key]}
                  onChange={(e) =>
                    onChange({ ...content, theme: { ...content.theme, [key]: e.target.value } })
                  }
                  className="h-8 w-10 cursor-pointer border border-border bg-transparent"
                />
                <input
                  type="text"
                  value={content.theme[key]}
                  onChange={(e) =>
                    onChange({ ...content, theme: { ...content.theme, [key]: e.target.value } })
                  }
                  className="w-full border border-border bg-card px-2 py-1 font-mono text-xs"
                />
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* 2. Hero & Editorial Images */}
      <section className="border border-border bg-card p-5">
        <h2 className="font-editorial text-2xl text-obsidian">Bosh sahifa rasmlari</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {(
            [
              ["heroUrl", "Hero Banner rasmi"],
              ["editorialUrl", "Editorial bo'limi rasmi"],
            ] as const
          ).map(([slot, label]) => (
            <div key={slot} className="space-y-2 border border-border bg-ivory p-4">
              <p className="font-medium uppercase text-muted-foreground">{label}</p>
              <input
                type="text"
                value={content.images[slot]}
                onChange={(e) =>
                  onChange({ ...content, images: { ...content.images, [slot]: e.target.value } })
                }
                placeholder="Rasm URL yoki fayl yuklang (bo'sh = standart rasm)"
                className="w-full border border-border bg-card px-3 py-2"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 bg-obsidian px-3.5 py-2 text-ivory">
                <Upload className="h-3.5 w-3.5" />
                {uploadingSlot === slot ? "Yuklanmoqda..." : "Rasm yuklash"}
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

      {/* 3. Captions & Text (UZ / RU / EN) */}
      <section className="border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-2xl text-obsidian">Matnlar va sarlavhalar (UZ / RU / EN)</h2>
          <div className="flex border border-border bg-ivory p-0.5">
            {(["uz", "ru", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setEditLang(code)}
                className={`px-3 py-1 uppercase ${
                  editLang === code ? "bg-obsidian text-ivory" : "text-muted-foreground"
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="uppercase text-muted-foreground">Yuqori e'lon ({editLang})</label>
            <input
              value={content.captions.announcement[editLang]}
              onChange={(e) => updateCaption("announcement", e.target.value)}
              className="mt-1 w-full border border-border bg-ivory px-3 py-2"
            />
          </div>
          <div>
            <label className="uppercase text-muted-foreground">Hero ustki yozuv ({editLang})</label>
            <input
              value={content.captions.heroEyebrow[editLang]}
              onChange={(e) => updateCaption("heroEyebrow", e.target.value)}
              className="mt-1 w-full border border-border bg-ivory px-3 py-2"
            />
          </div>
          <div>
            <label className="uppercase text-muted-foreground">Hero sarlavha ({editLang})</label>
            <input
              value={content.captions.heroHeadline[editLang]}
              onChange={(e) => updateCaption("heroHeadline", e.target.value)}
              className="mt-1 w-full border border-border bg-ivory px-3 py-2"
            />
          </div>
          <div>
            <label className="uppercase text-muted-foreground">Hero tugma ({editLang})</label>
            <input
              value={content.captions.heroCta[editLang]}
              onChange={(e) => updateCaption("heroCta", e.target.value)}
              className="mt-1 w-full border border-border bg-ivory px-3 py-2"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="uppercase text-muted-foreground">Hero tavsif ({editLang})</label>
            <textarea
              rows={2}
              value={content.captions.heroSubheadline[editLang]}
              onChange={(e) => updateCaption("heroSubheadline", e.target.value)}
              className="mt-1 w-full border border-border bg-ivory px-3 py-2"
            />
          </div>
          <div>
            <label className="uppercase text-muted-foreground">Editorial sarlavha ({editLang})</label>
            <input
              value={content.captions.editorialTitle[editLang]}
              onChange={(e) => updateCaption("editorialTitle", e.target.value)}
              className="mt-1 w-full border border-border bg-ivory px-3 py-2"
            />
          </div>
          <div>
            <label className="uppercase text-muted-foreground">Manzil yozuvi ({editLang})</label>
            <input
              value={content.contacts.addressLabel[editLang]}
              onChange={(e) =>
                onChange({
                  ...content,
                  contacts: {
                    ...content.contacts,
                    addressLabel: { ...content.contacts.addressLabel, [editLang]: e.target.value },
                  },
                })
              }
              className="mt-1 w-full border border-border bg-ivory px-3 py-2"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="uppercase text-muted-foreground">Editorial matn ({editLang})</label>
            <textarea
              rows={2}
              value={content.captions.editorialBody[editLang]}
              onChange={(e) => updateCaption("editorialBody", e.target.value)}
              className="mt-1 w-full border border-border bg-ivory px-3 py-2"
            />
          </div>
        </div>
      </section>

      {/* 4. Owner Contacts, Socials & Yandex Links */}
      <section className="border border-border bg-card p-5">
        <h2 className="font-editorial text-2xl text-obsidian">Aloqa, ijtimoiy tarmoqlar va Yandex</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(
            [
              ["ownerName", "Do'kon egasi ismi"],
              ["phonePrimary", "Telefon 1"],
              ["phoneSecondary", "Telefon 2"],
              ["telegramOwnerUrl", "Telegram egasi (chat URL)"],
              ["telegramChannelUrl", "Telegram kanal URL"],
              ["instagramUrl", "Instagram URL"],
              ["youtubeUrl", "YouTube URL"],
              ["whatsappUrl", "WhatsApp URL"],
              ["facebookUrl", "Facebook / Taplink URL"],
              ["yandexMapsUrl", "Yandex Xarita URL"],
              ["yandexTaxiUrl", "Yandex Taxi URL"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="uppercase text-muted-foreground">{label}</label>
              <input
                value={content.contacts[key]}
                onChange={(e) =>
                  onChange({
                    ...content,
                    contacts: { ...content.contacts, [key]: e.target.value },
                  })
                }
                className="mt-1 w-full border border-border bg-ivory px-3 py-2"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 5. FAQ Editor */}
      <section className="border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-2xl text-obsidian">FAQ savol-javoblar ({editLang.toUpperCase()})</h2>
          <button
            type="button"
            onClick={addFaq}
            className="inline-flex items-center gap-1.5 border border-obsidian px-3 py-1.5 uppercase"
          >
            <Plus className="h-3.5 w-3.5" />
            Savol qo'shish
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {content.faqs.map((faq) => (
            <div key={faq.id} className="space-y-2 border border-border bg-ivory p-3.5">
              <div className="flex items-center gap-2">
                <input
                  value={faq.q[editLang]}
                  onChange={(e) => updateFaq(faq.id, "q", e.target.value)}
                  className="flex-1 border border-border bg-card px-3 py-2 font-medium"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange({ ...content, faqs: content.faqs.filter((x) => x.id !== faq.id) })
                  }
                  aria-label="Delete FAQ"
                  className="p-2 text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={faq.a[editLang]}
                onChange={(e) => updateFaq(faq.id, "a", e.target.value)}
                className="w-full border border-border bg-card px-3 py-2"
              />
            </div>
          ))}
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="bg-obsidian px-8 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase text-ivory disabled:opacity-50"
      >
        {saving ? "Saqlanmoqda..." : "Barcha dizayn va matnlarni saqlash"}
      </button>
    </form>
  );
}