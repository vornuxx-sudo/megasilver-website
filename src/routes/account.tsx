import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, Package, ShieldCheck, Gem } from "lucide-react";
import { toast } from "sonner";
import { Component as SignInAnimation } from "@/components/ui/pro-sign-in-animation";
import { supabase } from "@/integrations/supabase/client";
import { useStore } from "@/storefront/StoreContext";
import { getMyOrders } from "@/lib/store.functions";
import { checkAdminAccess } from "@/lib/admin.functions";
import type { OrderRecord, StaffRoleLevel } from "@/lib/types";
import { OrderTracking, type TrackingStep } from "@/components/ui/order-tracking";
import { formatUZS } from "@/lib/format";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Account | Mega Silver — SEREBRO 925" },
      { name: "description", content: "Sign in to view your Mega Silver orders or access the owner control center." },
      { property: "og:title", content: "Account | Mega Silver — SEREBRO 925" },
      { property: "og:description", content: "Customer account and order history for Mega Silver | SEREBRO 925." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AccountPage,
});

const TRACK_STAGES = ["new", "confirmed", "processing", "shipping", "delivered"] as const;
const TRACK_LABELS = ["Ordered", "Confirmed", "Preparing", "Shipping", "Delivered"];
const TRACK_STATUS = ["Received", "Confirmed", "Preparing", "On the way", "Delivered"];
const PRODUCT_TILE = "from-foreground/15 to-foreground/5 text-foreground/70";

function trackingSteps(order: OrderRecord): TrackingStep[] {
  const placed = new Date(order.created_at).toLocaleString();
  const eta = order.estimated_delivery_at ? new Date(order.estimated_delivery_at).toLocaleDateString() : "";
  const cur = Math.max(0, TRACK_STAGES.indexOf(order.status as (typeof TRACK_STAGES)[number]));
  const changed = order.updated_at ? new Date(order.updated_at).toLocaleString() : "";
  return TRACK_LABELS.map((label, i) => ({
    label,
    location: i === 0 ? `${order.payment_method} · ${order.payment_status}` : order.delivery_region,
    // Admin updates stamp updated_at, so the current step shows when the owner last moved it.
    time: i === 0 ? placed : i === cur ? changed : "",
    expected: eta,
    status: TRACK_STATUS[i] ?? label,
  }));
}

