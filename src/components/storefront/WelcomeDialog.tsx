import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useStore } from "@/storefront/StoreContext";
import type { SiteContent } from "@/lib/types";
import campaign from "@/assets/silver-campaign.png.asset.json";

export function WelcomeDialog({ cms }: { cms: SiteContent }) {
  const { lang } = useStore();
  const [open, setOpen] = useState(false);
  const newsletter = cms.sections.find((section) => section.id === "newsletter");
  useEffect(() => {
    if (window.parent !== window || sessionStorage.getItem("mega-welcome-seen") || newsletter?.visible === false) return;
    const timeout = window.setTimeout(() => setOpen(true), 7000);
    return () => window.clearTimeout(timeout);
  }, [newsletter?.visible]);
  const close = (value: boolean) => {
    setOpen(value);
    if (!value) sessionStorage.setItem("mega-welcome-seen", "1");
  };
  return <Dialog open={open} onOpenChange={close}>
    <DialogContent className="retail-welcome max-w-3xl gap-0 overflow-hidden rounded-none border-0 p-0">
      <img src={newsletter?.settings?.imageUrl || campaign.url} alt="Mega Silver 925" className="hidden h-full min-h-96 w-full object-cover object-right sm:block" />
      <div className="flex flex-col justify-center px-8 py-14 sm:px-10">
        <p className="mb-5 text-xs uppercase">SEREBRO 925 · SAMARKAND</p>
        <DialogTitle className="font-sans text-2xl font-semibold uppercase">{newsletter?.settings?.title?.[lang] || (lang === "ru" ? "Добро пожаловать в Mega Silver" : lang === "uz" ? "Mega Silverga xush kelibsiz" : "Welcome to Mega Silver")}</DialogTitle>
        <DialogDescription className="mt-4 text-sm leading-relaxed">{newsletter?.settings?.body?.[lang] || (lang === "ru" ? "Создайте аккаунт, чтобы сохранять любимые украшения и следить за заказами." : lang === "uz" ? "Sevimli taqinchoqlaringizni saqlash va buyurtmalaringizni kuzatish uchun hisob yarating." : "Create an account to save your favourite pieces and follow your orders.")}</DialogDescription>
        <Button asChild className="mt-7 h-11 rounded-none"><Link to="/account" onClick={() => close(false)}>{lang === "ru" ? "Войти / Зарегистрироваться" : lang === "uz" ? "Kirish / Ro'yxatdan o'tish" : "Sign in / Create account"}</Link></Button>
        <Button variant="link" className="mt-2 text-xs" onClick={() => close(false)}>{lang === "ru" ? "Продолжить покупки" : lang === "uz" ? "Xaridni davom ettirish" : "Continue shopping"}</Button>
      </div>
    </DialogContent>
  </Dialog>;
}
