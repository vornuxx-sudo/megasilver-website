import { useEffect, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Car,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Youtube,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getStorefrontData } from "@/lib/store.functions";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";
import { ProductCard } from "@/components/ProductCard";
import { SplitText } from "@/components/motion/SplitText";
import { ShinyText } from "@/components/motion/ShinyText";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { buildTelegramOrderLink } from "@/lib/format";
import { getLocalizedCategoryName, getLocalizedProductName } from "@/lib/cms-defaults";
import heroImage from "@/assets/hero-jewelry.jpg";
import editorialSilver from "@/assets/editorial-silver.jpg";

export const storefrontQueryOptions = queryOptions({
  queryKey: ["storefront"],
  queryFn: () => getStorefrontData(),
  staleTime: 30_000,
});

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQueryOptions),
  head: () => ({
    meta: [
      { title: "Mega Silver | SEREBRO 925 — Luxury 925 Silver Jewelry Boutique" },
      {
        name: "description",
        content:
          "Discover 925 sterling silver and gold-tone jewelry from Mega Silver | SEREBRO 925 in Samarkand, Uzbekistan. Shop rings, bracelets, earrings, sets, and chains.",
      },
      { property: "og:title", content: "Mega Silver | SEREBRO 925 — Luxury Silver Boutique" },
      {
        property: "og:description",
        content:
          "Timeless 925 sterling silver and gold-tone jewelry crafted to last. Delivery across Uzbekistan.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data } = useSuspenseQuery(storefrontQueryOptions);
  const { lang } = useStore();
  const copy = t(lang);
  const sectionsRef = useRef<HTMLDivElement>(null);
  const cms = data.settings.site_content;

  useEffect(() => {
    const root = document.documentElement;
    if (cms.theme.obsidian) root.style.setProperty("--obsidian", cms.theme.obsidian);
    if (cms.theme.charcoal) root.style.setProperty("--charcoal", cms.theme.charcoal);
    if (cms.theme.ivory) {
      root.style.setProperty("--ivory", cms.theme.ivory);
      root.style.setProperty("--background", cms.theme.ivory);
    }
    if (cms.theme.gold) {
      root.style.setProperty("--gold", cms.theme.gold);
      root.style.setProperty("--accent", cms.theme.gold);
    }
  }, [cms.theme]);

  const newArrivals = data.products.filter((p) => p.is_new_arrival && p.is_available).slice(0, 4);
  const bestSellers = data.products.filter((p) => p.is_bestseller && p.is_available).slice(0, 4);
  const instagramGallery = data.products.slice(0, 6);

  useEffect(() => {
    const root = sectionsRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cleanup: (() => void) | null = null;
    void (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: "power2.out",
              scrollTrigger: { trigger: el, start: "top 86%", once: true },
            }
          );
        });
      }, root);
      cleanup = () => ctx.revert();
    })();

    return () => cleanup?.();
  }, []);

  const exchangePolicy =
    lang === "ru"
      ? data.settings.exchange_policy_ru
      : lang === "en"
        ? "Sell or trade in your existing 925 sterling silver at current world market prices toward any new piece in our collection."
        : data.settings.exchange_policy_uz;
  const activeHeroImg = cms.images.heroUrl || heroImage;
  const activeEditorialImg = cms.images.editorialUrl || editorialSilver;

  return (
    <div ref={sectionsRef}>
      {/* 1. Cinematic Obsidian Hero */}
      <section className="section-obsidian relative flex min-h-[84vh] items-end overflow-hidden sm:items-center">
        <img
          src={activeHeroImg}
          alt="Mega Silver 925 sterling silver jewelry collection"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/30 sm:bg-gradient-to-r sm:from-obsidian/92 sm:via-obsidian/60 sm:to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 py-16 sm:px-6 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.28em] uppercase">
              <ShinyText>{cms.captions.heroEyebrow[lang]}</ShinyText>
            </p>
            <h1 className="mt-5 font-editorial text-5xl font-normal leading-[1.04] tracking-tight text-ivory sm:text-6xl lg:text-7xl">
              <SplitText text={cms.captions.heroHeadline[lang]} />
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-silver/90 sm:text-lg">
              {cms.captions.heroSubheadline[lang]}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/catalog"
                className="inline-flex items-center gap-3 bg-gold px-7 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase text-obsidian transition-opacity hover:opacity-90"
              >
                {cms.captions.heroCta[lang]}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/catalog"
                search={{ sort: "newest" }}
                className="inline-flex items-center gap-2 border border-ivory/35 px-7 py-3.5 text-xs font-medium tracking-[0.2em] uppercase text-ivory transition-colors hover:border-gold hover:text-gold"
              >
                {copy.hero.secondaryCta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Collections (Warm Ivory) */}
      <section data-reveal className="section-ivory py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-editorial text-3xl font-normal tracking-wide text-obsidian sm:text-5xl">
              {copy.sections.featuredCollections}
            </h2>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-obsidian transition-colors hover:text-gold"
            >
              {copy.sections.viewAll}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {data.categories.map((cat) => (
              <Link
                key={cat.id}
                to="/catalog"
                search={{ category: cat.slug }}
                className="group flex flex-col justify-between border border-border bg-card p-5 transition-all duration-300 hover:border-gold hover:bg-obsidian hover:text-ivory"
              >
                <span className="text-[10px] tracking-[0.22em] uppercase text-gold">925</span>
                <span className="mt-8 font-editorial text-xl leading-tight">
                  {getLocalizedCategoryName(cat, lang)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. New Arrivals (Warm Ivory) */}
      <section data-reveal className="section-ivory border-t border-border py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-editorial text-3xl font-normal tracking-wide text-obsidian sm:text-5xl">
              {copy.sections.newArrivals}
            </h2>
            <Link
              to="/catalog"
              search={{ sort: "newest" }}
              className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-obsidian hover:text-gold"
            >
              {copy.sections.viewAll}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Editorial Obsidian Band */}
      <section data-reveal className="section-obsidian py-20 sm:py-28">
        <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div className="overflow-hidden border border-ivory/10">
            <img
              src={activeEditorialImg}
              alt="925 sterling silver jewelry on travertine stone"
              loading="lazy"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div>
            <p className="text-xs tracking-[0.26em] uppercase text-gold">
              {copy.sections.editorialEyebrow}
            </p>
            <h2 className="mt-4 font-editorial text-4xl font-normal leading-tight text-ivory sm:text-5xl">
              {cms.captions.editorialTitle[lang]}
            </h2>
            <p className="mt-6 text-base leading-relaxed text-silver/85">
              {cms.captions.editorialBody[lang]}
            </p>
            <Link
              to="/catalog"
              className="mt-8 inline-flex items-center gap-3 border border-gold/60 px-6 py-3 text-xs font-medium tracking-[0.2em] uppercase text-gold transition-colors hover:bg-gold hover:text-obsidian"
            >
              {copy.hero.cta}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Best Sellers (Warm Ivory) */}
      <section data-reveal className="section-ivory py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-editorial text-3xl font-normal tracking-wide text-obsidian sm:text-5xl">
              {copy.sections.bestSellers}
            </h2>
            <Link
              to="/catalog"
              search={{ sort: "popular" }}
              className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-obsidian hover:text-gold"
            >
              {copy.sections.viewAll}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Why Choose Mega Silver — SpotlightCard Band (Obsidian) */}
      <section data-reveal className="section-obsidian py-20 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <h2 className="font-editorial text-3xl font-normal text-ivory sm:text-5xl">
            {copy.sections.whyTitle}
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {copy.sections.whyItems.map((item, idx) => (
              <SpotlightCard key={item.title}>
                <p className="font-editorial text-2xl text-gold">0{idx + 1}</p>
                <h3 className="mt-4 font-editorial text-2xl font-normal text-ivory">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-silver/80">{item.desc}</p>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* 7. 925 Authenticity, Care & Old Silver Exchange (Warm Ivory) */}
      <section data-reveal className="section-ivory py-20 sm:py-24">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-3">
          <div className="border-t border-obsidian/20 pt-6">
            <ShieldCheck className="h-5 w-5 text-gold stroke-[1.5]" />
            <h2 className="mt-4 font-editorial text-3xl font-normal text-obsidian">
              {copy.sections.authenticityTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {copy.sections.authenticityBody}
            </p>
          </div>

          <div className="border-t border-obsidian/20 pt-6">
            <Sparkles className="h-5 w-5 text-gold stroke-[1.5]" />
            <h2 className="mt-4 font-editorial text-3xl font-normal text-obsidian">
              {copy.sections.careTitle}
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
              {copy.sections.careSteps.map((step) => (
                <li key={step} className="flex gap-2">
                  <span className="text-gold">—</span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-obsidian/20 pt-6">
            <RefreshCw className="h-5 w-5 text-gold stroke-[1.5]" />
            <h2 className="mt-4 font-editorial text-3xl font-normal text-obsidian">
              {copy.sections.exchangeTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{exchangePolicy}</p>
            <a
              href={buildTelegramOrderLink(
                data.settings.telegram_contact,
                lang === "ru"
                  ? "Здравствуйте! Хочу узнать условия обмена старого серебра 925."
                  : "Assalomu alaykum! Eski 925 kumushni almashtirish shartlari haqida ma'lumot olmoqchi edim."
              )}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-obsidian underline underline-offset-4 hover:text-gold"
            >
              {copy.sections.exchangeCta}
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* 8. Instagram Gallery */}
      <section data-reveal className="section-ivory border-t border-border py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-editorial text-3xl font-normal text-obsidian sm:text-4xl">
                {copy.sections.instagramTitle}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {copy.sections.instagramSubtitle}
              </p>
            </div>
            <a
              href={cms.contacts.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-obsidian px-5 py-2.5 text-xs font-medium tracking-[0.16em] uppercase text-obsidian transition-colors hover:bg-obsidian hover:text-ivory"
            >
              <Instagram className="h-4 w-4" />
              {data.settings.instagram_handle}
            </a>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">
            {instagramGallery.map((p) => {
              const img = p.images[0]?.url ?? "/images/catalog/prod-ring-silver.jpg";
              return (
                <a
                  key={p.id}
                  href={cms.contacts.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group relative aspect-square overflow-hidden bg-secondary"
                >
                  <img
                    src={img}
                    alt={getLocalizedProductName(p, lang)}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Frequently Asked Questions (Obsidian) */}
      <section data-reveal className="section-obsidian py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-xs tracking-[0.24em] uppercase text-gold">FAQ · SEREBRO 925</p>
          <h2 className="mt-3 font-editorial text-3xl font-normal text-ivory sm:text-5xl">
            {copy.sections.faqTitle}
          </h2>
          <p className="mt-2 text-sm text-silver/80">{copy.sections.faqSubtitle}</p>

          <Accordion type="single" collapsible className="mt-8 divide-y divide-ivory/15 border-y border-ivory/15">
            {cms.faqs.map((item) => (
              <AccordionItem key={item.id} value={item.id} className="border-none">
                <AccordionTrigger className="py-5 text-left font-editorial text-xl font-normal text-ivory hover:text-gold hover:no-underline sm:text-2xl">
                  {item.q[lang]}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-sm leading-relaxed text-silver/85">
                  {item.a[lang]}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* 10. Visit Our Samarkand Boutique, Yandex Taxi & Direct Owner Contact (Warm Ivory) */}
      <section data-reveal className="section-ivory py-20 sm:py-24">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-2">
          {/* Location & Yandex Taxi */}
          <div className="border border-border bg-card p-8">
            <p className="text-xs tracking-[0.22em] uppercase text-gold">SAMARKAND</p>
            <h2 className="mt-3 font-editorial text-3xl font-normal text-obsidian sm:text-4xl">
              {copy.sections.visitTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {copy.sections.visitSubtitle}
            </p>
            <p className="mt-5 flex items-center gap-2 text-sm font-medium text-obsidian">
              <MapPin className="h-4 w-4 text-gold shrink-0" />
              {cms.contacts.addressLabel[lang]}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={cms.contacts.yandexTaxiUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 bg-obsidian px-6 py-3.5 text-xs font-semibold tracking-[0.16em] uppercase text-ivory transition-colors hover:bg-charcoal"
              >
                <Car className="h-4 w-4 text-gold" />
                {copy.sections.orderYandexTaxi}
              </a>
              <a
                href={cms.contacts.yandexMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 border border-obsidian px-6 py-3.5 text-xs font-medium tracking-[0.16em] uppercase text-obsidian transition-colors hover:bg-obsidian hover:text-ivory"
              >
                <MapPin className="h-4 w-4" />
                {copy.sections.openYandexMaps}
              </a>
            </div>
          </div>

          {/* Owner Contact & Official Channels */}
          <div className="border border-border bg-card p-8">
            <p className="text-xs tracking-[0.22em] uppercase text-gold">
              {cms.contacts.ownerName}
            </p>
            <h2 className="mt-3 font-editorial text-3xl font-normal text-obsidian sm:text-4xl">
              {copy.sections.contactOwnerTitle}
            </h2>

            <div className="mt-5 flex flex-wrap gap-4 text-sm font-medium text-obsidian">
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
                className="inline-flex items-center justify-center gap-2 bg-obsidian px-4 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-ivory hover:bg-charcoal"
              >
                <Send className="h-4 w-4 text-gold" />
                {copy.sections.chatTelegramOwner}
              </a>
              <a
                href={cms.contacts.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-obsidian px-4 py-3 text-xs font-medium tracking-[0.14em] uppercase text-obsidian hover:bg-obsidian hover:text-ivory"
              >
                <MessageCircle className="h-4 w-4" />
                {copy.sections.chatWhatsapp}
              </a>
              <a
                href={cms.contacts.telegramChannelUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-border bg-ivory px-4 py-2.5 text-xs font-medium text-obsidian hover:border-gold"
              >
                <Send className="h-3.5 w-3.5 text-gold" />
                {copy.sections.openTelegramChannel}
              </a>
              <a
                href={cms.contacts.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-border bg-ivory px-4 py-2.5 text-xs font-medium text-obsidian hover:border-gold"
              >
                <Youtube className="h-3.5 w-3.5 text-gold" />
                {copy.sections.openYoutube}
              </a>
              <a
                href={cms.contacts.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-border bg-ivory px-4 py-2.5 text-xs font-medium text-obsidian hover:border-gold"
              >
                <Instagram className="h-3.5 w-3.5 text-gold" />
                Instagram
              </a>
              <a
                href={cms.contacts.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-border bg-ivory px-4 py-2.5 text-xs font-medium text-obsidian hover:border-gold"
              >
                <ExternalLink className="h-3.5 w-3.5 text-gold" />
                {copy.sections.openFacebook}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