function AccountPage() {
  const { lang } = useStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const checkAccessFn = useServerFn(checkAdminAccess);
  const myOrdersFn = useServerFn(getMyOrders);

  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [roleLevel, setRoleLevel] = useState<StaffRoleLevel | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);

  const loadSession = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setUserEmail(null);
      setRoleLevel(null);
      setOrders([]);
      setLoading(false);
      return;
    }
    setUserEmail(data.user.email ?? null);
    try {
      const [access, myOrders] = await Promise.all([checkAccessFn(), myOrdersFn()]);
      setRoleLevel(access.isAdmin ? access.roleLevel : null);
      setOrders(myOrders);
    } catch {
      setRoleLevel(null);
    } finally {
      setLoading(false);
    }
  }, [checkAccessFn, myOrdersFn]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) return;
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) {
          toast.error(error.message);
          return;
        }
        const access = await checkAccessFn();
        if (access.isAdmin) {
          toast.success("Welcome back to Owner Control Center");
          void navigate({ to: "/admin" });
          return;
        }
        toast.success("Signed in");
        await loadSession();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: `${window.location.origin}/account` },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        if (data.session) {
          const access = await checkAccessFn();
          if (access.isAdmin) {
            void navigate({ to: "/admin" });
            return;
          }
          await loadSession();
        } else {
          setConfirmSent(true);
          toast.success("Check your email to confirm your account.");
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleOAuth = async (provider: "google" | "facebook") => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/account` },
    });
    if (error) toast.error(error.message);
  };

  const handleSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setUserEmail(null);
    setRoleLevel(null);
    setOrders([]);
    void navigate({ to: "/", replace: true });
  };

  if (loading) {
    return (
      <div className="section-ivory py-24 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
        Loading...
      </div>
    );
  }

  if (!userEmail) {
    return (
      <SignInAnimation>
        <p className="eyebrow rise">MEGA SILVER · ACCOUNT</p>
        <h1 className="rise">
          {mode === "signin"
            ? lang === "ru" ? "Вход в аккаунт" : lang === "en" ? "Sign In" : "Hisobga kirish"
            : lang === "ru" ? "Создать аккаунт" : lang === "en" ? "Create Account" : "Ro'yxatdan o'tish"}
        </h1>
        <div className="tabs rise">
          <button type="button" data-on={mode === "signin"} onClick={() => { setMode("signin"); setConfirmSent(false); }}>
            {lang === "ru" ? "Вход" : lang === "en" ? "Sign In" : "Kirish"}
          </button>
          <button type="button" data-on={mode === "signup"} onClick={() => { setMode("signup"); setConfirmSent(false); }}>
            {lang === "ru" ? "Регистрация" : lang === "en" ? "Sign Up" : "Ro'yxatdan o'tish"}
          </button>
        </div>
        {confirmSent ? (
          <div className="notice">
            Confirmation link sent to <strong>{email}</strong>. Please open your inbox to confirm your account, then sign in.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="form rise">
            <input type="email" required autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              placeholder={lang === "ru" ? "Пароль" : lang === "en" ? "Password" : "Parol"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit" disabled={busy} className="primary">
              {busy ? "..." : mode === "signin" ? "Sign In" : "Create Account"}
            </button>
          </form>
        )}
        <div className="or rise"><i />or<i /></div>
        {(["google", "facebook"] as const).map((p) => (
          <button key={p} type="button" className="soc rise" onClick={() => handleOAuth(p)}>
            <svg viewBox={p === "facebook" ? "0 0 512 512" : "0 0 24 24"} aria-hidden="true"><use href={`#floo-${p}`} /></svg>
            Continue with {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </SignInAnimation>
    );
  }

  return (
    <div className="section-ivory pb-24 pt-10 sm:py-16">
      <div className="store-container px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] border border-border bg-[radial-gradient(ellipse_at_20%_0%,rgba(255,255,255,0.10),transparent_60%)] p-6 sm:p-8">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-16 w-16 flex-none place-items-center rounded-full bg-foreground font-editorial text-2xl uppercase text-background">
              {userEmail.charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.2em] text-gold">MEGA SILVER · ACCOUNT</p>
              <h1 className="mt-1 truncate font-editorial text-2xl text-foreground sm:text-3xl">{userEmail}</h1>
              <p className="mt-1 text-xs text-muted-foreground">
                {orders.length} {lang === "ru" ? "заказов" : lang === "en" ? "orders" : "buyurtma"} ·{" "}
                {formatUZS(orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total_uzs, 0), lang)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {roleLevel && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian"
              >
                <ShieldCheck className="h-4 w-4" />
                Owner Control Center ({roleLevel})
              </Link>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-xs uppercase tracking-wider text-foreground hover:border-gold"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        <section className="mt-8">
          <h2 className="flex items-center gap-2 font-editorial text-2xl text-foreground">
            <Package className="h-5 w-5 text-gold" />
            {lang === "ru" ? "Мои заказы" : lang === "en" ? "My Orders" : "Mening buyurtmalarim"} ({orders.length})
          </h2>
          {orders.length === 0 ? (
            <div className="mt-4 rounded-[28px] border border-border bg-card p-8 text-center text-sm text-muted-foreground">
              <p>No orders linked to this account yet.</p>
              <Link
                to="/catalog"
                className="store-btn-primary mt-4 inline-block rounded-full px-6 py-2.5 text-xs uppercase tracking-wider"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="space-y-3">
                  {order.status === "cancelled" ? (
                    <div className="store-card border border-border bg-card p-5 text-sm">
                      <p className="font-editorial text-xl text-foreground">{order.order_number}</p>
                      <p className="mt-1 text-xs uppercase text-muted-foreground">Cancelled</p>
                    </div>
                  ) : (
                    <OrderTracking
                      className="max-w-md"
                      orderNumber={order.order_number}
                      placedOn={`Placed ${new Date(order.created_at).toLocaleDateString()}`}
                      total={formatUZS(order.total_uzs, lang)}
                      products={order.items.map((it) => ({ name: it.product_name_uz, icon: Gem, tile: PRODUCT_TILE }))}
                      steps={trackingSteps(order)}
                      initialStep={Math.max(0, TRACK_STAGES.indexOf(order.status as (typeof TRACK_STAGES)[number]))}
                      simulate={false}
                      etaOverride={
                        order.estimated_delivery_at
                          ? { label: "Estimated delivery", value: new Date(order.estimated_delivery_at).toLocaleDateString() }
                          : { label: "Status", value: order.status }
                      }
                    />
                  )}
                  <div className="space-y-1 text-xs text-muted-foreground">
                    {order.items.map((it) => (
                      <p key={it.id}>
                        • {it.product_name_uz} × {it.quantity} — {formatUZS(it.line_total_uzs, lang)}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}