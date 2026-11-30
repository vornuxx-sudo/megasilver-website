import { useState } from "react";
import type { Language, StoreSettings } from "@/lib/types";
import { DEFAULT_PAYMENT_DETAILS } from "@/lib/cms-defaults";

export function AdminSettingsPanel({
  settings,
  canPayments,
  onChange,
  onSave,
}: {
  settings: StoreSettings;
  canPayments: boolean;
  onChange: (next: StoreSettings) => void;
  onSave: (reauthPassword?: string) => Promise<void>;
}) {
  const [reauthPassword, setReauthPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const pay = settings.payment_details ?? DEFAULT_PAYMENT_DETAILS;

  const setPay = (patch: Partial<typeof pay>) =>
    onChange({ ...settings, payment_details: { ...pay, ...patch } });

  const setContact = (key: keyof StoreSettings["site_content"]["contacts"], val: string) =>
    onChange({
      ...settings,
      site_content: {
        ...settings.site_content,
        contacts: { ...settings.site_content.contacts, [key]: val },
      },
    });

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
          await onSave(reauthPassword || undefined);
          setReauthPassword("");
        } finally {
          setSaving(false);
        }
      }}
      className="mt-6 space-y-6 text-xs"
    >
      {/* Business Identity & Languages */}
      <section className="border border-border bg-card p-5">
        <h2 className="font-editorial text-2xl text-foreground">Business Identity & Store Defaults</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="uppercase text-muted-foreground">Business Name *</span>
            <input
              required
              value={settings.brand_name}
              onChange={(e) => onChange({ ...settings, brand_name: e.target.value })}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="uppercase text-muted-foreground">Default Language</span>
            <select
              value={settings.default_language}
              onChange={(e) => onChange({ ...settings, default_language: e.target.value as Language })}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            >
              <option value="uz">Uzbek (UZ)</option>
              <option value="ru">Russian (RU)</option>
              <option value="en">English (EN)</option>
            </select>
          </label>
          <label className="block">
            <span className="uppercase text-muted-foreground">Currency Display</span>
            <input
              value={pay.currency_display}
              onChange={(e) => setPay({ currency_display: e.target.value })}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            />
          </label>
        </div>
      </section>

      {/* Contacts & Social Channels */}
      <section className="border border-border bg-card p-5">
        <h2 className="font-editorial text-2xl text-foreground">Owner Contacts, Social Links & Yandex</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="uppercase text-muted-foreground">Owner Name</span>
            <input
              value={settings.site_content.contacts.ownerName}
              onChange={(e) => setContact("ownerName", e.target.value)}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="uppercase text-muted-foreground">Telegram Username (for orders)</span>
            <input
              value={settings.telegram_contact}
              onChange={(e) => onChange({ ...settings, telegram_contact: e.target.value })}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="uppercase text-muted-foreground">Primary Phone *</span>
            <input
              required
              value={settings.phone}
              onChange={(e) => {
                onChange({
                  ...settings,
                  phone: e.target.value,
                  site_content: {
                    ...settings.site_content,
                    contacts: { ...settings.site_content.contacts, phonePrimary: e.target.value },
                  },
                });
              }}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="uppercase text-muted-foreground">Secondary Phone</span>
            <input
              value={settings.site_content.contacts.phoneSecondary}
              onChange={(e) => setContact("phoneSecondary", e.target.value)}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="uppercase text-muted-foreground">Instagram URL</span>
            <input
              value={settings.site_content.contacts.instagramUrl}
              onChange={(e) => setContact("instagramUrl", e.target.value)}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="uppercase text-muted-foreground">YouTube URL</span>
            <input
              value={settings.site_content.contacts.youtubeUrl}
              onChange={(e) => setContact("youtubeUrl", e.target.value)}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="uppercase text-muted-foreground">Telegram Channel URL</span>
            <input
              value={settings.site_content.contacts.telegramChannelUrl}
              onChange={(e) => setContact("telegramChannelUrl", e.target.value)}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="uppercase text-muted-foreground">WhatsApp URL</span>
            <input
              value={settings.site_content.contacts.whatsappUrl}
              onChange={(e) => setContact("whatsappUrl", e.target.value)}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="uppercase text-muted-foreground">Taplink / Facebook URL</span>
            <input
              value={settings.site_content.contacts.taplinkUrl}
              onChange={(e) => setContact("taplinkUrl", e.target.value)}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="uppercase text-muted-foreground">Yandex Maps URL</span>
            <input
              value={settings.site_content.contacts.yandexMapsUrl}
              onChange={(e) => setContact("yandexMapsUrl", e.target.value)}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="uppercase text-muted-foreground">Yandex Taxi Deep Link</span>
            <input
              value={settings.site_content.contacts.yandexTaxiUrl}
              onChange={(e) => setContact("yandexTaxiUrl", e.target.value)}
              className="mt-1 w-full border border-border bg-background px-3 py-2"
            />
          </label>
        </div>
      </section>

      {/* Delivery Settings */}
      <section className="border border-border bg-card p-5">
        <h2 className="font-editorial text-2xl text-foreground">Delivery Prices & Methods</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {(
            [
              ["samarkand_courier", "Samarkand Courier (UZS)"],
              ["samarkand_pickup", "Boutique Pickup (UZS)"],
              ["regional_delivery", "Regional Delivery (UZS)"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block">
              <span className="uppercase text-muted-foreground">{label}</span>
              <input
                type="number"
                min={0}
                value={settings.delivery_fees[key] ?? ""}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    delivery_fees: {
                      ...settings.delivery_fees,
                      [key]: e.target.value === "" ? null : Number(e.target.value),
                    },
                  })
                }
                placeholder="Confirmed by manager"
                className="mt-1 w-full border border-border bg-background px-3 py-2"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Payment Information (Reauth Protected) */}
      {canPayments && (
        <section className="border border-gold/50 bg-card p-5 space-y-4">
          <div>
            <h2 className="font-editorial text-2xl text-foreground">Payment Information & Click Transfer Code</h2>
            <p className="text-muted-foreground">
              Changing payment details requires entering your password below to reauthenticate.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            {(["naqd", "click", "payme"] as const).map((m) => (
              <label key={m} className="inline-flex items-center gap-2 uppercase">
                <input
                  type="checkbox"
                  checked={settings.payment_options[m]}
                  onChange={(e) =>
                    onChange({
                      ...settings,
                      payment_options: { ...settings.payment_options, [m]: e.target.checked },
                    })
                  }
                />
                {m}
              </label>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="uppercase text-muted-foreground">Click Transfer Code</span>
              <input
                value={pay.click_transfer_code}
                onChange={(e) => setPay({ click_transfer_code: e.target.value })}
                className="mt-1 w-full border border-border bg-background px-3 py-2 font-mono"
              />
            </label>
            <label className="block">
              <span className="uppercase text-muted-foreground">Click App / Web Link</span>
              <input
                value={pay.click_link}
                onChange={(e) => setPay({ click_link: e.target.value })}
                className="mt-1 w-full border border-border bg-background px-3 py-2"
              />
            </label>
            <label className="block">
              <span className="uppercase text-muted-foreground">Payme Receive-Money Link</span>
              <input
                value={pay.payme_link}
                onChange={(e) => setPay({ payme_link: e.target.value })}
                placeholder="https://checkout.paycom.uz/..."
                className="mt-1 w-full border border-border bg-background px-3 py-2"
              />
            </label>
            <label className="block">
              <span className="uppercase text-muted-foreground">Card Display Label</span>
              <input
                value={pay.card_label}
                onChange={(e) => setPay({ card_label: e.target.value })}
                placeholder="Aloqa Bank **1546"
                className="mt-1 w-full border border-border bg-background px-3 py-2"
              />
            </label>
            <label className="block">
              <span className="uppercase text-muted-foreground">Card Holder Name</span>
              <input
                value={pay.card_holder}
                onChange={(e) => setPay({ card_holder: e.target.value })}
                className="mt-1 w-full border border-border bg-background px-3 py-2"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="uppercase text-muted-foreground">Reauthentication Password (only if editing payment info)</span>
              <input
                type="password"
                value={reauthPassword}
                onChange={(e) => setReauthPassword(e.target.value)}
                placeholder="Required when modifying payment details"
                className="mt-1 w-full border border-border bg-background px-3 py-2"
              />
            </label>
          </div>
        </section>
      )}

      <button
        type="submit"
        disabled={saving}
        className="bg-obsidian px-8 py-3 font-semibold uppercase tracking-[0.18em] text-ivory disabled:opacity-50"
      >
        {saving ? "Saving..." : "Validate & Save Store Settings"}
      </button>
    </form>
  );
}