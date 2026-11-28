# Mega Silver architecture

## Stack and packages

- TanStack Start v1 (1.168.61) and TanStack Router (1.170.42): React 19, TypeScript 5.8 and Vite 8, server rendering and file routes. Keep this bootstrap; do not introduce React Router or an App.tsx page switcher.
- Tailwind CSS v4 and shadcn/Radix UI: semantic tokens in `src/styles.css`, reusable controls under `src/components/ui/`.
- TanStack Query: cached storefront loaders and shared catalog reads.
- Lovable Cloud: shared catalog, inventory, orders, authentication, media and owner-editable content.
- GSAP/ScrollTrigger: photographic storefront scroll motion. Lenis: desktop-only smooth scrolling; touch devices use native scrolling.
- Framer Motion: liquid checkout springs, ripples, card flip and shared input focus outline.
- Telegram Web App SDK (`@twa-dev/sdk`): Mini App context and haptics.
- Sonner: notifications. Lucide React: icons. Vitest and Testing Library: tests.
- `package.json` and `bun.lock` contain the complete installed package/version inventory.

## Central editing entry point

`src/config/siteConfig.ts` contains:

- `DEFAULT_THEME`, built-in theme presets and `siteConfig.theme`: source-editable brand color/font defaults.
- `DEFAULT_SITE_CONTENT`: trilingual brand copy, contacts, FAQ, section defaults and payment defaults.
- `translations`, `FOOTER_COPY`, `LIQUID_COPY`: storefront captions and checkout labels.
- `SITE_ANIMATION`: scroll, navigation spotlight, footer reveal/magnetic/mist motion, and liquid-card spring/tilt/wave/focus settings.

**Precedence:** saved `/admin` CMS/theme values override source defaults. `src/lib/cms-defaults.ts` retains compatibility exports and merge/localization helpers. CSS uses semantic roles, not component-level hardcoded colors; scoped glass roles are in `src/components/checkout/liquid-checkout.css`.

**Products and prices are live data, not static fixtures.** `siteConfig.products` documents the source and display defaults. Edit products, sizes, stock, prices and promotions in `/admin`; do not copy catalog rows or order totals into configuration. This preserves one backend for the web store and Telegram Mini App. No price changes are made by this refactor.

## Component hierarchy

```text
src/routes/__root.tsx
  StoreProvider / QueryClientProvider
  AppShell
    SmoothScroll
    Header (logo, language, category navigation)
      LimelightNav (fixed bottom dock)
    Outlet
      / → SectionRenderer (small section dispatcher)
        Hero
        HorizontalShowcase
        ProductShowcase → ProductCard
        EditorialStory
        WhyChoose → SpotlightCard
        AuthenticityCare
        InstagramGallery
        FaqSection
        LocationContact
        BoutiqueBanner
      /checkout → LiquidCheckoutShell (LiquidGlassCheckout.tsx)
        CheckoutContent (existing order form and review states)
          LiquidFocusField (shared sliding focus outline)
          LiquidPaymentCard (LiquidCreditCard.tsx)
          LiquidSubmitButton (LiquidPayButton.tsx)
    Footer → footer/ContactSection
      MagneticButton
      HelloPanel → Mist / WriteToUs / Postcard
    CartDrawer / Toaster
```

Each major CMS section is under `src/components/storefront/`. `section-context.tsx` shares selection, localization, style and product-filter helpers, preserving visual builder behavior. `src/components/checkout/LiquidCheckout.tsx` is a compatibility export only, not a combined implementation.

## Animation ownership

- `src/components/motion/useCinematicScroll.ts`: scoped photographic scroll timelines.
- `src/components/motion/SmoothScroll.tsx`: desktop Lenis lifecycle.
- `src/components/ui/limelight-nav.tsx`: route-aware menu spotlight.
- `src/components/LiquidCreditCard.tsx`: pointer tilt, wave inertia, ripple and transfer-detail flip.
- `src/components/LiquidPayButton.tsx`: request processing wave and tap compression.
- `src/components/checkout/LiquidFocusField.tsx`: layout-shared focus spring.
- `src/components/footer/HelloPanel.tsx`: fitted lettering, scroll-linked panel reveal and mist lifecycle.
- `src/components/footer/MagneticButton.tsx`: pointer-following contact CTA.
- `src/components/footer/mist.ts`: low-resolution WebGL light rendering, stopped offscreen.
- `src/components/footer/useInView.ts`: shared one-time reveal observer.
- Footer CSS lives alongside its components in `src/components/footer/small-machines.css`; no frame atlases or floating ring decoration are used by the current storefront.

## Editing map for Claude Code

| Change                                                     | Source                                                                                            |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Brand defaults, translated copy, contacts, section imagery | `src/config/siteConfig.ts` (`DEFAULT_SITE_CONTENT`, `translations`, `FOOTER_COPY`, `LIQUID_COPY`) |
| Brand palette and theme presets                            | `src/config/siteConfig.ts` (`DEFAULT_THEME`, `BUILTIN_THEME_PRESETS`)                             |
| Scroll, card, focus, navigation and footer motion          | `src/config/siteConfig.ts` (`SITE_ANIMATION`)                                                     |
| Navbar and bottom dock                                     | `src/components/Header.tsx`, `src/components/ui/limelight-nav.tsx`                                |
| Homepage sections                                          | `src/components/storefront/`, one file per section                                                |
| Liquid checkout shell, card and request button             | `src/components/LiquidGlassCheckout.tsx`, `LiquidCreditCard.tsx`, `LiquidPayButton.tsx`           |
| Contact footer and panel                                   | `src/components/footer/`                                                                          |
| Actual product data, prices and available sizes            | `/admin` → shared live catalog; not static config                                                 |

Central configuration contains meaningful design defaults and exposed physics controls, not shader geometry/noise math or every CSS implementation literal. Semantic CSS tokens in `src/styles.css` and the scoped checkout/footer styles remain the place for derived color roles, gradients and shadows. Runtime owner settings take precedence over source defaults; use the owner's draft/publish workflow when changing saved content. The old camera components are legacy code, not the active homepage.

## Boundaries and safeguards

- Runtime tables, orders and business rules stay in existing `src/lib/*.functions.ts` server functions; generated clients remain in `src/integrations/` and must not be hand edited.
- Checkout collects delivery/contact details only: no card number, expiry or CVC storage. Payment stays in Click/Payme; the animated card displays merchant transfer details.
- The order button submits an **order request**, never simulated payment approval. Receipt/size verification and owner review remain required. Saved payment methods are not fabricated.
- Browser APIs are used after hydration/in effects or handlers; route metadata remains in leaf `head()` definitions.
- Only explicit same-origin owner draft messages enable visual-builder selection.

## Local workflow

Use `bun install` and `bun run dev` outside Lovable; inside Lovable the preview server is supervised. Run `bunx vitest run` for the existing rules/tests. Never commit secrets, dependencies, repository metadata or generated build output in a source export. Keep product/admin settings in Cloud rather than replacing them with local demo data.
