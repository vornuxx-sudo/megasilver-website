import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  LogOut,
  Package,
  Palette,
  Pencil,
  Plus,
  Settings,
  ShoppingCart,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  checkAdminAccess,
  deleteProduct,
  deletePromotion,
  getAdminDashboardData,
  savePromotion,
  updateOrderStatus,
  updateStoreSettings,
} from "@/lib/admin.functions";
import type {
  Category,
  OrderRecord,
  OrderStatus,
  Product,
  PromotionRecord,
  StoreSettings,
} from "@/lib/types";
import { formatUZS, resolveProductImageUrl } from "@/lib/format";
import { translations } from "@/locales/translations";
import { AdminProductForm } from "@/components/admin/AdminProductForm";
import { AdminSiteEditor } from "@/components/admin/AdminSiteEditor";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard | Mega Silver — SEREBRO 925" },
      { name: "description", content: "Protected administration portal for Mega Silver | SEREBRO 925." },
      { property: "og:title", content: "Admin Dashboard | Mega Silver" },
      { property: "og:description", content: "Protected administration portal for Mega Silver." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

type AdminTab = "overview" | "products" | "orders" | "promotions" | "design" | "settings";

const ORDER_STATUSES: OrderStatus[] = [
  "new",
  "confirmed",
  "processing",
  "shipping",
  "delivered",
  "cancelled",
];

function AdminPage() {
  const checkAccessFn = useServerFn(checkAdminAccess);
  const loadDashboardFn = useServerFn(getAdminDashboardData);
  const deleteProdFn = useServerFn(deleteProduct);
  const updateStatusFn = useServerFn(updateOrderStatus);
  const savePromoFn = useServerFn(savePromotion);
  const deletePromoFn = useServerFn(deletePromotion);
  const updateSettingsFn = useServerFn(updateStoreSettings);

  const [authState, setAuthState] = useState<"loading" | "signed_out" | "forbidden" | "admin">("loading");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [promotions, setPromotions] = useState<PromotionRecord[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(undefined);

  // Promo form state
  const [promoCode, setPromoCode] = useState("");
  const [promoType, setPromoType] = useState<"percentage" | "fixed">("percentage");
  const [promoValue, setPromoValue] = useState("10");
  const [promoMin, setPromoMin] = useState("0");
  const [promoMaxUses, setPromoMaxUses] = useState("");
  const [promoExpires, setPromoExpires] = useState("");

  const refreshDashboard = useCallback(async () => {
    const data = await loadDashboardFn();
    setCategories(data.categories);
    setProducts(data.products);
    setOrders(data.orders);
    setPromotions(data.promotions);
    setSettings(data.settings);
  }, [loadDashboardFn]);

  const verifySession = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setAuthState("signed_out");
      return;
    }
    setUserEmail(data.user.email ?? null);
    try {
      const access = await checkAccessFn();
      if (access.isAdmin) {
        setAuthState("admin");
        await refreshDashboard();
      } else {
        setAuthState("forbidden");
      }
    } catch {
      setAuthState("signed_out");
    }
  }, [checkAccessFn, refreshDashboard]);

  useEffect(() => {
    void verifySession();
    const { data } = supabase.auth.onAuthStateChange(() => {
      void verifySession();
    });
    return () => data.subscription.unsubscribe();
  }, [verifySession]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigningIn(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setSigningIn(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    await verifySession();
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      toast.error("Avval email manzilingizni kiriting");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) toast.error(error.message);
    else toast.success("Parolni tiklash havolasi emailga yuborildi");
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setAuthState("signed_out");
  };

  if (authState === "loading") {
    return (
      <div className="section-obsidian flex min-h-screen items-center justify-center text-ivory">
        <p className="text-xs tracking-[0.22em] uppercase text-gold">Yuklanmoqda...</p>
      </div>
    );
  }

  if (authState === "signed_out" || authState === "forbidden") {
    return (
      <div className="section-obsidian flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md border border-ivory/15 bg-charcoal p-8">
          <p className="text-[11px] tracking-[0.24em] uppercase text-gold">MEGA SILVER · ADMIN</p>
          <h1 className="mt-2 font-editorial text-3xl font-normal text-ivory">
            Boshqaruv paneliga kirish
          </h1>

          {authState === "forbidden" ? (
            <div className="mt-5 space-y-4 text-sm text-silver">
              <p>
                Siz <strong className="text-ivory">{userEmail}</strong> sifatida kirgansiz, lekin ushbu
                hisobga <code className="text-gold">admin</code> roli biriktirilmagan.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full border border-ivory/30 py-3 text-xs tracking-wider uppercase text-ivory hover:border-gold"
              >
                Chiqish
              </button>
            </div>
          ) : (
            <form onSubmit={handleSignIn} className="mt-6 space-y-4">
              <div>
                <label className="text-xs uppercase tracking-wider text-silver">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full border border-ivory/15 bg-obsidian px-3.5 py-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-silver">Parol</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full border border-ivory/15 bg-obsidian px-3.5 py-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={signingIn}
                className="w-full bg-gold py-3.5 text-xs font-semibold tracking-[0.2em] uppercase text-obsidian"
              >
                {signingIn ? "Tekshirilmoqda..." : "Kirish"}
              </button>
              <div className="flex items-center justify-between pt-2 text-xs text-silver">
                <button type="button" onClick={handleForgotPassword} className="hover:text-gold">
                  Parolni unutdingizmi?
                </button>
                <Link to="/" className="hover:text-gold">
                  ← Do'konga qaytish
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  const newOrders = orders.filter((o) => o.status === "new").length;
  const confirmedOrders = orders.filter((o) => o.status === "confirmed").length;
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length;
  const outOfStock = products.filter((p) => !p.is_available || p.stock_quantity <= 0).length;
  const totalSales = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total_uzs, 0);

  return (
    <div className="min-h-screen bg-ivory text-obsidian">
      <header className="section-obsidian border-b border-ivory/10 px-4 py-4">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-silver hover:text-gold">
              <ArrowLeft className="h-3.5 w-3.5" />
              Do'kon
            </Link>
            <h1 className="font-editorial text-2xl text-ivory">Mega Silver · Admin</h1>
          </div>
          <div className="flex items-center gap-3 text-xs text-silver">
            <span className="hidden sm:inline">{userEmail}</span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 border border-ivory/25 px-3 py-1.5 text-ivory hover:border-gold"
            >
              <LogOut className="h-3.5 w-3.5" />
              Chiqish
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-border pb-3">
          {(
            [
              ["overview", "Umumiy", ShoppingCart],
              ["products", `Mahsulotlar (${products.length})`, Package],
              ["orders", `Buyurtmalar (${orders.length})`, ShoppingCart],
              ["promotions", `Promokodlar (${promotions.length})`, Tag],
              ["design", "Dizayn & Kontent (CMS)", Palette],
              ["settings", "Sozlamalar", Settings],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex shrink-0 items-center gap-2 border px-4 py-2 text-xs font-medium tracking-wider uppercase ${
                tab === id
                  ? "border-obsidian bg-obsidian text-ivory"
                  : "border-border bg-card text-obsidian hover:border-gold"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              ["Jami buyurtmalar", String(orders.length)],
              ["Yangi buyurtmalar", String(newOrders)],
              ["Tasdiqlangan", String(confirmedOrders)],
              ["Yetkazilgan", String(deliveredOrders)],
              ["Jami mahsulotlar", String(products.length)],
              ["Tugagan mahsulotlar", String(outOfStock)],
              ["Jami savdo (bekor qilinmagan)", formatUZS(totalSales)],
            ].map(([label, val]) => (
              <div key={label} className="border border-border bg-card p-5">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
                <p className="mt-2 font-editorial text-3xl text-obsidian">{val}</p>
              </div>
            ))}
          </div>
        )}

        {/* PRODUCTS */}
        {tab === "products" && (
          <div className="mt-6">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="inline-flex items-center gap-2 bg-obsidian px-4 py-2.5 text-xs font-medium tracking-wider uppercase text-ivory"
              >
                <Plus className="h-4 w-4" />
                Yangi mahsulot
              </button>
            </div>

            <div className="mt-4 overflow-x-auto border border-border bg-card">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-secondary uppercase text-muted-foreground">
                  <tr>
                    <th className="p-3">Mahsulot</th>
                    <th className="p-3">SKU</th>
                    <th className="p-3">Narx</th>
                    <th className="p-3">Zaxira</th>
                    <th className="p-3">Holat</th>
                    <th className="p-3 text-right">Amal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {products.map((p) => {
                    const img = p.images[0]
                      ? resolveProductImageUrl(p.images[0].url, p.images[0].storage_path)
                      : "/images/catalog/prod-ring-silver.jpg";
                    return (
                      <tr key={p.id}>
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <img src={img} alt="" className="h-10 w-10 object-cover bg-secondary" />
                            <div>
                              <p className="font-medium text-obsidian">{p.name_uz}</p>
                              <p className="text-muted-foreground">{p.name_ru}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">{p.sku}</td>
                        <td className="p-3 font-medium">{formatUZS(p.price_uzs)}</td>
                        <td className="p-3">{p.stock_quantity}</td>
                        <td className="p-3">
                          {p.is_available && p.stock_quantity > 0 ? "Mavjud" : "Tugagan"}
                        </td>
                        <td className="p-3 text-right">
                          <div className="inline-flex gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingProduct(p)}
                              aria-label="Edit"
                              className="border border-border p-1.5 hover:border-obsidian"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!confirm(`${p.name_uz} o'chirilsinmi?`)) return;
                                await deleteProdFn({ data: { id: p.id } });
                                toast.success("O'chirildi");
                                await refreshDashboard();
                              }}
                              aria-label="Delete"
                              className="border border-border p-1.5 text-destructive hover:border-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === "orders" && (
          <div className="mt-6 space-y-4">
            {orders.length === 0 ? (
              <p className="border border-border bg-card p-8 text-center text-sm text-muted-foreground">
                Hozircha buyurtmalar yo'q.
              </p>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="border border-border bg-card p-5 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                    <div>
                      <p className="font-editorial text-xl text-obsidian">{order.order_number}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.created_at).toLocaleString()} · {order.source}
                      </p>
                    </div>
                    <select
                      value={order.status}
                      onChange={async (e) => {
                        await updateStatusFn({
                          data: { id: order.id, status: e.target.value as OrderStatus },
                        });
                        toast.success("Holat yangilandi");
                        await refreshDashboard();
                      }}
                      className="border border-obsidian bg-ivory px-3 py-1.5 text-xs font-medium"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {translations.uz.statuses[st]} / {translations.ru.statuses[st]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-3 grid gap-4 sm:grid-cols-2 text-xs">
                    <div className="space-y-1">
                      <p>
                        <strong>Mijoz:</strong> {order.customer_name} ({order.customer_phone})
                      </p>
                      {order.telegram_username && (
                        <p>
                          <strong>Telegram:</strong> @{order.telegram_username}
                        </p>
                      )}
                      <p>
                        <strong>Hudud:</strong> {order.delivery_region} ({order.delivery_method})
                      </p>
                      <p>
                        <strong>Manzil:</strong> {order.delivery_address}
                      </p>
                      <p>
                        <strong>To'lov:</strong> {order.payment_method.toUpperCase()}
                      </p>
                    </div>
                    <div className="space-y-1">
                      {order.items.map((item) => (
                        <p key={item.id}>
                          • {item.product_name_uz}
                          {item.selected_size ? ` (${item.selected_size})` : ""} × {item.quantity} —{" "}
                          {formatUZS(item.line_total_uzs)}
                        </p>
                      ))}
                      <p className="pt-2 font-semibold text-obsidian">
                        Jami: {formatUZS(order.total_uzs)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* PROMOTIONS */}
        {tab === "promotions" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await savePromoFn({
                  data: {
                    code: promoCode.trim().toUpperCase(),
                    discount_type: promoType,
                    discount_value: Number(promoValue),
                    min_order_uzs: Number(promoMin) || 0,
                    max_uses: promoMaxUses ? Number(promoMaxUses) : null,
                    expires_at: promoExpires ? new Date(promoExpires).toISOString() : null,
                    is_active: true,
                  },
                });
                setPromoCode("");
                toast.success("Promokod yaratildi");
                await refreshDashboard();
              }}
              className="space-y-3 border border-border bg-card p-5 text-xs lg:col-span-4"
            >
              <h2 className="font-editorial text-xl text-obsidian">Yangi promokod</h2>
              <input
                required
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="SILVER10"
                className="w-full border border-border bg-ivory px-3 py-2 uppercase"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={promoType}
                  onChange={(e) => setPromoType(e.target.value as "percentage" | "fixed")}
                  className="border border-border bg-ivory px-3 py-2"
                >
                  <option value="percentage">Foiz (%)</option>
                  <option value="fixed">Summa (UZS)</option>
                </select>
                <input
                  type="number"
                  required
                  min={1}
                  value={promoValue}
                  onChange={(e) => setPromoValue(e.target.value)}
                  className="border border-border bg-ivory px-3 py-2"
                />
              </div>
              <input
                type="number"
                min={0}
                value={promoMin}
                onChange={(e) => setPromoMin(e.target.value)}
                placeholder="Minimal buyurtma (UZS)"
                className="w-full border border-border bg-ivory px-3 py-2"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  value={promoMaxUses}
                  onChange={(e) => setPromoMaxUses(e.target.value)}
                  placeholder="Limit"
                  className="border border-border bg-ivory px-3 py-2"
                />
                <input
                  type="date"
                  value={promoExpires}
                  onChange={(e) => setPromoExpires(e.target.value)}
                  className="border border-border bg-ivory px-3 py-2"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-obsidian py-2.5 font-semibold uppercase tracking-wider text-ivory"
              >
                Yaratish
              </button>
            </form>

            <div className="space-y-2 lg:col-span-8">
              {promotions.map((pr) => (
                <div
                  key={pr.id}
                  className="flex flex-wrap items-center justify-between gap-3 border border-border bg-card p-4 text-xs"
                >
                  <div>
                    <p className="font-semibold text-obsidian">
                      {pr.code} —{" "}
                      {pr.discount_type === "percentage"
                        ? `${pr.discount_value}%`
                        : formatUZS(pr.discount_value)}
                    </p>
                    <p className="text-muted-foreground">
                      Ishlatilgan: {pr.used_count}
                      {pr.max_uses ? ` / ${pr.max_uses}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await savePromoFn({
                          data: {
                            id: pr.id,
                            code: pr.code,
                            discount_type: pr.discount_type,
                            discount_value: pr.discount_value,
                            min_order_uzs: pr.min_order_uzs,
                            max_uses: pr.max_uses,
                            expires_at: pr.expires_at,
                            is_active: !pr.is_active,
                          },
                        });
                        await refreshDashboard();
                      }}
                      className="border border-border px-3 py-1.5"
                    >
                      {pr.is_active ? "Faol" : "O'chirilgan"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deletePromoFn({ data: { id: pr.id } });
                        await refreshDashboard();
                      }}
                      className="border border-border p-1.5 text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {tab === "settings" && settings && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await updateSettingsFn({ data: settings });
              toast.success("Sozlamalar saqlandi");
            }}
            className="mt-6 max-w-2xl space-y-4 border border-border bg-card p-6 text-xs"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="uppercase text-muted-foreground">Telefon</label>
                <input
                  value={settings.phone}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                />
              </div>
              <div>
                <label className="uppercase text-muted-foreground">Instagram URL</label>
                <input
                  value={settings.instagram_url}
                  onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="uppercase text-muted-foreground">Samarqand kuryer (UZS)</label>
                <input
                  type="number"
                  value={settings.delivery_fees.samarkand_courier ?? ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      delivery_fees: {
                        ...settings.delivery_fees,
                        samarkand_courier: e.target.value ? Number(e.target.value) : null,
                      },
                    })
                  }
                  placeholder="Tasdiqlanadi"
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                />
              </div>
              <div>
                <label className="uppercase text-muted-foreground">Olib ketish (UZS)</label>
                <input
                  type="number"
                  value={settings.delivery_fees.samarkand_pickup ?? 0}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      delivery_fees: {
                        ...settings.delivery_fees,
                        samarkand_pickup: e.target.value ? Number(e.target.value) : 0,
                      },
                    })
                  }
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                />
              </div>
              <div>
                <label className="uppercase text-muted-foreground">Viloyatlar (UZS)</label>
                <input
                  type="number"
                  value={settings.delivery_fees.regional_delivery ?? ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      delivery_fees: {
                        ...settings.delivery_fees,
                        regional_delivery: e.target.value ? Number(e.target.value) : null,
                      },
                    })
                  }
                  placeholder="Tasdiqlanadi"
                  className="mt-1 w-full border border-border bg-ivory px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="uppercase text-muted-foreground">Eski kumush almashtirish (UZ)</label>
              <textarea
                rows={2}
                value={settings.exchange_policy_uz}
                onChange={(e) => setSettings({ ...settings, exchange_policy_uz: e.target.value })}
                className="mt-1 w-full border border-border bg-ivory px-3 py-2"
              />
            </div>
            <div>
              <label className="uppercase text-muted-foreground">Обмен старого серебра (RU)</label>
              <textarea
                rows={2}
                value={settings.exchange_policy_ru}
                onChange={(e) => setSettings({ ...settings, exchange_policy_ru: e.target.value })}
                className="mt-1 w-full border border-border bg-ivory px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="bg-obsidian px-6 py-2.5 font-semibold uppercase tracking-wider text-ivory"
            >
              Saqlash
            </button>
          </form>
        )}

        {/* FULL SITE CMS & THEME DESIGNER */}
        {tab === "design" && settings && (
          <AdminSiteEditor
            content={settings.site_content}
            onChange={(next) => setSettings({ ...settings, site_content: next })}
            onSave={async () => {
              await updateSettingsFn({ data: settings });
              toast.success("Sayt dizayni va matnlari yangilandi!");
            }}
          />
        )}
      </div>

      {editingProduct !== undefined && (
        <AdminProductForm
          product={editingProduct}
          categories={categories}
          onClose={() => setEditingProduct(undefined)}
          onSaved={async () => {
            setEditingProduct(undefined);
            await refreshDashboard();
          }}
        />
      )}
    </div>
  );
}