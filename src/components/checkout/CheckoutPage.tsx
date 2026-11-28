import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Clock, Copy, ExternalLink, Lock, Send, ShieldCheck, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { storefrontQueryOptions } from "@/routes/index";
import { useStore } from "@/storefront/StoreContext";
import { t } from "@/locales/translations";
import {
  UZBEKISTAN_DESTINATIONS,
  buildTelegramOrderLink,
  formatUZS,
  isValidUzbekPhone,
} from "@/lib/format";
import { placeOrder } from "@/lib/store.functions";
import type { DeliveryMethod, PaymentMethod } from "@/lib/types";
import { getLocalizedProductName } from "@/lib/cms-defaults";
import { LayoutGroup } from "framer-motion";
import { LiquidFocusField } from "@/components/checkout/LiquidFocusField";
import { LIQUID_COPY, siteConfig } from "@/config/siteConfig";
import { Button } from "@/components/ui/button";
import {
  LiquidCheckoutShell,
  LiquidPaymentCard,
  LiquidSubmitButton,
} from "@/components/checkout/LiquidCheckout";

interface ConfirmedOrderState {
  orderNumber: string;
  subtotalUzs: number;
  discountUzs: number;
  deliveryFeeUzs: number;
  totalUzs: number;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  telegramNotified: boolean;
  regionLabel: string;
  customerName: string;
  customerPhone: string;
}

export function CheckoutPage() {
  const { lang } = useStore();
  return (
    <LiquidCheckoutShell lang={lang}>
      <CheckoutContent />
    </LiquidCheckoutShell>
  );
}

