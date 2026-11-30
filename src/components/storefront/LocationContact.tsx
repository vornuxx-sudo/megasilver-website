import {
  Car,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Youtube,
} from "lucide-react";

import { useSectionContext, type SectionRendererProps } from "./section-context";

export function LocationContact(props: SectionRendererProps) {
  const { section, cms, lang, copy, cfg, wrapProps, customStyle, selectRing, badge, padCls } =
    useSectionContext(props);
  return (
    <section
      {...wrapProps}
      data-reveal
      style={customStyle}
      className={`section-ivory ${padCls} ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      <div className="store-container grid gap-10 px-4 sm:px-6 lg:grid-cols-2">
        <div className="store-card border border-border bg-card p-8">
          <p className="text-xs tracking-[0.22em] uppercase text-gold">SAMARKAND</p>
          <h2 className="mt-3 font-editorial text-3xl font-normal text-foreground sm:text-4xl">
            {cfg.title?.[lang] || copy.sections.visitTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {copy.sections.visitSubtitle}
          </p>
          <p className="mt-5 flex items-center gap-2 text-sm font-medium text-foreground">
            <MapPin className="h-4 w-4 text-gold shrink-0" />
            {cms.contacts.addressLabel[lang]}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={cms.contacts.yandexTaxiUrl}
              target="_blank"
              rel="noreferrer"
              className="store-btn-primary inline-flex items-center gap-2.5 px-6 py-3.5 text-xs font-semibold tracking-[0.16em] uppercase"
            >
              <Car className="h-4 w-4 text-gold" />
              {copy.sections.orderYandexTaxi}
            </a>
            <a
              href={cms.contacts.yandexMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 border border-foreground px-6 py-3.5 text-xs font-medium tracking-[0.16em] uppercase text-foreground transition-colors hover:bg-obsidian hover:text-ivory"
            >
              <MapPin className="h-4 w-4" />
              {copy.sections.openYandexMaps}
            </a>
          </div>
        </div>
        <div className="store-card border border-border bg-card p-8">
          <p className="text-xs tracking-[0.22em] uppercase text-gold">{cms.contacts.ownerName}</p>
          <h2 className="mt-3 font-editorial text-3xl font-normal text-foreground sm:text-4xl">
            {copy.sections.contactOwnerTitle}
          </h2>
          <div className="mt-5 flex flex-wrap gap-4 text-sm font-medium text-foreground">
            <a
              href={`tel:${cms.contacts.phonePrimary.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-2 hover:text-gold"
            >
              <Phone className="h-4 w-4 text-gold" />
              {cms.contacts.phonePrimary}
            </a>
            <a
              href={`tel:${cms.contacts.phoneSecondary.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-2 hover:text-gold"
            >
              <Phone className="h-4 w-4 text-gold" />
              {cms.contacts.phoneSecondary}
            </a>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <a
              href={cms.contacts.telegramOwnerUrl}
              target="_blank"
              rel="noreferrer"
              className="store-btn-primary inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold tracking-[0.14em] uppercase"
            >
              <Send className="h-4 w-4 text-gold" />
              {copy.sections.chatTelegramOwner}
            </a>
            <a
              href={cms.contacts.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-foreground px-4 py-3 text-xs font-medium tracking-[0.14em] uppercase text-foreground hover:bg-obsidian hover:text-ivory"
            >
              <MessageCircle className="h-4 w-4" />
              {copy.sections.chatWhatsapp}
            </a>
            <a
              href={cms.contacts.telegramChannelUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-border bg-background px-4 py-2.5 text-xs font-medium text-foreground hover:border-gold"
            >
              <Send className="h-3.5 w-3.5 text-gold" />
              {copy.sections.openTelegramChannel}
            </a>
            <a
              href={cms.contacts.youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-border bg-background px-4 py-2.5 text-xs font-medium text-foreground hover:border-gold"
            >
              <Youtube className="h-3.5 w-3.5 text-gold" />
              {copy.sections.openYoutube}
            </a>
            <a
              href={cms.contacts.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-border bg-background px-4 py-2.5 text-xs font-medium text-foreground hover:border-gold"
            >
              <Instagram className="h-3.5 w-3.5 text-gold" />
              Instagram
            </a>
            <a
              href={cms.contacts.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-border bg-background px-4 py-2.5 text-xs font-medium text-foreground hover:border-gold"
            >
              <ExternalLink className="h-3.5 w-3.5 text-gold" />
              {copy.sections.openFacebook}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
