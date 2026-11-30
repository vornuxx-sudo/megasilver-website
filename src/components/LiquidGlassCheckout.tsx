import type { ReactNode } from "react";

import { LockKeyhole } from "lucide-react";
import type { Language } from "@/lib/types";

import { siteConfig } from "@/config/siteConfig";

export function LiquidCheckoutShell({
  children,
}: {
  children: ReactNode;
  lang: Language;
  defaultTheme?: "dark" | "light";
}) {
  // Day/night now follows the site-wide switch in the header.
  return (
    <div className="liquid-checkout">
      <div className="liquid-utility">
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <LockKeyhole className="size-3.5" />
          {siteConfig.brand.name} · {siteConfig.brand.hallmark}
        </span>
      </div>
      {children}
    </div>
  );
}