function CheckoutContent() {
  const { data } = useSuspenseQuery(storefrontQueryOptions);
  const { lang, cart, subtotalUzs, appliedPromo, clearCart, telegram } = useStore();
  const copy = t(lang);
  const submitOrder = useServerFn(placeOrder);

  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [tgUsername, setTgUsername] = useState("");
  const [regionId, setRegionId] = useState("samarkand_city");
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("samarkand_courier");
  const [address, setAddress] = useState("");
  const [instructions, setInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("click");
  const [authChecked, setAuthChecked] = useState(false);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<ConfirmedOrderState | null>(null);
  const [receiptUploading, setReceiptUploading] = useState(false);
  const [receiptUploaded, setReceiptUploaded] = useState(false);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data: u }) => {
      if (!active) return;
      setSignedInEmail(u.user?.email ?? null);
      setAuthChecked(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (telegram.user) {
      if (!fullName) {
        setFullName([telegram.user.firstName, telegram.user.lastName].filter(Boolean).join(" "));
      }
      if (!tgUsername && telegram.user.username) {
        setTgUsername(`@${telegram.user.username}`);
      }
    }
  }, [telegram.user]);

  const isSamarkandCity = regionId === "samarkand_city";
  useEffect(() => {
    if (!isSamarkandCity && deliveryMethod !== "regional_delivery") {
      setDeliveryMethod("regional_delivery");
    } else if (isSamarkandCity && deliveryMethod === "regional_delivery") {
      setDeliveryMethod("samarkand_courier");
    }
  }, [isSamarkandCity, deliveryMethod]);

  const settings = data.settings;
  const paymentDetails = settings.payment_details;
  const clickCode = paymentDetails?.click_transfer_code || "50510053331244194954";
  const clickLink = paymentDetails?.click_link || "https://my.click.uz/";

  const openClickWithCode = async () => {
    try {
      await navigator.clipboard.writeText(clickCode);
      toast.success(
        lang === "ru"
          ? `Код перевода Click скопирован: ${clickCode}`
          : lang === "en"
            ? `Click transfer code copied: ${clickCode}`
            : `Click o'tkazma kodi nusxalandi: ${clickCode}`,
      );
    } catch {
      // Clipboard may be blocked in some browsers
    }
    window.open(clickLink, "_blank", "noopener,noreferrer");
  };

  const handleReceiptUpload = async (file: File | undefined) => {
    if (!file || !confirmed) return;
    setReceiptUploading(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (!accessToken) {
        throw new Error(
          lang === "ru"
            ? "Пожалуйста, войдите в аккаунт для загрузки чека"
            : lang === "en"
              ? "Please sign in to upload your payment receipt"
              : "Chek yuklash uchun hisobingizga kiring",
        );
      }
      const fd = new FormData();
      fd.append("orderNumber", confirmed.orderNumber);
      fd.append("customerPhone", confirmed.customerPhone);
      fd.append("file", file);
      const res = await fetch("/api/public/receipt", {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body: fd,
      });
      const body = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) throw new Error(body.error || "Upload failed");
      setReceiptUploaded(true);
      toast.success(
        lang === "ru"
          ? "Чек об оплате отправлен на проверку!"
          : lang === "en"
            ? "Payment receipt uploaded for verification!"
            : "To'lov cheki tekshiruvga yuborildi!",
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setReceiptUploading(false);
    }
  };
  const deliveryDescriptions =
    lang === "ru" ? settings.delivery_descriptions_ru : settings.delivery_descriptions_uz;
  const configuredFee = settings.delivery_fees[deliveryMethod];
  const deliveryFeeUzs = typeof configuredFee === "number" && configuredFee > 0 ? configuredFee : 0;
  const discountUzs = appliedPromo ? Math.min(subtotalUzs, appliedPromo.discount_uzs) : 0;
  const finalTotalUzs = Math.max(0, subtotalUzs - discountUzs + deliveryFeeUzs);

  const renderFeeLabel = (fee: number | null) => {
    if (fee === 0) return copy.checkout.free;
    if (typeof fee === "number" && fee > 0) return formatUZS(fee, lang);
    return copy.checkout.feeConfirmedLater;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || cart.length === 0) return;

    if (!signedInEmail) {
      toast.error(
        lang === "ru"
          ? "Войдите в аккаунт перед оформлением заказа"
          : lang === "en"
            ? "Please sign in to your account before submitting an order"
            : "Buyurtma berish uchun avval hisobingizga kiring",
      );
      return;
    }
    if (fullName.trim().length < 4 || !/[a-zA-Zа-яА-ЯёЁ\u0400-\u04FF]{2,}/.test(fullName)) {
      toast.error(
        lang === "ru"
          ? "Укажите настоящее имя и фамилию (минимум 4 символа)"
          : lang === "en"
            ? "Please enter your real full name (at least 4 characters)"
            : "Iltimos, haqiqiy ism va familiyangizni kiriting (kamida 4 belgi)",
      );
      return;
    }
    if (deliveryMethod !== "samarkand_pickup" && address.trim().length < 8) {
      toast.error(
        lang === "ru"
          ? "Укажите полный адрес доставки (улица, дом, ориентир)"
          : lang === "en"
            ? "Please enter a complete delivery address (at least 8 characters)"
            : "Iltimos, to'liq yetkazib berish manzilini kiriting (ko'cha, uy, mo'ljal)",
      );
      return;
    }
    if (!fullName.trim() || !address.trim()) {
      toast.error(copy.checkout.requiredFields);
      return;
    }
    if (!isValidUzbekPhone(phone)) {
      toast.error(copy.checkout.invalidPhone);
      return;
    }

    const dest = UZBEKISTAN_DESTINATIONS.find((d) => d.id === regionId);
    const regionLabel = dest ? dest[lang] : regionId;

    setSubmitting(true);
    try {
      const res = await submitOrder({
        data: {
          idempotencyKey: idempotencyKeyRef.current,
          customerName: fullName.trim(),
          customerPhone: phone.trim(),
          ...(tgUsername.trim() ? { telegramUsername: tgUsername.trim() } : {}),
          ...(telegram.initData ? { telegramInitData: telegram.initData } : {}),
          deliveryRegion: regionLabel,
          deliveryMethod,
          deliveryAddress: address.trim(),
          ...(instructions.trim() ? { instructions: instructions.trim() } : {}),
          paymentMethod,
          ...(appliedPromo?.code ? { promoCode: appliedPromo.code } : {}),
          source: telegram.isTelegram ? "telegram_mini_app" : "web",
          items: cart.map((i) => ({
            productId: i.productId,
            size: i.size,
            quantity: i.quantity,
          })),
        },
      });

      telegram.hapticNotification("success");
      clearCart();
      setConfirmed({
        orderNumber: res.orderNumber,
        subtotalUzs: res.subtotalUzs,
        discountUzs: res.discountUzs,
        deliveryFeeUzs: res.deliveryFeeUzs,
        totalUzs: res.totalUzs,
        deliveryMethod: res.deliveryMethod,
        paymentMethod: res.paymentMethod,
        telegramNotified: res.telegramNotified,
        regionLabel,
        customerName: fullName.trim(),
        customerPhone: phone.trim(),
      });
    } catch (err) {
      telegram.hapticNotification("error");
      toast.error(err instanceof Error ? err.message : "Buyurtmada xatolik yuz berdi");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    const tgMessage = `Assalomu alaykum! Buyurtma raqamim: ${confirmed.orderNumber}\nIsm: ${confirmed.customerName}\nTel: ${confirmed.customerPhone}\nHudud: ${confirmed.regionLabel}\nJami: ${formatUZS(confirmed.totalUzs, lang)}`;
    return (
      <div className="section-ivory pb-24 pt-12 sm:py-20">
        <div className="mx-auto max-w-xl px-4">
          <div className="liquid-access border border-border bg-card p-8 text-center sm:p-10">
            <Clock className="mx-auto h-12 w-12 text-gold stroke-[1.5]" />
            <h1 className="mt-5 font-editorial text-4xl font-normal text-obsidian">
              {copy.checkout.confirmedTitle}
            </h1>
            <p className="mt-3 border border-gold/50 bg-ivory p-3 text-xs leading-relaxed text-obsidian">
              {lang === "ru"
                ? "Заказ еще НЕ подтвержден. Менеджер проверит наличие нужного размера и ваш чек об оплате, после чего подтвердит заказ."
                : lang === "en"
                  ? "Your order is NOT confirmed yet. Our manager will verify exact size availability and your payment receipt before confirming."
                  : "Buyurtmangiz hali TASDIQLANMAGAN. Menejerimiz kerakli o'lcham mavjudligi va to'lov chekingizni tekshirgandan so'ng buyurtmani tasdiqlaydi."}
            </p>
            <p className="mt-3 text-xs tracking-[0.2em] uppercase text-muted-foreground">
              {copy.checkout.orderNumber}
            </p>
            <p className="mt-1 font-editorial text-3xl text-obsidian">{confirmed.orderNumber}</p>

            <dl className="mt-8 divide-y divide-border border-y border-border text-left text-sm">
              <div className="flex justify-between py-3">
                <dt className="text-muted-foreground">{copy.checkout.region}</dt>
                <dd className="font-medium text-obsidian">{confirmed.regionLabel}</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-muted-foreground">{copy.checkout.deliveryMethod}</dt>
                <dd className="font-medium text-obsidian">
                  {confirmed.deliveryMethod === "samarkand_courier"
                    ? copy.checkout.samarkandCourier
                    : confirmed.deliveryMethod === "samarkand_pickup"
                      ? copy.checkout.samarkandPickup
                      : copy.checkout.regionalDelivery}
                </dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-muted-foreground">{copy.checkout.paymentMethod}</dt>
                <dd className="font-medium uppercase text-obsidian">{confirmed.paymentMethod}</dd>
              </div>
              <div className="flex justify-between py-3 text-base font-semibold">
                <dt className="text-obsidian">{copy.cart.total}</dt>
                <dd className="text-obsidian">{formatUZS(confirmed.totalUzs, lang)}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-col gap-3">
              {confirmed.paymentMethod === "click" && (
                <div className="border border-gold/50 bg-ivory p-4 text-left text-xs space-y-3">
                  <p className="font-semibold uppercase tracking-wider text-obsidian">
                    Click · {paymentDetails?.card_label || "Aloqa Bank **1546"}
                  </p>
                  <div className="flex items-center justify-between gap-2 border border-border bg-card px-3 py-2 font-mono text-sm">
                    <span>{clickCode}</span>
                    <Button
                      variant="outline"
                      type="button"
                      onClick={openClickWithCode}
                      className="inline-flex items-center gap-1 text-xs font-sans font-semibold text-gold"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {lang === "ru" ? "Копировать" : lang === "en" ? "Copy" : "Nusxalash"}
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={openClickWithCode}
                    className="inline-flex w-full items-center justify-center gap-2 bg-gold py-3 text-xs font-semibold tracking-[0.16em] uppercase text-obsidian"
                  >
                    <ExternalLink className="h-4 w-4" />
                    {lang === "ru"
                      ? "Открыть Click и скопировать код"
                      : lang === "en"
                        ? "Copy Code & Open Click App"
                        : "Kodni nusxalab Click ilovasini ochish"}
                  </Button>
                </div>
              )}

              {(confirmed.paymentMethod === "click" || confirmed.paymentMethod === "payme") && (
                <div className="border border-border bg-ivory p-4 text-left text-xs">
                  <p className="font-medium text-obsidian">
                    {lang === "ru"
                      ? "Загрузите скриншот / чек оплаты для быстрого подтверждения:"
                      : lang === "en"
                        ? "Upload your payment receipt screenshot for owner verification:"
                        : "Tezkor tasdiqlash uchun to'lov chekini yuklang:"}
                  </p>
                  {receiptUploaded ? (
                    <p className="mt-2 font-semibold text-emerald-700">
                      ✓{" "}
                      {lang === "ru"
                        ? "Чек получен — ожидает проверки"
                        : lang === "en"
                          ? "Receipt received — pending review"
                          : "Chek qabul qilindi — tekshirilmoqda"}
                    </p>
                  ) : (
                    <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 border border-obsidian px-4 py-2 text-xs font-medium uppercase text-obsidian hover:bg-obsidian hover:text-ivory">
                      <Upload className="h-3.5 w-3.5" />
                      {receiptUploading
                        ? "..."
                        : lang === "ru"
                          ? "Загрузить чек"
                          : lang === "en"
                            ? "Upload Receipt"
                            : "Chek yuklash"}
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        className="hidden"
                        onChange={(e) => {
                          void handleReceiptUpload(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}
                </div>
              )}

              <a
                href={buildTelegramOrderLink(settings.telegram_contact, tgMessage)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-obsidian py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-ivory hover:bg-charcoal"
              >
                <Send className="h-4 w-4" />
                {copy.checkout.telegramContactCta}
              </a>
              <Link
                to="/catalog"
                className="inline-flex items-center justify-center border border-obsidian py-3 text-xs font-medium tracking-[0.18em] uppercase text-obsidian hover:bg-obsidian hover:text-ivory"
              >
                {copy.checkout.backToCatalog}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (authChecked && !signedInEmail) {
    return (
      <div className="section-ivory pb-24 pt-12 sm:py-20">
        <div className="mx-auto max-w-md px-4 text-center">
          <div className="liquid-access border border-border bg-card p-8 sm:p-10">
            <Lock className="mx-auto h-10 w-10 text-gold stroke-[1.5]" />
            <h1 className="mt-4 font-editorial text-3xl text-obsidian">
              {lang === "ru"
                ? "Требуется вход в аккаунт"
                : lang === "en"
                  ? "Account Required to Order"
                  : "Buyurtma uchun hisobga kiring"}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {lang === "ru"
                ? "Для оформления заказа и отслеживания проверки оплаты войдите или зарегистрируйтесь с настоящим email."
                : lang === "en"
                  ? "Please sign in or create a verified account to submit your order request and track payment verification. Your cart is saved."
                  : "Buyurtma so'rovini yuborish va to'lov tasdig'ini kuzatish uchun tasdiqlangan hisobingizga kiring. Savatingiz saqlanadi."}
            </p>
            <Link
              to="/account"
              className="store-btn-primary mt-6 inline-flex w-full items-center justify-center py-3.5 text-xs font-semibold tracking-[0.2em] uppercase"
            >
              {lang === "ru"
                ? "Войти / Регистрация"
                : lang === "en"
                  ? "Sign In / Create Account"
                  : "Kirish / Ro'yxatdan o'tish"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="section-ivory py-24 text-center">
        <h1 className="font-editorial text-4xl text-obsidian">{copy.cart.emptyTitle}</h1>
        <Link
          to="/catalog"
          className="mt-6 inline-block bg-obsidian px-6 py-3 text-xs uppercase tracking-[0.18em] text-ivory"
        >
          {copy.cart.explore}
        </Link>
      </div>
    );
  }

  return (
    <div className="section-ivory pb-24 pt-10 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <h1 className="font-editorial text-4xl font-normal text-obsidian sm:text-5xl">
          {copy.checkout.title}
        </h1>

        <LayoutGroup>
          <form
            onSubmit={handleSubmit}
            className="liquid-checkout-form mt-10 grid gap-10 lg:grid-cols-12"
          >
            <div className="liquid-details-panel space-y-6 lg:col-span-7">
              <div className="liquid-merchant">
                <div>
                  <p className="text-xs text-muted-foreground">{LIQUID_COPY[lang].payTo}</p>
                  <p className="mt-1 font-medium">
                    {settings.brand_name || siteConfig.brand.fullName}
                  </p>
                </div>
                <p className="font-editorial text-2xl">{formatUZS(finalTotalUzs, lang)}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <LiquidFocusField>
                  <label
                    htmlFor="checkout-fullName"
                    className="block text-xs font-medium tracking-wider uppercase text-obsidian"
                  >
                    {copy.checkout.fullName} *
                  </label>
                  <input
                    id="checkout-fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1.5 w-full border border-border bg-card px-3.5 py-3 text-sm text-obsidian focus:border-gold focus:outline-none"
                  />
                </LiquidFocusField>
                <LiquidFocusField>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-medium tracking-wider uppercase text-obsidian"
                  >
                    {copy.checkout.phone} *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998 97 612 77 72"
                    className="mt-1.5 w-full border border-border bg-card px-3.5 py-3 text-sm text-obsidian focus:border-gold focus:outline-none"
                  />
                </LiquidFocusField>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <LiquidFocusField>
                  <label
                    htmlFor="checkout-tgUsername"
                    className="block text-xs font-medium tracking-wider uppercase text-obsidian"
                  >
                    {copy.checkout.telegram}
                  </label>
                  <input
                    id="checkout-tgUsername"
                    type="text"
                    value={tgUsername}
                    onChange={(e) => setTgUsername(e.target.value)}
                    placeholder="@username"
                    className="mt-1.5 w-full border border-border bg-card px-3.5 py-3 text-sm text-obsidian focus:border-gold focus:outline-none"
                  />
                </LiquidFocusField>
                <LiquidFocusField>
                  <label
                    htmlFor="checkout-regionId"
                    className="block text-xs font-medium tracking-wider uppercase text-obsidian"
                  >
                    {copy.checkout.region} *
                  </label>
                  <select
                    id="checkout-regionId"
                    value={regionId}
                    onChange={(e) => setRegionId(e.target.value)}
                    className="mt-1.5 w-full border border-border bg-card px-3.5 py-3 text-sm text-obsidian focus:border-gold focus:outline-none"
                  >
                    {UZBEKISTAN_DESTINATIONS.map((dest) => (
                      <option key={dest.id} value={dest.id}>
                        {dest[lang]}
                      </option>
                    ))}
                  </select>
                </LiquidFocusField>
              </div>

              {/* Delivery Methods */}
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-obsidian">
                  {copy.checkout.deliveryMethod} *
                </p>
                <div className="mt-2.5 space-y-2.5">
                  {isSamarkandCity ? (
                    <>
                      <label className="flex cursor-pointer items-start gap-3 border border-border bg-card p-4 has-[:checked]:border-obsidian">
                        <input
                          type="radio"
                          name="deliveryMethod"
                          checked={deliveryMethod === "samarkand_courier"}
                          onChange={() => setDeliveryMethod("samarkand_courier")}
                          className="mt-1 accent-obsidian"
                        />
                        <div className="flex-1 text-sm">
                          <div className="flex justify-between gap-2 font-medium text-obsidian">
                            <span>{copy.checkout.samarkandCourier}</span>
                            <span className="text-xs text-gold">
                              {renderFeeLabel(settings.delivery_fees.samarkand_courier)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {deliveryDescriptions.samarkand_courier}
                          </p>
                        </div>
                      </label>
                      <label className="flex cursor-pointer items-start gap-3 border border-border bg-card p-4 has-[:checked]:border-obsidian">
                        <input
                          type="radio"
                          name="deliveryMethod"
                          checked={deliveryMethod === "samarkand_pickup"}
                          onChange={() => setDeliveryMethod("samarkand_pickup")}
                          className="mt-1 accent-obsidian"
                        />
                        <div className="flex-1 text-sm">
                          <div className="flex justify-between gap-2 font-medium text-obsidian">
                            <span>{copy.checkout.samarkandPickup}</span>
                            <span className="text-xs text-gold">
                              {renderFeeLabel(settings.delivery_fees.samarkand_pickup)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {deliveryDescriptions.samarkand_pickup}
                          </p>
                        </div>
                      </label>
                    </>
                  ) : (
                    <label className="flex cursor-pointer items-start gap-3 border border-obsidian bg-card p-4">
                      <input
                        type="radio"
                        name="deliveryMethod"
                        checked={deliveryMethod === "regional_delivery"}
                        onChange={() => setDeliveryMethod("regional_delivery")}
                        className="mt-1 accent-obsidian"
                      />
                      <div className="flex-1 text-sm">
                        <div className="flex justify-between gap-2 font-medium text-obsidian">
                          <span>{copy.checkout.regionalDelivery}</span>
                          <span className="text-xs text-gold">
                            {renderFeeLabel(settings.delivery_fees.regional_delivery)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {deliveryDescriptions.regional_delivery}
                        </p>
                      </div>
                    </label>
                  )}
                </div>
              </div>

              <LiquidFocusField>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-medium tracking-wider uppercase text-obsidian"
                >
                  {copy.checkout.address} *
                </label>
                <textarea
                  id="checkout-address"
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1.5 w-full border border-border bg-card px-3.5 py-2.5 text-sm text-obsidian focus:border-gold focus:outline-none"
                />
              </LiquidFocusField>

              <LiquidFocusField>
                <label
                  htmlFor="checkout-instructions"
                  className="block text-xs font-medium tracking-wider uppercase text-obsidian"
                >
                  {copy.checkout.instructions}
                </label>
                <input
                  id="checkout-instructions"
                  type="text"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="mt-1.5 w-full border border-border bg-card px-3.5 py-3 text-sm text-obsidian focus:border-gold focus:outline-none"
                />
              </LiquidFocusField>

              {/* Payment Method */}
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-obsidian">
                  {copy.checkout.paymentMethod} *
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-3">
                  {(["naqd", "click", "payme"] as PaymentMethod[])
                    .filter((m) => settings.payment_options[m])
                    .map((method) => (
                      <Button
                        variant="ghost"
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`border py-3 text-xs font-semibold tracking-[0.16em] uppercase transition-colors ${
                          paymentMethod === method
                            ? "border-obsidian bg-obsidian text-ivory"
                            : "border-border bg-card text-obsidian hover:border-gold"
                        }`}
                      >
                        {copy.checkout[method]}
                      </Button>
                    ))}
                </div>
                <p className="mt-2 flex items-start gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                  {copy.checkout.paymentNote}
                </p>

                {paymentMethod === "click" && (
                  <div className="mt-4 border border-gold/60 bg-card p-4 text-xs space-y-3">
                    <p className="font-semibold uppercase tracking-wider text-obsidian">
                      Click · {paymentDetails?.card_label || "Aloqa Bank **1546"}
                    </p>
                    <p className="text-muted-foreground">
                      {lang === "ru"
                        ? "Нажмите кнопку ниже — код перевода скопируется и откроется Click. После оплаты отправьте заявку и загрузите чек для проверки владельцем."
                        : lang === "en"
                          ? "Tap below to copy our Click transfer code and open the Click app. After paying, submit your request and upload your receipt screenshot for owner verification."
                          : "Quyidagi tugmani bosing — o'tkazma kodi nusxalanadi va Click ilovasi ochiladi. To'lovdan so'ng so'rov yuborib, tekshiruv uchun chek skrinshotini yuklang."}
                    </p>
                    <div className="flex items-center justify-between gap-2 border border-border bg-ivory px-3 py-2 font-mono text-obsidian">
                      <span className="truncate">{clickCode}</span>
                      <Button
                        variant="ghost"
                        type="button"
                        onClick={() => void openClickWithCode()}
                        className="inline-flex shrink-0 items-center gap-1 text-[11px] font-sans font-semibold uppercase text-gold"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      type="button"
                      onClick={() => void openClickWithCode()}
                      className="inline-flex w-full items-center justify-center gap-2 bg-gold py-2.5 text-xs font-semibold uppercase tracking-wider text-obsidian"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {lang === "ru"
                        ? "Открыть Click и скопировать код"
                        : lang === "en"
                          ? "Copy Transfer Code & Open Click App"
                          : "Kodni nusxalab Click ilovasini ochish"}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="liquid-summary-column lg:col-span-5">
              <div className="liquid-order-summary">
                <LiquidPaymentCard
                  name={fullName}
                  method={paymentMethod}
                  recipient={paymentDetails?.card_label || "Aloqa Bank **1546"}
                  transferCode={clickCode}
                  amount={formatUZS(finalTotalUzs, lang)}
                  lang={lang}
                  busy={submitting}
                />
                <h2 className="font-editorial text-2xl font-normal text-obsidian">
                  {copy.cart.title}
                </h2>
                <ul className="mt-5 divide-y divide-border">
                  {cart.map((item) => (
                    <li
                      key={`${item.productId}-${item.size ?? "one"}`}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image}
                          alt=""
                          className="h-12 w-12 shrink-0 object-cover bg-secondary"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-obsidian">
                            {getLocalizedProductName(item, lang)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.size ? `${item.size} · ` : ""}× {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-medium text-obsidian">
                        {formatUZS(item.price_uzs * item.quantity, lang)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>{copy.cart.subtotal}</span>
                    <span>{formatUZS(subtotalUzs, lang)}</span>
                  </div>
                  {discountUzs > 0 && (
                    <div className="flex justify-between text-gold">
                      <span>
                        {copy.cart.discount} ({appliedPromo?.code})
                      </span>
                      <span>-{formatUZS(discountUzs, lang)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>{copy.checkout.deliveryMethod}</span>
                    <span>{renderFeeLabel(configuredFee)}</span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-3 text-base font-semibold text-obsidian">
                    <span>{copy.cart.total}</span>
                    <span>{formatUZS(finalTotalUzs, lang)}</span>
                  </div>
                </div>

                <LiquidSubmitButton
                  busy={submitting}
                  label={copy.checkout.submit}
                  busyLabel={copy.checkout.submitting}
                />
              </div>
            </div>
          </form>
        </LayoutGroup>
      </div>
    </div>
  );
}
