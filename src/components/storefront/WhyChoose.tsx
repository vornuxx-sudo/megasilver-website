import { SpotlightCard } from "@/components/motion/SpotlightCard";

import { useSectionContext, type SectionRendererProps } from "./section-context";

const COPY = {
  uz: {
    title: "Nima uchun Mega Silver",
    items: [
      { t: "Haqiqiy 925 kumush", d: "Har bir taqinchoq probali va tekshirilgan." },
      { t: "Kumush almashtirish", d: "Eski 925 kumushingizni yangisiga almashtiring." },
      { t: "Sovg'a qadoqlash", d: "Har bir buyurtma chiroyli qutida yetkaziladi." },
    ],
  },
  ru: {
    title: "Почему Mega Silver",
    items: [
      { t: "Подлинное серебро 925", d: "Каждое украшение с пробой и проверкой." },
      { t: "Обмен серебра", d: "Обменяйте старое серебро 925 на новое." },
      { t: "Подарочная упаковка", d: "Каждый заказ в красивой коробке." },
    ],
  },
  en: {
    title: "Why Mega Silver",
    items: [
      { t: "Authentic 925 silver", d: "Every piece is hallmarked and checked." },
      { t: "Silver exchange", d: "Trade your old 925 silver for something new." },
      { t: "Gift packaging", d: "Every order arrives in a beautiful box." },
    ],
  },
} as const;

export function WhyChoose(props: SectionRendererProps) {
  const { lang, cfg, wrapProps, customStyle, selectRing, badge, padCls, alignCls } = useSectionContext(props);
  const base = COPY[lang];
  const custom = (cfg.cards ?? []).filter((x) => x.title?.[lang] || x.body?.[lang]);
  const c = custom.length
    ? { ...base, items: custom.map((x) => ({ t: x.title?.[lang] ?? "", d: x.body?.[lang] ?? "" })) }
    : base;
  return (
    <section
      {...wrapProps}
      data-reveal
      style={customStyle}
      className={`section-obsidian ${padCls} ${cfg.customClass ?? ""} ${selectRing}`}
    >
      {badge}
      <div className="store-container px-4 sm:px-6">
        <h2 className={`font-editorial text-3xl font-normal text-ivory sm:text-5xl ${alignCls}`}>{cfg.title?.[lang] || c.title}</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {c.items.map((item, idx) => (
            <SpotlightCard key={item.t}>
              <p className="font-editorial text-2xl text-gold">0{idx + 1}</p>
              <h3 className="mt-4 font-editorial text-2xl font-normal text-ivory">{item.t}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-silver/80">{item.d}</p>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
