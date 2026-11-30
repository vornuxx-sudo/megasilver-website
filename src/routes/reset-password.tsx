import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Parolni tiklash | Mega Silver 925" },
      { name: "description", content: "Reset your Mega Silver admin password." },
      { property: "og:title", content: "Parolni tiklash | Mega Silver 925" },
      { property: "og:description", content: "Reset your Mega Silver admin password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [isRecovery, setIsRecovery] = useState(false);

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) {
      setIsRecovery(true);
    }
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setIsRecovery(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Kamida 6 ta belgi kiriting");
      return;
    }
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Parol yangilandi");
    void navigate({ to: "/admin" });
  };

  return (
    <div className="section-ivory flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md border border-border bg-card p-8">
        <h1 className="font-editorial text-3xl text-foreground">Yangi parol o'rnatish</h1>
        {!isRecovery ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Parolni tiklash havolasi orqali kiring.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Yangi parol"
              className="w-full border border-border bg-background px-3.5 py-3 text-sm text-foreground"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-obsidian py-3 text-xs font-semibold tracking-[0.18em] uppercase text-ivory"
            >
              {saving ? "Saqlanmoqda..." : "Saqlash"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}