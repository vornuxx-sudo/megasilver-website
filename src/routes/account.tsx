import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, Package, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useStore } from "@/storefront/StoreContext";
import { getMyOrders, trackLoginRateLimit } from "@/lib/store.functions";
import { checkAdminAccess } from "@/lib/admin.functions";
import type { OrderRecord, StaffRoleLevel } from "@/lib/types";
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

function AccountPage() {
  const { lang } = useStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const checkAccessFn = useServerFn(checkAdminAccess);
  const myOrdersFn = useServerFn(getMyOrders);
  const rateLimitFn = useServerFn(trackLoginRateLimit);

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
        const check = await rateLimitFn({ data: { email: cleanEmail, outcome: "check" } });
        if (!check.allowed) {
          toast.error(`Too many login attempts. Try again in ${Math.ceil(check.retryAfterSeconds / 60)} min.`);
          return;
        }
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) {
          await rateLimitFn({ data: { email: cleanEmail, outcome: "fail" } });
          toast.error(error.message);
          return;
        }
        await rateLimitFn({ data: { email: cleanEmail, outcome: "success" } });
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
      <div className="section-ivory pb-24 pt-12 sm:py-20">
        <div className="mx-auto max-w-md px-4">
          <div className="store-card border border-border bg-card p-8">
            <p className="text-[11px] tracking-[0.22em] uppercase text-gold">MEGA SILVER · ACCOUNT</p>
            <h1 className="mt-2 font-editorial text-3xl text-foreground">
              {mode === "signin"
                ? lang === "ru"
                  ? "Вход в аккаунт"
                  : lang === "en"
                    ? "Sign In"
                    : "Hisobga kirish"
                : lang === "ru"
                  ? "Создать аккаунт"
                  : lang === "en"
                    ? "Create Account"
                    : "Ro'yxatdan o'tish"}
            </h1>

            <div className="mt-5 grid grid-cols-2 border border-border bg-ivory p-0.5 text-xs uppercase">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setConfirmSent(false);
                }}
                className={`py-2 font-medium ${mode === "signin" ? "bg-obsidian text-ivory" : "text-muted-foreground"}`}
              >
                {lang === "ru" ? "Вход" : lang === "en" ? "Sign In" : "Kirish"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setConfirmSent(false);
                }}
                className={`py-2 font-medium ${mode === "signup" ? "bg-obsidian text-ivory" : "text-muted-foreground"}`}
              >
                {lang === "ru" ? "Регистрация" : lang === "en" ? "Sign Up" : "Ro'yxatdan o'tish"}
              </button>
            </div>

            {confirmSent ? (
              <div className="mt-6 border border-gold/50 bg-ivory p-4 text-sm text-foreground">
                Confirmation link sent to <strong>{email}</strong>. Please open your inbox to confirm your account, then sign in.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="text-xs uppercase tracking-wider text-muted-foreground">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full border border-border bg-ivory px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-muted-foreground">
                    {lang === "ru" ? "Пароль" : lang === "en" ? "Password" : "Parol"}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1 w-full border border-border bg-ivory px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="store-btn-primary w-full py-3 text-xs font-semibold tracking-[0.2em] uppercase disabled:opacity-50"
                >
                  {busy ? "..." : mode === "signin" ? "Sign In" : "Create Account"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section-ivory pb-24 pt-10 sm:py-16">
      <div className="store-container px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gold">MEGA SILVER · ACCOUNT</p>
            <h1 className="mt-1 font-editorial text-3xl text-foreground">{userEmail}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {roleLevel && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian"
              >
                <ShieldCheck className="h-4 w-4" />
                Owner Control Center ({roleLevel})
              </Link>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 border border-border px-4 py-2.5 text-xs uppercase tracking-wider text-foreground hover:border-obsidian"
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
            <div className="mt-4 border border-border bg-card p-8 text-center text-sm text-muted-foreground">
              <p>No orders linked to this account yet.</p>
              <Link
                to="/catalog"
                className="store-btn-primary mt-4 inline-block px-5 py-2.5 text-xs uppercase tracking-wider"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="store-card border border-border bg-card p-5 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                    <div>
                      <p className="font-editorial text-xl text-foreground">{order.order_number}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs uppercase">
                      <span className="border border-border bg-ivory px-2.5 py-1">{order.status}</span>
                      <span className="border border-gold/50 bg-gold/10 px-2.5 py-1">
                        {order.payment_method} · {order.payment_status}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1 text-xs">
                    {order.items.map((it) => (
                      <p key={it.id}>
                        • {it.product_name_uz} × {it.quantity} — {formatUZS(it.line_total_uzs, lang)}
                      </p>
                    ))}
                    {order.estimated_delivery_at && (
                      <p className="pt-1 text-muted-foreground">
                        Estimated delivery: {new Date(order.estimated_delivery_at).toLocaleString()}
                      </p>
                    )}
                    <p className="pt-2 font-semibold text-foreground">
                      Total: {formatUZS(order.total_uzs, lang)}
                    </p>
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