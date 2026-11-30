import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bell,
  CheckCircle2,
  Code2,
  FileText,
  Layers,
  LogOut,
  Package,
  Palette,
  Pencil,
  Plus,
  Settings,
  Shield,
  ShoppingCart,
  Tag,
  Trash2,
  Truck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  checkAdminAccess,
  deleteProduct,
  deletePromotion,
  discardDraftSiteContent,
  getAdminDashboardData,
  getOrderReceiptUrl,
  grantOrUpdateStaffMember,
  publishSiteContent,
  restoreSiteVersion,
  reviewOrderPayment,
  revokeStaffMember,
  saveDraftSiteContent,
  savePromotion,
  updateCategory,
  updateOrderStatus,
  updateStoreSettings,
} from "@/lib/admin.functions";
import {
  deleteSectionTemplate,
  deleteStoreMedia,
  deleteStorePage,
  getStoreBuilderAssets,
  saveSectionTemplate,
  saveStorePage,
  saveValidatedCodeChanges,
  toggleStorePagePublish,
  updateStoreMedia,
  uploadStoreMedia,
} from "@/lib/builder.functions";
import type {
  ActivityLogRecord,
  AdminMemberRecord,
  Category,
  CustomerSummary,
  OrderRecord,
  Product,
  PromotionRecord,
  SavedThemePreset,
  SectionTemplateRecord,
  SiteContent,
  SiteVersionRecord,
  StaffPermissions,
  StaffRoleLevel,
  StoreMediaRecord,
  StorePageRecord,
  StoreSettings,
} from "@/lib/types";
import { formatUZS, resolveProductImageUrl } from "@/lib/format";
import { AdminProductForm } from "@/components/admin/AdminProductForm";
import { AdminDesignStudio } from "@/components/admin/AdminDesignStudio";
import { AdminContentEditor } from "@/components/admin/AdminContentEditor";
import { AdminOrdersPanel } from "@/components/admin/AdminOrdersPanel";
import { AdminAccessAndLogs } from "@/components/admin/AdminAccessAndLogs";
import { AdminSettingsPanel } from "@/components/admin/AdminSettingsPanel";
import { StoreBuilder } from "@/components/admin/builder/StoreBuilder";
import { BUILTIN_THEME_PRESETS, DEFAULT_SITE_CONTENT } from "@/lib/cms-defaults";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Owner Control Center | Mega Silver — SEREBRO 925" },
      { name: "description", content: "Protected Owner Control Center for Mega Silver | SEREBRO 925." },
      { property: "og:title", content: "Owner Control Center | Mega Silver" },
      { property: "og:description", content: "Protected Owner Control Center for Mega Silver." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

type AdminTab =
  | "overview"
  | "builder"
  | "design"
  | "content"
  | "products"
  | "orders"
  | "promotions"
  | "settings"
  | "staff"
  | "logs"
  | "developer";

function AdminPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const checkAccessFn = useServerFn(checkAdminAccess);
  const loadDashboardFn = useServerFn(getAdminDashboardData);
  const deleteProdFn = useServerFn(deleteProduct);
  const updateCatFn = useServerFn(updateCategory);
  const updateStatusFn = useServerFn(updateOrderStatus);
  const reviewPaymentFn = useServerFn(reviewOrderPayment);
  const getReceiptUrlFn = useServerFn(getOrderReceiptUrl);
  const savePromoFn = useServerFn(savePromotion);
  const deletePromoFn = useServerFn(deletePromotion);
  const saveDraftFn = useServerFn(saveDraftSiteContent);
  const discardDraftFn = useServerFn(discardDraftSiteContent);
  const publishSiteFn = useServerFn(publishSiteContent);
  const restoreVersionFn = useServerFn(restoreSiteVersion);
  const updateSettingsFn = useServerFn(updateStoreSettings);
  const grantStaffFn = useServerFn(grantOrUpdateStaffMember);
  const revokeStaffFn = useServerFn(revokeStaffMember);
  const loadBuilderAssetsFn = useServerFn(getStoreBuilderAssets);
  const savePageFn = useServerFn(saveStorePage);
  const togglePagePubFn = useServerFn(toggleStorePagePublish);
  const deletePageFn = useServerFn(deleteStorePage);
  const uploadMediaFn = useServerFn(uploadStoreMedia);
  const updateMediaFn = useServerFn(updateStoreMedia);
  const deleteMediaFn = useServerFn(deleteStoreMedia);
  const saveTemplateFn = useServerFn(saveSectionTemplate);
  const deleteTemplateFn = useServerFn(deleteSectionTemplate);
  const saveCodeFn = useServerFn(saveValidatedCodeChanges);

  const [authState, setAuthState] = useState<"loading" | "signed_out" | "forbidden" | "admin">("loading");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [roleLevel, setRoleLevel] = useState<StaffRoleLevel>("admin");
  const [permissions, setPermissions] = useState<StaffPermissions | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [promotions, setPromotions] = useState<PromotionRecord[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [draftContent, setDraftContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [hasServerDraft, setHasServerDraft] = useState(false);
  const [savedThemes, setSavedThemes] = useState<SavedThemePreset[]>(BUILTIN_THEME_PRESETS);
  const [versions, setVersions] = useState<SiteVersionRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogRecord[]>([]);
  const [staffMembers, setStaffMembers] = useState<AdminMemberRecord[]>([]);
  const [storePages, setStorePages] = useState<StorePageRecord[]>([]);
  const [storeMedia, setStoreMedia] = useState<StoreMediaRecord[]>([]);
  const [sectionTemplates, setSectionTemplates] = useState<SectionTemplateRecord[]>([]);
  const [cmsBusy, setCmsBusy] = useState(false);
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
    setRoleLevel(data.staff.roleLevel);
    setPermissions(data.staff.permissions);
    setCategories(data.categories);
    setProducts(data.products);
    setOrders(data.orders);
    setCustomers(data.customers);
    setPromotions(data.promotions);
    setSettings(data.settings);
    setVersions(data.versions);
    setActivityLogs(data.activityLogs);
    setStaffMembers(data.staffMembers);
    if (data.settings) {
      setDraftContent(data.settings.draft_site_content ?? data.settings.site_content);
      setHasServerDraft(Boolean(data.settings.draft_site_content));
      setSavedThemes(data.settings.saved_themes ?? BUILTIN_THEME_PRESETS);
    }
    if (
      data.staff.roleLevel === "owner" ||
      data.staff.permissions.design ||
      data.staff.permissions.content ||
      data.staff.permissions.developer_tools
    ) {
      try {
        const assets = await loadBuilderAssetsFn();
        setStorePages(assets.pages);
        setStoreMedia(assets.media);
        setSectionTemplates(assets.templates);
      } catch {
        // Staff without builder asset permissions simply skip loading builder assets
      }
    }
  }, [loadDashboardFn, loadBuilderAssetsFn]);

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
    const cleanEmail = email.trim().toLowerCase();
    setSigningIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) {
        toast.error(error.message);
        return;
      }
      await verifySession();
    } finally {
      setSigningIn(false);
    }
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
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setAuthState("signed_out");
    void navigate({ to: "/", replace: true });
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
          <p className="text-[11px] tracking-[0.24em] uppercase text-gold">MEGA SILVER · OWNER CONTROL CENTER</p>
          <h1 className="mt-2 font-editorial text-3xl font-normal text-ivory">
            Owner & Staff Sign In
          </h1>

          {authState === "forbidden" ? (
            <div className="mt-5 space-y-4 text-sm text-silver">
              <p>
                Signed in as <strong className="text-ivory">{userEmail}</strong>, which is a standard customer account without admin privileges.
              </p>
              <Link
                to="/account"
                className="block w-full bg-gold py-3 text-center text-xs font-semibold uppercase tracking-wider text-obsidian"
              >
                Go to Customer Account
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full border border-ivory/30 py-3 text-xs tracking-wider uppercase text-ivory hover:border-gold"
              >
                Sign Out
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
  const isOwner = roleLevel === "owner";
  const can = (k: keyof StaffPermissions) => isOwner || Boolean(permissions?.[k]);

  const tabs: ReadonlyArray<[AdminTab, string, typeof Package, boolean]> = [
    ["overview", "Overview", ShoppingCart, true],
    ["builder", "Store Builder", Layers, can("design") || can("content") || can("developer_tools")],
    ["design", "Design Studio", Palette, can("design")],
    ["content", "Content & Sections", FileText, can("content")],
    ["products", `Products (${products.length})`, Package, can("products")],
    ["orders", `Orders (${orders.length})`, ShoppingCart, can("orders") || can("customers")],
    ["promotions", `Promotions (${promotions.length})`, Tag, can("promotions")],
    ["settings", "Store Settings", Settings, can("settings")],
    ["staff", "Staff & Roles", Shield, isOwner],
    ["logs", `Activity Logs (${activityLogs.length})`, Activity, can("logs")],
    ["developer", "Developer", Code2, can("developer_tools")],
  ];

  const visibleTabs = tabs.filter(([, , , allowed]) => allowed);
  const split = (label: string) => {
    const m = /^(.*) \((\d+)\)$/.exec(label);
    return m ? { text: m[1] ?? label, count: m[2] ?? "" } : { text: label, count: "" };
  };
  const current = visibleTabs.find(([id]) => id === tab);
  const recentOrders = [...orders]
    .sort((x, y) => new Date(y.created_at).getTime() - new Date(x.created_at).getTime())
    .slice(0, 6);
  const soldOutProducts = products.filter((p) => !p.is_available || p.stock_quantity <= 0).slice(0, 6);
  const statusStyle: Record<string, string> = {
    new: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    confirmed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    processing: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    shipping: "bg-violet-500/15 text-violet-300 border-violet-500/30",
    delivered: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    cancelled: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  };

  return (
    <div className="admin-shell min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      {/* Sidebar */}
      <aside className="hidden border-r border-border bg-card lg:block">
        <div className="sticky top-0 flex h-screen flex-col px-4 py-6">
          <Link to="/" className="flex items-center gap-3 px-2">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-foreground text-sm font-bold text-background">MS</span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold">Mega Silver</span>
              <span className="block text-xs text-muted-foreground">Owner Control Center</span>
            </span>
          </Link>

          <nav className="mt-8 flex-1 space-y-1 overflow-y-auto" aria-label="Admin sections">
            {visibleTabs.map(([id, label, Icon]) => {
              const { text, count } = split(label);
              const on = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  aria-current={on ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                    on ? "bg-foreground text-background" : "text-foreground/80 hover:bg-foreground/10"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 truncate">{text}</span>
                  {count && (
                    <span className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${on ? "bg-background/20" : "bg-foreground/10"}`}>{count}</span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-4 space-y-3 border-t border-border pt-4 text-xs">
            <p className="truncate px-2 text-muted-foreground">{userEmail}</p>
            <div className="flex items-center justify-between gap-2 px-2">
              <span className="rounded-full border border-border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider">{roleLevel}</span>
              <Link to="/" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-3.5 w-3.5" /> Storefront
              </Link>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm hover:bg-foreground/10"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <ArrowLeft className="h-3.5 w-3.5" /> Storefront
            </Link>
            <button type="button" onClick={handleSignOut} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs">
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto px-4 pb-3">
            {visibleTabs.map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium ${
                  tab === id ? "border-foreground bg-foreground text-background" : "border-border text-foreground/80"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {split(label).text}
              </button>
            ))}
          </div>
        </header>

      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-8 sm:py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-editorial text-3xl sm:text-4xl">{current ? split(current[1]).text : "Admin"}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {tab === "overview" ? "A quick look at your store today." : "Edit everything here; changes go live when you save or publish."}
            </p>
          </div>
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {([
                ["Total sales", formatUZS(totalSales), Wallet, "text-emerald-400 bg-emerald-500/10"],
                ["New orders", String(newOrders), Bell, "text-sky-400 bg-sky-500/10"],
                ["Confirmed", String(confirmedOrders), CheckCircle2, "text-amber-400 bg-amber-500/10"],
                ["Delivered", String(deliveredOrders), Truck, "text-violet-400 bg-violet-500/10"],
                ["All orders", String(orders.length), ShoppingCart, "text-foreground bg-foreground/10"],
                ["Products", String(products.length), Package, "text-foreground bg-foreground/10"],
                ["Out of stock", String(outOfStock), AlertTriangle, "text-rose-400 bg-rose-500/10"],
              ] as const).map(([label, val, Icon, tone]) => (
                <div key={label} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <span className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`}>
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <p className="mt-4 text-xs text-muted-foreground">{label}</p>
                  <p className="mt-1 break-words text-xl font-semibold tabular-nums sm:text-2xl">{val}</p>
                </div>
              ))}
              <div className="flex flex-col justify-between gap-2 rounded-2xl border border-dashed border-border p-4 sm:p-5">
                <p className="text-xs text-muted-foreground">Quick actions</p>
                <button type="button" onClick={() => setEditingProduct(null)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-foreground px-3 py-2.5 text-sm font-semibold text-background">
                  <Plus className="h-4 w-4" /> New product
                </button>
                <button type="button" onClick={() => setTab("builder")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm hover:bg-foreground/10">
                  <Layers className="h-4 w-4" /> Edit store
                </button>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-5">
              <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 lg:col-span-3">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-semibold">Latest orders</h2>
                  <button type="button" onClick={() => setTab("orders")} className="text-xs text-muted-foreground hover:text-foreground">View all</button>
                </div>
                {recentOrders.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">No orders yet.</p>
                ) : (
                  <ul className="divide-y divide-border">
                    {recentOrders.map((o) => (
                      <li key={o.id} className="flex items-center gap-3 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">#{o.order_number} · {o.customer_name}</p>
                          <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</p>
                        </div>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] ${statusStyle[o.status] ?? "border-border"}`}>{o.status}</span>
                        <span className="w-28 text-right text-sm font-semibold tabular-nums">{formatUZS(o.total_uzs)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 lg:col-span-2">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-semibold">Needs restocking</h2>
                  <button type="button" onClick={() => setTab("products")} className="text-xs text-muted-foreground hover:text-foreground">All products</button>
                </div>
                {soldOutProducts.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">Everything is in stock.</p>
                ) : (
                  <ul className="divide-y divide-border">
                    {soldOutProducts.map((p) => (
                      <li key={p.id} className="flex items-center gap-3 py-3">
                        <img
                          src={p.images[0] ? resolveProductImageUrl(p.images[0].url, p.images[0].storage_path) : "/images/catalog/prod-ring-silver.jpg"}
                          alt=""
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                        <p className="min-w-0 flex-1 truncate text-sm">{p.name_uz}</p>
                        <button type="button" onClick={() => setEditingProduct(p)} className="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-foreground/10">Edit</button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        )}

        {/* STORE BUILDER */}
        {tab === "builder" && (
          <StoreBuilder
            draft={draftContent}
            hasServerDraft={hasServerDraft}
            publishedVersion={settings?.published_version ?? 1}
            savedThemes={savedThemes}
            onChangeThemes={setSavedThemes}
            versions={versions}
            categories={categories}
            pages={storePages}
            media={storeMedia}
            templates={sectionTemplates}
            canCode={isOwner || can("developer_tools")}
            busy={cmsBusy}
            onChangeDraft={setDraftContent}
            onSaveDraft={async (content, themes) => {
              setCmsBusy(true);
              try {
                await saveDraftFn({ data: { draft: content, savedThemes: themes } });
                toast.success("Draft saved");
                await refreshDashboard();
              } finally {
                setCmsBusy(false);
              }
            }}
            onDiscardDraft={async () => {
              setCmsBusy(true);
              try {
                await discardDraftFn();
                toast.success("Draft discarded");
                await refreshDashboard();
              } finally {
                setCmsBusy(false);
              }
            }}
            onPublish={async (content, themes, label) => {
              setCmsBusy(true);
              try {
                await publishSiteFn({ data: { content, savedThemes: themes, label } });
                toast.success("Storefront published live!");
                await refreshDashboard();
              } finally {
                setCmsBusy(false);
              }
            }}
            onRestoreVersion={async (versionId) => {
              setCmsBusy(true);
              try {
                await restoreVersionFn({ data: { versionId } });
                toast.success("Previous version restored!");
                await refreshDashboard();
              } finally {
                setCmsBusy(false);
              }
            }}
            onSaveCodeDraft={async (content) => {
              setCmsBusy(true);
              try {
                await saveCodeFn({ data: { siteContent: content, publish: false } });
                toast.success("Validated code draft saved");
                await refreshDashboard();
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Code validation failed");
              } finally {
                setCmsBusy(false);
              }
            }}
            onPublishCode={async (content, label) => {
              setCmsBusy(true);
              try {
                await saveCodeFn({ data: { siteContent: content, publish: true, label } });
                toast.success("Validated code published live!");
                await refreshDashboard();
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Code publish failed");
              } finally {
                setCmsBusy(false);
              }
            }}
            onSavePage={async (payload) => {
              await savePageFn({ data: payload });
              await refreshDashboard();
            }}
            onTogglePagePublish={async (id, publish) => {
              await togglePagePubFn({ data: { id, publish } });
              await refreshDashboard();
            }}
            onDeletePage={async (id) => {
              await deletePageFn({ data: { id } });
              await refreshDashboard();
            }}
            onUploadMedia={async (payload) => {
              const created = await uploadMediaFn({ data: payload });
              await refreshDashboard();
              return created;
            }}
            onUpdateMedia={async (payload) => {
              await updateMediaFn({ data: payload });
              await refreshDashboard();
            }}
            onDeleteMedia={async (id) => {
              await deleteMediaFn({ data: { id } });
              await refreshDashboard();
            }}
            onSaveTemplate={async (name, section) => {
              await saveTemplateFn({ data: { name, section_type: section.id, config: section } });
              await refreshDashboard();
            }}
            onDeleteTemplate={async (id) => {
              await deleteTemplateFn({ data: { id } });
              await refreshDashboard();
            }}
          />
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
                              <p className="font-medium text-foreground">{p.name_uz}</p>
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

        {/* ORDERS & CUSTOMERS */}
        {tab === "orders" && (
          <AdminOrdersPanel
            orders={orders}
            customers={customers}
            canPayments={can("payments")}
            onUpdateOrder={async (payload) => {
              await updateStatusFn({ data: payload });
              toast.success("Order updated");
              await refreshDashboard();
            }}
            onReviewPayment={async (payload) => {
              await reviewPaymentFn({ data: payload });
              toast.success(payload.decision === "approved" ? "Payment approved" : "Payment rejected");
              await refreshDashboard();
            }}
            onViewReceipt={async (orderId) => {
              const res = await getReceiptUrlFn({ data: { orderId } });
              return res;
            }}
          />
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
              <h2 className="font-editorial text-xl text-foreground">Yangi promokod</h2>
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
                    <p className="font-semibold text-foreground">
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
          <AdminSettingsPanel
            settings={settings}
            canPayments={can("payments")}
            onChange={setSettings}
            onSave={async (reauthPassword) => {
              try {
                await updateSettingsFn({
                  data: {
                    settings,
                    ...(reauthPassword ? { reauthPassword } : {}),
                  },
                });
                await queryClient.invalidateQueries({ queryKey: ["storefront"] });
                toast.success("Store settings saved");
                await refreshDashboard();
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Failed to save settings");
              }
            }}
          />
        )}

        {/* VISUAL WEBSITE DESIGN STUDIO */}
        {tab === "design" && settings && (
          <AdminDesignStudio
            draft={draftContent}
            hasDraft={hasServerDraft}
            publishedVersion={settings.published_version ?? 1}
            savedThemes={savedThemes}
            versions={versions}
            busy={cmsBusy}
            onChangeDraft={setDraftContent}
            onChangeThemes={setSavedThemes}
            onSaveDraft={async () => {
              setCmsBusy(true);
              try {
                await saveDraftFn({ data: { draft: draftContent, savedThemes } });
                setHasServerDraft(true);
                toast.success("Draft saved (not yet public)");
              } finally {
                setCmsBusy(false);
              }
            }}
            onDiscardDraft={async () => {
              setCmsBusy(true);
              try {
                await discardDraftFn();
                await refreshDashboard();
                toast.success("Unpublished draft discarded");
              } finally {
                setCmsBusy(false);
              }
            }}
            onPublish={async (label) => {
              setCmsBusy(true);
              try {
                const res = await publishSiteFn({
                  data: { content: draftContent, savedThemes, label },
                });
                await queryClient.invalidateQueries({ queryKey: ["storefront"] });
                await refreshDashboard();
                toast.success(`Published live as v${res.version}`);
              } finally {
                setCmsBusy(false);
              }
            }}
            onRestoreVersion={async (versionId) => {
              setCmsBusy(true);
              try {
                const res = await restoreVersionFn({ data: { versionId } });
                await queryClient.invalidateQueries({ queryKey: ["storefront"] });
                await refreshDashboard();
                toast.success(`Restored version (now v${res.version})`);
              } finally {
                setCmsBusy(false);
              }
            }}
          />
        )}

        {/* CONTENT & SECTIONS CMS */}
        {tab === "content" && settings && (
          <AdminContentEditor
            draft={draftContent}
            categories={categories}
            busy={cmsBusy}
            onChangeDraft={setDraftContent}
            onSaveDraft={async () => {
              setCmsBusy(true);
              try {
                await saveDraftFn({ data: { draft: draftContent, savedThemes } });
                setHasServerDraft(true);
                toast.success("Content draft saved");
              } finally {
                setCmsBusy(false);
              }
            }}
            onPublish={async (label) => {
              setCmsBusy(true);
              try {
                const res = await publishSiteFn({
                  data: { content: draftContent, savedThemes, label },
                });
                await queryClient.invalidateQueries({ queryKey: ["storefront"] });
                await refreshDashboard();
                toast.success(`Published live as v${res.version}`);
              } finally {
                setCmsBusy(false);
              }
            }}
            onSaveCategory={async (cat) => {
              await updateCatFn({ data: cat });
              await queryClient.invalidateQueries({ queryKey: ["storefront"] });
              toast.success("Category updated");
              await refreshDashboard();
            }}
          />
        )}

        {/* STAFF & PERMISSIONS / ACTIVITY LOGS / DEVELOPER */}
        {(tab === "staff" || tab === "logs" || tab === "developer") && settings && (
          <AdminAccessAndLogs
            mode={tab}
            isOwner={isOwner}
            staffMembers={staffMembers}
            activityLogs={activityLogs}
            publishedContent={settings.site_content}
            publishedVersion={settings.published_version ?? 1}
            onGrantStaff={async (payload) => {
              try {
                await grantStaffFn({ data: payload });
                toast.success("Staff permissions saved");
                await refreshDashboard();
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Failed to update staff");
              }
            }}
            onRevokeStaff={async (payload) => {
              try {
                await revokeStaffFn({ data: payload });
                toast.success("Staff access revoked");
                await refreshDashboard();
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Failed to revoke staff");
              }
            }}
          />
        )}
      </div>
      </main>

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