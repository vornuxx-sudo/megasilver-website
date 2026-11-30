# Mega Silver — Owner Control Center Roadmap

- [x] Database schema: `admin_members` (Owner/Admin/Developer RBAC), `admin_activity_logs`, `site_versions`, `auth_rate_limits`, `store_settings` draft/themes/payment_details, `orders` user_id/receipts/ETA, private `payment-receipts` bucket, and Click transfer code (`50510053331244194954`).
- [x] Types, theme tokens, presets & CMS defaults (`src/lib/types.ts`, `src/lib/cms-defaults.ts`, `src/lib/theme-engine.ts`, `src/routes/__root.tsx`, `src/styles.css`).
- [x] Server functions: RBAC enforcement, rate-limited auth check, reauthentication verification, draft/publish/discard/version-restore, category editing, order receipt review/ETA/fee updates, customer order history, staff permission management, and activity logs (`src/lib/admin.functions.ts`, `src/lib/store.functions.ts`, `src/routes/api/public/receipt.ts`).
- [x] Storefront integration: live CSS theme engine (colors, fonts, sizes, weights, radius, shadows, spacing, container width), section show/hide/reorder, editable nav/footer/content, Click payment deep-link + transfer code copy + receipt upload in `/checkout`, and customer `/account` sign-in/sign-up + order history in `Header`.
- [x] Owner Control Center UI (`/admin`): Overview, Visual Design Studio (all global tokens + Dark/Light/Custom themes + live Desktop/Mobile iframe preview + Save Draft / Preview / Publish / Discard / Version History), Content & Sections CMS, Products, Orders & Customers (search/filter/receipt inspect/approve/reject/ETA/fee/history), Store Settings, Staff & Permissions (Owner-only with reauthentication), Activity Logs, Developer Tools.
- [x] Tests, build verification, live browser verification (auth, owner control center, design studio live preview, draft/discard, Click settings, unauthorized customer access block), and cleanup.
- [x] Fix secondary phone number (`+998 90 464 77 72`) and wire footer links to store settings.
- [x] Shopify-style Store Builder in `/admin` (Visual Editor, Theme Customizer, Page Builder + `/p/$slug`, Media Library, Validated Code Editor, Mobile Builder, Version History).
- [x] Checkout & Order Security fixes:
  - [x] Require signed-in customer account to submit checkout orders (UI + server enforcement)
  - [x] Change checkout flow from "Order Confirmed" to "Order Request — Pending Payment & Size Verification" (only confirmed after owner reviews receipt & size availability)
  - [x] Surface Click transfer code (`50510053331244194954`) + "Open Click App" button directly in checkout and require receipt upload for Click/Payme verification
  - [x] Fix Telegram manager handle to `@BEKZOD_DJUMAYEV` (`https://t.me/BEKZOD_DJUMAYEV`) across DB & code
  - [x] Tighten checkout name & address validation
- [x] Add the uploaded logo to the desktop/mobile store header and footer, preserving the admin logo override, and replace the browser favicon.
## Missoma-inspired storefront redesign
- [x] Match reference navigation, campaign layout, product rows, category photography, and footer while retaining Mega Silver branding and editable content.
- [x] Add a dismissible welcome/sign-up window using the existing account flow; no sign-up discount.
- [x] Verify category navigation, wishlist, account link, cart, and desktop/mobile layouts; preserve payment safeguards.

## Cinematic scrolling storefront
- [x] Replace retail campaign with scroll-linked jewelry imagery and sweeping collection photography using existing editable sections.
- [x] Verify desktop/mobile scrolling, reduced motion, navigation, and cart; keep checkout unchanged.
- [x] Fix framed-preview motion, add a scroll-following jewelry object with owner-editable imagery, and improve text visibility.
- [x] Remove the rejected floating ring and its editor control; soften image zooms, drift, and text movement using the uploaded motion reference.

## Camera-move reference
- [x] Add the supplied film sequence with timed close-ups, product panels, chapter rail, and wide-shot rewind.
- [x] Preserve Mega Silver branding, editable imagery/copy, actual catalog prices, cart, and checkout.
- [x] Verify the full camera sequence and shopping at 390, 768, 1280, and 1920 pixels and reduced motion.

## Scroll quality refinement
- [x] Remove missing-frame jumps, synchronize film and panels, and stabilize framing during scrolling.
- [x] Improve frame rendering, shorten the pinned sequence, and replace the rapid rewind with a calm ending.
- [x] Verify slow/fast/reverse scrolling, mobile layout, reduced motion, and the cart.

## Clean contact footer reference
- [x] Rebuild the shared footer as a split editorial contact section with lightweight moving light, fitted SVG lettering, and real Mega Silver contact links.
- [x] Verify owner-editable content, Telegram/phone/navigation actions, desktop/mobile layouts, reduced motion, and preview health.

## Limelight navigation
- [x] Integrate the uploaded icon navigation with existing storefront pages, editable captions, logo and cart.
- [x] Verify navigation, spotlight, cart and desktop/mobile layout.

## Bottom navigation colors
- [x] Match the icon menu to the storefront palette and move it from the header to the bottom of the screen.
- [x] Verify bottom placement, shopping actions and mobile layout.

## Liquid glass checkout
- [x] Apply dark/light glass styling, an interactive liquid payment card and animated request button to the existing checkout.
- [x] Preserve actual payment methods, account requirement and pending owner review; do not collect card credentials or simulate payment approval.
- [x] Verify signed-in checkout, mobile layout, interactions and reduced motion.
- [x] Separate major storefront sections and checkout animations into dedicated components, centralize editable defaults and animation settings in `src/config/siteConfig.ts`, and add `ARCHITECTURE.md` for Claude Code.
- [x] Review the additional uploaded checkout brief and incorporate compatible requirements without weakening payment review.

## Claude Code modularization audit
- [x] Move the remaining footer section and its panel animation into dedicated files under `src/components/`.
- [x] Centralize remaining footer motion settings and refresh the architecture editing guide.
- [x] Run regression tests and verify the storefront footer after the file moves.
