import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Contact, Instagram, Send, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

import { Button } from "@/components/ui/button";
import LanyardBadge from "@/components/ui/lanyard-badge";
import { siteConfig } from "@/config/siteConfig";
import { useStore } from "@/storefront/StoreContext";

const COPY = {
  uz: { open: "Vizitka", close: "Yopish", front: "Old tomoni", back: "Orqa tomoni", scan: "Barcha ma'lumot: katalog, Instagram, manzil. Skanerlang." },
  ru: { open: "Визитка", close: "Закрыть", front: "Лицевая сторона", back: "Обратная сторона", scan: "Вся информация: каталог, Instagram, адрес. Сканируйте." },
  en: { open: "Card", close: "Close", front: "Show front", back: "Show back", scan: "All the info: catalog, Instagram, address. Scan me." },
} as const;

const C = siteConfig.content.contacts;
const W = 560; // card is laid out at 560 x 320 and scaled to fit
const H = 320;
const INK = "#121317";
const DISPLAY = '"Oswald", "Bebas Neue", "Arial Narrow", Impact, sans-serif';
const face = { position: "absolute", inset: 0, width: W, height: H, background: "#f6f7f9", color: INK, borderRadius: 14, overflow: "hidden", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" } as const;

function Scaled({ width, children }: { width: number; children: React.ReactNode }) {
  return <div style={{ width: W, height: H, transform: `scale(${width / W})`, transformOrigin: "0 0", position: "relative" }}>{children}</div>;
}

function Front() {
  return (
    <div style={face}>
      <img src="/logo-ms.png" alt="Mega Silver Jewelry" style={{ position: "absolute", left: 22, top: 20, width: 210, filter: "invert(1)" }} draggable={false} />
      <div style={{ position: "absolute", left: 26, bottom: 22, fontFamily: DISPLAY, fontSize: 21, fontWeight: 700, lineHeight: 1.55 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Instagram size={20} /> MEGAASILVER
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Send size={20} /> Megaasilver
        </div>
      </div>
      <div style={{ position: "absolute", left: 290, right: 20, top: 22, fontFamily: DISPLAY, textTransform: "uppercase" }}>
        <div style={{ fontSize: 19, fontWeight: 600, letterSpacing: "0.03em" }}>ювелирный магазин</div>
        <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 0.95 }}>MEGA</div>
        <div style={{ fontSize: 25, fontWeight: 600 }}>скупка золото</div>
        <div style={{ fontSize: 34, fontWeight: 700, marginTop: 8 }}>BEKZOD</div>
        <div style={{ fontSize: 23, fontWeight: 700, lineHeight: 1.25, textTransform: "none" }}>
          {C.phonePrimary}
          <br />
          {C.phoneSecondary}
        </div>
        <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 14, fontWeight: 700, textTransform: "none", marginTop: 6 }}>Адрес: Mirzo Ulug‘bek 11</div>
      </div>
    </div>
  );
}

function Qr({ value, label, icon }: { value: string; label: string; icon: React.ReactNode }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ background: "#fff", padding: 8, borderRadius: 12, boxShadow: "0 0 0 1px rgba(0,0,0,0.08)" }}>
        <QRCodeSVG value={value} size={176} level="M" fgColor={INK} bgColor="#ffffff" />
      </div>
      <div style={{ marginTop: 8, display: "inline-flex", alignItems: "center", gap: 6, fontFamily: DISPLAY, fontSize: 20, fontWeight: 700 }}>
        {icon} {label}
      </div>
    </div>
  );
}

function Back({ caption }: { caption: string }) {
  return (
    <div style={face}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 18, display: "flex", justifyContent: "center", gap: 44 }}>
        <Qr value={C.instagramUrl} label="INSTAGRAM" icon={<Instagram size={18} />} />
        <Qr value={C.taplinkUrl} label="TAPLINK" icon={<Send size={18} />} />
      </div>
      <p style={{ position: "absolute", left: 20, right: 20, bottom: 12, textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>{caption}</p>
    </div>
  );
}

/** The business card hanging on its lanyard; fills its parent's height. */
export function BusinessCardLanyard({ cardW }: { cardW: number }) {
  const { lang } = useStore();
  const tx = COPY[lang];
  return (
    <LanyardBadge
      height="100%"
      cardWidth={cardW}
      aspect={H / W}
      strapWidth={Math.round(cardW * 0.07)}
      front={<Scaled width={cardW}><Front /></Scaled>}
      back={<Scaled width={cardW}><Back caption={tx.scan} /></Scaled>}
      strapText="mega silver"
      strapLabel="925 JEWELRY"
      strapColor="#1c2433"
      inkColor="#c9ced8"
      flipLabels={{ front: tx.front, back: tx.back }}
    />
  );
}

/** Header icon (with a small label): opens our business card, front and back. */
export function BusinessCardButton() {
  const { lang } = useStore();
  const tx = COPY[lang];
  const [open, setOpen] = useState(false);
  const [vw, setVw] = useState(390);

  useEffect(() => {
    if (!open) return;
    const sync = () => setVw(window.innerWidth);
    sync();
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("resize", sync);
    window.addEventListener("keydown", key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("keydown", key);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const cardW = Math.max(260, Math.min(520, vw - 32));

  return (
    <>
      <Button variant="ghost" aria-label={tx.open} title={tx.open} onClick={() => setOpen(true)} className="h-auto w-auto flex-col gap-0.5 px-2 py-1">
        <Contact />
        <span className="text-[9px] font-medium uppercase leading-none tracking-wide">{tx.open}</span>
      </Button>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={tx.open}
                className="fixed inset-0 z-[90]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <button type="button" aria-label={tx.close} onClick={() => setOpen(false)} className="absolute inset-0 cursor-default bg-[radial-gradient(ellipse_at_50%_30%,rgba(48,60,86,0.96),rgba(10,13,22,0.98))] backdrop-blur-md" />
                <motion.div
                  className="absolute inset-0"
                  initial={{ y: -80, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -60, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 140, damping: 18 }}
                >
                  <BusinessCardLanyard cardW={cardW} />
                </motion.div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={tx.close}
                  className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur hover:bg-white/20"
                >
                  <X className="h-5 w-5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
