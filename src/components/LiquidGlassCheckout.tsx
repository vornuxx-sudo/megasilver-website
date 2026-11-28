import { useState, type ReactNode } from "react";

import { LockKeyhole, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Language } from "@/lib/types";

import { LIQUID_COPY, siteConfig } from "@/config/siteConfig";

export function LiquidCheckoutShell({
  children,
  lang,
  defaultTheme = "dark",
}: {
  children: ReactNode;
  lang: Language;
  defaultTheme?: "dark" | "light";
}) {
  const [light, setLight] = useState(defaultTheme === "light");
  return (
    <div className={`liquid-checkout ${light ? "liquid-light" : ""}`}>
      <div className="liquid-utility">
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <LockKeyhole className="size-3.5" />
          {siteConfig.brand.name} · {siteConfig.brand.hallmark}
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label={LIQUID_COPY[lang].theme}
          title={light ? "Dark" : "Light"}
          onClick={() => setLight(!light)}
        >
          {light ? <Moon /> : <Sun />}
        </Button>
      </div>
      {children}
    </div>
  );
}
