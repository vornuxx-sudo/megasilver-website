import type { BuilderCodeOverrides, SiteTheme } from "./types";
import { DEFAULT_THEME } from "./cms-defaults";

const HEADING_SCALE_MAP: Record<NonNullable<SiteTheme["headingScale"]>, string> = {
  compact: "0.9",
  standard: "1",
  grand: "1.12",
};

const SHADOW_MAP: Record<NonNullable<SiteTheme["cardShadow"]>, string> = {
  none: "none",
  subtle: "0 6px 20px rgba(10, 10, 12, 0.06)",
  elevated: "0 14px 36px rgba(10, 10, 12, 0.14)",
};

const SPACING_MAP: Record<NonNullable<SiteTheme["sectionSpacing"]>, string> = {
  compact: "3.5rem",
  standard: "5rem",
  generous: "7rem",
};

const LETTER_SPACING_MAP: Record<NonNullable<SiteTheme["letterSpacing"]>, string> = {
  tight: "-0.015em",
  normal: "0em",
  wide: "0.04em",
};

export const AVAILABLE_HEADING_FONTS = [
  "Cormorant Garamond",
  "Playfair Display",
  "Cinzel",
  "Bodoni Moda",
] as const;

export const AVAILABLE_BODY_FONTS = [
  "Manrope",
  "DM Sans",
  "Montserrat",
  "Lato",
] as const;

export function applyStoreTheme(themeInput?: Partial<SiteTheme> | null) {
  if (typeof document === "undefined") return;
  const theme: Required<SiteTheme> = { ...DEFAULT_THEME, ...(themeInput ?? {}) };
  const root = document.documentElement;

  root.style.setProperty("--obsidian", theme.obsidian);
  root.style.setProperty("--charcoal", theme.charcoal);
  root.style.setProperty("--ivory", theme.ivory);
  root.style.setProperty("--background", theme.ivory);
  root.style.setProperty("--card", theme.cardBg);
  root.style.setProperty("--gold", theme.gold);
  root.style.setProperty("--accent", theme.gold);
  root.style.setProperty("--foreground", theme.textPrimary);
  root.style.setProperty("--card-foreground", theme.textPrimary);
  root.style.setProperty("--muted-foreground", theme.textSecondary);
  root.style.setProperty("--border", theme.borderColor);
  root.style.setProperty("--input", theme.borderColor);
  root.style.setProperty("--primary", theme.buttonBg);
  root.style.setProperty("--primary-foreground", theme.buttonText);
  root.style.setProperty("--btn-bg", theme.buttonBg);
  root.style.setProperty("--btn-text", theme.buttonText);
  root.style.setProperty("--btn-hover", theme.buttonHover);
  root.style.setProperty("--font-serif", `"${theme.headingFont}", Georgia, serif`);
  root.style.setProperty("--font-sans", `"${theme.bodyFont}", -apple-system, sans-serif`);
  root.style.setProperty("--heading-scale", HEADING_SCALE_MAP[theme.headingScale]);
  root.style.setProperty("--body-size", theme.bodySize);
  root.style.setProperty("--heading-weight", theme.headingWeight);
  root.style.setProperty("--radius", theme.borderRadius);
  root.style.setProperty("--card-shadow", SHADOW_MAP[theme.cardShadow]);
  root.style.setProperty("--section-py", SPACING_MAP[theme.sectionSpacing]);
  root.style.setProperty("--container-max", theme.containerWidth);
  root.style.setProperty("--letter-spacing", LETTER_SPACING_MAP[theme.letterSpacing ?? "normal"]);
  root.dataset["animations"] = theme.animationsEnabled === false ? "off" : "on";
}

export function validateCustomCss(css: string): { valid: boolean; error?: string } {
  if (css.length > 50_000) {
    return { valid: false, error: "Custom CSS exceeds 50KB limit." };
  }
  const forbidden = [
    /<\/?script/i,
    /javascript\s*:/i,
    /expression\s*\(/i,
    /@import\s+url\s*\(/i,
    /behavior\s*:/i,
    /-moz-binding/i,
  ];
  for (const pattern of forbidden) {
    if (pattern.test(css)) {
      return { valid: false, error: "Unsafe directive detected in CSS (scripts, @import url, or legacy expressions are blocked)." };
    }
  }
  let depth = 0;
  for (const ch of css) {
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth < 0) return { valid: false, error: "Unmatched closing brace '}' in CSS." };
    }
  }
  if (depth !== 0) {
    return { valid: false, error: "Unclosed brace '{' in CSS." };
  }
  return { valid: true };
}

export function applyCustomCss(code?: BuilderCodeOverrides | null) {
  if (typeof document === "undefined") return;
  const id = "mega-silver-custom-css";
  let styleEl = document.getElementById(id) as HTMLStyleElement | null;
  const combined = [code?.globalCss ?? "", code?.responsiveCss ?? "", code?.animationsCss ?? ""]
    .filter(Boolean)
    .join("\n\n");
  const check = validateCustomCss(combined);
  if (!check.valid) return;
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = id;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = combined;
}