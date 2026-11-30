import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, type Variants } from "framer-motion";
import { Check, Gem, Heart, PackageCheck } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useStore } from "@/storefront/StoreContext";
import type { SiteContent } from "@/lib/types";

const SEEN = "mega-welcome-seen";

const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.25 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

export function WelcomeDialog({ cms }: { cms: SiteContent }) {
  const { lang } = useStore();
  const [open, setOpen] = useState(false);
  const newsletter = cms.sections.find((section) => section.id === "newsletter");

  useEffect(() => {
    // localStorage so a returning visitor is not nagged again after closing the browser or Mini App.
    let seen = false;
    try {
      seen = !!localStorage.getItem(SEEN);
    } catch {
      /* storage blocked: show once per load */
    }
    if (window.parent !== window || seen || newsletter?.visible === false) return;
    const timeout = window.setTimeout(() => setOpen(true), 7000);
    return () => window.clearTimeout(timeout);
  }, [newsletter?.visible]);

  const close = (value: boolean) => {
    setOpen(value);
    if (!value) {
      try {
        localStorage.setItem(SEEN, "1");
      } catch {
        /* ignore */
      }
    }
  };

  const pick = (uz: string, ru: string, en: string) => (lang === "ru" ? ru : lang === "en" ? en : uz);
  const L = {
    eyebrow: "SEREBRO 925 · SAMARKAND",
    title:
      newsletter?.settings?.title?.[lang] ||
      pick("Mega Silverga xush kelibsiz", "Добро пожаловать в Mega Silver", "Welcome to Mega Silver"),
    body:
      newsletter?.settings?.body?.[lang] ||
      pick(
        "Kumush — bu shunchaki taqinchoq emas, bu sizning uslubingiz. Hisob yarating va o'zingizga yoqqanini saqlang.",
        "Серебро — это не просто украшение, это ваш стиль. Создайте аккаунт и сохраняйте любимое.",
        "Silver is not just jewelry, it is your style. Create an account and keep what you love.",
      ),
    perks: [
      { icon: Heart, text: pick("Sevimlilarni saqlang", "Сохраняйте избранное", "Save your favourites") },
      { icon: PackageCheck, text: pick("Buyurtmani real vaqtda kuzating", "Следите за заказом в реальном времени", "Track your order live") },
      { icon: Gem, text: pick("Har bir buyum 925 probali", "Каждое изделие 925 пробы", "Every piece 925 hallmarked") },
    ],
    cta: pick("Kirish / Ro'yxatdan o'tish", "Войти / Зарегистрироваться", "Sign in / Create account"),
    skip: pick("Xaridni davom ettirish", "Продолжить покупки", "Continue shopping"),
  };

  const imageUrl = newsletter?.settings?.imageUrl || "/images/catalog/prod-set-luxury.jpg";

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-24px)] max-w-3xl gap-0 overflow-y-auto rounded-[28px] border border-white/10 bg-[#1b2230] p-0 text-[#f5f5f5] shadow-[0_40px_120px_-30px_rgba(160,185,255,0.35)]">
        <div className="grid sm:grid-cols-[1fr_1.05fr]">
          {/* Photo: slow zoom + a light sweep, so the panel feels alive */}
          <div className="relative h-44 overflow-hidden sm:h-auto sm:min-h-[460px]">
            <motion.img
              src={imageUrl}
              alt="Mega Silver luxury set"
              initial={{ scale: 1.25 }}
              animate={{ scale: 1.02 }}
              transition={{ duration: 6, ease: "easeOut" }}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1b2230] via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:via-transparent sm:to-[#1b2230]" />
            <motion.span
              aria-hidden="true"
              initial={{ x: "-120%" }}
              animate={{ x: "220%" }}
              transition={{ duration: 1.8, delay: 0.5, ease: "easeInOut", repeat: Infinity, repeatDelay: 4 }}
              className="absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            />
            {[0, 1, 2, 3].map((i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                className="absolute h-1.5 w-1.5 rounded-full bg-white"
                style={{ left: `${18 + i * 20}%`, top: `${20 + (i % 2) * 40}%` }}
                animate={{ opacity: [0, 1, 0], scale: [0.4, 1.4, 0.4], y: [0, -14, 0] }}
                transition={{ duration: 2.8, delay: i * 0.7, repeat: Infinity, ease: "easeInOut" }}
              />
            ))}
          </div>

          <motion.div variants={list} initial="hidden" animate={open ? "show" : "hidden"} className="flex flex-col justify-center px-7 py-9 sm:px-9 sm:py-12">
            <motion.p variants={item} className="mb-4 text-[11px] uppercase tracking-[0.28em] text-[#d3d7de]">
              {L.eyebrow}
            </motion.p>
            <motion.div variants={item}>
              <DialogTitle className="font-editorial text-3xl font-normal leading-[1.1] text-[#f5f5f5] sm:text-4xl">{L.title}</DialogTitle>
            </motion.div>
            <motion.div variants={item}>
              <DialogDescription className="mt-3 text-sm leading-relaxed text-[#c3c3cc]">{L.body}</DialogDescription>
            </motion.div>

            <ul className="mt-5 grid gap-2.5">
              {L.perks.map((p) => (
                <motion.li key={p.text} variants={item} className="flex items-center gap-3 text-sm text-[#e6e8ee]">
                  <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-white/10">
                    <p.icon className="h-4 w-4" />
                  </span>
                  {p.text}
                  <Check className="ml-auto h-4 w-4 text-emerald-400" />
                </motion.li>
              ))}
            </ul>

            <motion.div variants={item}>
              <Link
                to="/account"
                onClick={() => close(false)}
                className="relative mt-7 inline-flex h-12 w-full items-center justify-center overflow-hidden rounded-full bg-[#e3e6ee] px-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#1b2230] transition-transform active:scale-[0.98]"
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ x: "-120%" }}
                  animate={{ x: "320%" }}
                  transition={{ duration: 1.4, delay: 1.2, ease: "easeInOut", repeat: Infinity, repeatDelay: 3 }}
                  className="absolute inset-y-0 w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                />
                <span className="relative">{L.cta}</span>
              </Link>
              <button type="button" onClick={() => close(false)} className="mt-3 block w-full text-center text-xs text-[#c3c3cc] underline-offset-4 hover:text-[#f5f5f5] hover:underline">
                {L.skip}
              </button>
            </motion.div>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
