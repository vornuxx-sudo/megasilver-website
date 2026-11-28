# Megasilver

# MEGA SILVER | SEREBRO 925 — COMPLETE LUXURY E-COMMERCE PLATFORM

## YOUR MISSION

Build a complete, premium, production-minded jewelry e-commerce platform for my brand:

**Mega Silver | SEREBRO 925**

The platform must have TWO equally important shopping experiences:

1. A premium, fully responsive Web Storefront.
2. A fully functional Telegram Mini App (TMA).

Both experiences must use ONE shared backend, ONE product catalog, ONE inventory system, ONE order management system, and ONE administration dashboard.

This is not a simple landing page or UI prototype. Build a complete shopping experience with a distinctive luxury identity, working functionality, secure architecture, and excellent performance.

Do not stop after building the homepage.

---

# PHASE 0 — INSPECT BEFORE BUILDING

Before changing any code:

1. Inspect the entire existing project structure.
2. Identify the framework, installed dependencies, existing components, and current implementation.
3. Check available Claude Code skills and identify the exact installed skill names.
4. Explicitly invoke the relevant installed skills for:
   - GSAP animation development.
   - Lenis smooth scrolling.
   - React Bits components and animation patterns.
5. Do not invoke unrelated skills.
6. Inspect my local React Bits repository:

   `Downloads\react-bits-main`

7. Find and inspect the actual implementations of:
   - SpotlightCard
   - ShinyText
   - SplitText

8. Check whether the components are compatible with the current React version and project architecture.
9. Reuse existing working code whenever appropriate.
10. Check package versions and avoid installing duplicate dependencies.

Install and configure the required packages:

- gsap
- lenis
- @twa-dev/sdk

Use the actual React Bits components from my local repository where practical. If unavailable or incompatible, use the appropriate registry or implement a compatible alternative.

Do not blindly overwrite existing files.

Before implementation, create a short architecture plan and then proceed with the actual build. Do not wait for unnecessary approval between development phases.

---

# PHASE 1 — TECHNOLOGY STACK

Use:

- Vite
- React
- TypeScript
- Tailwind CSS
- GSAP
- GSAP ScrollTrigger
- Lenis
- React Bits
- Telegram Web App SDK
- Supabase
- React Router
- Lucide icons

Use clean, reusable components and a maintainable architecture.

Recommended structure:

- storefront/
- components/
- pages/
- product/
- cart/
- checkout/
- admin/
- telegram/
- hooks/
- lib/
- services/
- locales/
- supabase/
- assets/

Use TypeScript properly. Avoid unnecessary dependencies and oversized components.

---

# PHASE 2 — LUXURY BRAND IDENTITY

## Brand information

Brand: Mega Silver | SEREBRO 925

Business location: Samarkand, Uzbekistan.

Phone: +998 97 612 77 72

Instagram: @mega_silver_uz

Currency: Uzbekistani so'm (UZS).

Languages:
- Uzbek (default).
- Russian.

The brand specializes in 925 sterling silver and gold-tone jewelry.

## Visual direction

Create an internationally competitive luxury jewelry aesthetic.

The website should feel like a premium jewelry boutique, not a generic e-commerce template.

Color palette:

- Obsidian black: #0A0A0C
- Deep charcoal: #151518
- Warm ivory: #F7F5F0
- Champagne gold: #C6A66B
- Sterling silver: #D9DDE2
- Muted grey: #929292

Typography:

- Elegant editorial serif for headlines.
- Modern sans-serif for product information and interface elements.
- Excellent typography hierarchy.
- Generous spacing.
- Refined font weights.

Design principles:

- Large, beautiful jewelry photography.
- Editorial compositions.
- Minimal borders.
- Sophisticated negative space.
- Carefully balanced black and ivory sections.
- Restrained metallic accents.
- Premium hover states.
- Consistent visual rhythm.

Do not make every section black and gold.

Alternate dark editorial sections with elegant ivory product sections.

Avoid:
- Excessive glassmorphism.
- Cheap-looking gold gradients.
- Overused glowing effects.
- Excessive rounded cards.
- Generic AI-generated layouts.
- Unnecessary animations.
- Cluttered interfaces.

The design must feel intentional and professionally art-directed.

---

# PHASE 3 — TWO COMPLETE SHOPPING EXPERIENCES

## A. WEB STOREFRONT

Build a fully functional desktop and mobile website.

Desktop:

- Maximum content width around 1280px.
- Premium centered boutique layout.
- Three-to-four-column product grid.
- Elegant desktop navigation.
- Large editorial hero.
- Side-by-side product detail layout.
- Sticky shopping cart drawer.
- Full mouse and keyboard support.

Mobile:

- Responsive single-hand shopping experience.
- Two-column product grid.
- Compact navigation.
- Bottom navigation.
- Mobile cart access.
- Full-screen product gallery.
- Bottom-sheet product details.
- Proper safe-area handling.

The regular website must work independently of Telegram.

## B. TELEGRAM MINI APP

Use @twa-dev/sdk.

Implement:

- Safe Telegram WebApp initialization.
- ready().
- expand().
- Telegram theme adaptation where appropriate.
- Telegram viewport and safe-area handling.
- BackButton integration.
- MainButton integration where useful.
- HapticFeedback on supported mobile interactions.
- Telegram user information where available.
- Proper browser fallback.

The Mini App must work on:

- Telegram iOS.
- Telegram Android.
- Telegram Desktop.
- Regular desktop browsers.
- Mobile browsers.

Do not assume Telegram user information exists in a normal browser.

Do not trust client-provided Telegram user data as authentication.

Validate Telegram initData on the backend before using Telegram identity for authenticated operations.

Both interfaces must share the same underlying commerce functionality.

---

# PHASE 4 — HOMEPAGE EXPERIENCE

Create an impressive luxury homepage.

Suggested structure:

1. Premium announcement bar.
2. Elegant brand navigation.
3. Cinematic hero section.
4. Featured collections.
5. New Arrivals.
6. Best Sellers.
7. Editorial jewelry photography.
8. Why Choose Mega Silver.
9. 925 Sterling Silver authenticity information.
10. Jewelry care section.
11. Old Silver Exchange information.
12. Customer testimonials, only when genuine reviews are supplied.
13. Instagram gallery.
14. Premium footer.

Hero section:

Use beautiful jewelry photography, elegant typography, and restrained animation.

Possible headline:

"Timeless Beauty. Crafted to Last."

Supporting text:

"Discover the elegance of 925 sterling silver."

Primary action:

"Explore Collection"

Do not invent brand history, manufacturing claims, customer reviews, or certifications.

---

# PHASE 5 — PRODUCT CATALOG

Create these categories:

- Hammasi — All.
- Uzuklar — Rings.
- Brasletlar — Bracelets.
- Sirg'alar — Earrings.
- Komplektlar — Sets.
- Zanjirlar — Chains.
- Sovg'a qutilari — Gift Boxes.

Product information:

- Product name in Uzbek.
- Product name in Russian.
- Description in both languages.
- Product images.
- Price in UZS.
- Original price where applicable.
- Category.
- Metal type.
- Weight in grams.
- Available sizes.
- Stock quantity.
- Availability.
- Product badges.
- Product creation date.
- Product identifier.

Metal types must distinguish between:

- 925 Sterling Silver.
- Gold-tone 925 Silver.
- Gold-plated 925 Silver.

Do not automatically claim gold plating when the product is only described as gold-tone.

Product badges:

- 925 Serebro.
- Oltin rang.
- Yangi.
- Sotuvda.
- Chegirma.

Product details:

- Multi-image gallery.
- Image zoom.
- Swipeable photography.
- Product specifications.
- Weight.
- Available sizes.
- Hallmark information when verified.
- Product care instructions.
- Related products.
- Matching collections.
- Old Silver Exchange information where applicable.

Ring size options: 16–19.

Bracelet size options: 17cm–21cm.

Make available sizes configurable per product rather than hardcoding them globally.

---

# PHASE 6 — SEARCH, FILTERING & DISCOVERY

Implement:

- Instant product search.
- Category filtering.
- Metal-type filtering.
- Price-range filtering.
- Size filtering.
- Stock availability filtering.
- Newest sorting.
- Price ascending.
- Price descending.
- Popular products sorting where actual popularity data exists.
- Wishlist.
- Recently viewed products.
- Related products.

Make search and filtering work in both Uzbek and Russian.

Persist favorites and cart appropriately.

---

# PHASE 7 — SHOPPING CART

Build a fully functional cart.

Requirements:

- Add to cart.
- Remove products.
- Increase quantity.
- Decrease quantity.
- Select product sizes.
- Display product images.
- Display selected variants.
- Calculate subtotals.
- Calculate discounts.
- Calculate final total.
- Promo code support.
- Empty-cart experience.
- Persistent cart.

Display prices using Uzbekistani so'm.

Example:

850,000 so'm

Use consistent number formatting.

Validate stock availability before confirming orders.

Prevent overselling through server-side inventory validation.

---

# PHASE 8 — UZBEKISTAN CHECKOUT & DELIVERY

Build a premium, easy-to-use checkout.

Customer information:

- Full name.
- Phone number.
- Optional Telegram username.
- Delivery destination.
- Delivery address.
- Additional instructions.

Validate Uzbek phone numbers.

Use +998 as the country prefix.

## Delivery destinations

Build a configurable selector containing:

- Samarkand Region.
- Bukhara Region.
- Jizzakh Region.
- Kashkadarya Region.
- Navoi Region.
- Namangan Region.
- Andijan Region.
- Fergana Region.
- Surkhandarya Region.
- Syrdarya Region.
- Tashkent Region.
- Khorezm Region.
- Republic of Karakalpakstan.
- Tashkent City.

Treat Samarkand city as a separate selectable destination within Samarkand Region.

Allow different delivery methods:

- Samarkand city courier.
- Samarkand pickup.
- Regional delivery.

Make delivery fees and estimates configurable through the admin dashboard.

Do not invent delivery prices or delivery guarantees.

## Payment methods

Allow customers to select:

- Naqd — Cash.
- Click.
- Payme.

Initially, payment methods may be recorded as customer preferences pending confirmation.

Do not simulate successful payments.

Actual Click and Payme integrations must use their official payment APIs, server-side verification, and payment callbacks before being considered complete.

## Order confirmation

After successfully creating an order:

- Generate a unique order number.
- Save the order in Supabase.
- Display the confirmation screen.
- Display order details.
- Display selected delivery method.
- Display payment preference.
- Provide Telegram contact options.

Prevent duplicate order submissions.

---

# PHASE 9 — TELEGRAM BOT ORDER MANAGEMENT

Implement a proper backend-connected Telegram bot workflow.

When an order is placed:

1. Validate the checkout data.
2. Validate stock.
3. Create the order in the database.
4. Generate an order number.
5. Notify the administrator through the Telegram bot.
6. Display the confirmation to the customer.

Administrator notification should include:

- Order number.
- Customer name.
- Customer phone.
- Telegram username if available.
- Product names.
- Product quantities.
- Selected sizes.
- Order subtotal.
- Discount.
- Final total.
- Delivery region.
- Delivery address.
- Payment preference.
- Order creation time.

Use environment variables for bot tokens and administrator chat IDs.

Do not expose bot credentials in frontend code.

Provide a browser fallback using a properly encoded Telegram contact/deep link.

Do not claim a private Telegram message has been sent unless the backend actually sends it.

---

# PHASE 10 — SHARED SUPABASE BACKEND

Supabase must be the shared source of truth for both storefronts.

Create appropriate tables for:

- products
- product_images
- categories
- product_variants
- inventory
- orders
- order_items
- customers
- promotions
- admin_users
- store_settings

Implement:

- Database migrations.
- Appropriate indexes.
- Row Level Security.
- Secure authentication.
- Protected administrative operations.
- Product storage.
- Order persistence.
- Inventory validation.
- Order status updates.

Use Supabase Storage for product photography.

Use server-side functions or secure backend endpoints for sensitive operations.

Never expose service-role keys or private secrets.

Create an .env.example file documenting the required environment variables.

If credentials are unavailable, build the complete integration structure and clearly document what needs configuring. Do not pretend external services are connected.

Local storage may be used for temporary cart and preference persistence, not as the production database.

---

# PHASE 11 — ADMIN DASHBOARD

Create a premium responsive administration dashboard at:

/admin

It must work on smartphones and desktop computers.

Protect it with proper server-side authentication.

Do not use a hardcoded frontend PIN as the only security mechanism.

## Dashboard overview

Display:

- Total orders.
- New orders.
- Confirmed orders.
- Delivered orders.
- Total products.
- Products out of stock.
- Sales totals based on actual recorded orders.

## Product management

Allow me to:

- Add products.
- Upload product images.
- Paste image URLs.
- Add Uzbek and Russian titles.
- Add descriptions.
- Set prices.
- Set discounted prices.
- Set weight.
- Select metal type.
- Configure available sizes.
- Select categories.
- Set stock quantities.
- Toggle availability.
- Edit products.
- Delete products.
- Reorder product photography.

Changes must immediately update both storefronts.

## Order management

Display:

- Order number.
- Customer name.
- Customer phone.
- Telegram username.
- Products.
- Sizes.
- Quantities.
- Delivery region.
- Delivery address.
- Payment preference.
- Total.
- Order date.

Order statuses:

- Yangi — New.
- Tasdiqlangan — Confirmed.
- Tayyorlanmoqda — Processing.
- Yetkazilmoqda — Shipping.
- Yetkazildi — Delivered.
- Bekor qilindi — Cancelled.

Allow authorized administrators to update order statuses.

## Promotions

Allow me to:

- Create promo codes.
- Set discount percentages.
- Set fixed discounts.
- Configure expiration dates.
- Set usage limits.
- Activate and deactivate promotions.

## Store settings

Allow configuration of:

- Brand phone number.
- Instagram URL.
- Delivery fees.
- Delivery descriptions.
- Payment options.
- Languages.
- Exchange policy information.

---

# PHASE 12 — GSAP, LENIS & REACT BITS ANIMATIONS

Use the installed animation skills and libraries thoughtfully.

## GSAP

Implement:

- Hero entrance choreography.
- Editorial text reveals.
- Product card entrance animations.
- ScrollTrigger section animations.
- Smooth modal transitions.
- Cart drawer transitions.
- Subtle image reveal animations.
- Refined hover effects.

## Lenis

Implement smooth scrolling for desktop and appropriate touch devices.

Ensure compatibility with:

- GSAP ScrollTrigger.
- React lifecycle.
- Telegram Mini App viewport.
- Native mobile gestures.

Do not interfere with native scrolling, product galleries, or bottom-sheet gestures.

Clean up animation instances and event listeners correctly.

## React Bits

Inspect and use:

- SpotlightCard.
- ShinyText.
- SplitText.

Use them selectively.

Examples:

- SpotlightCard for selected premium product features.
- ShinyText for subtle metallic editorial details.
- SplitText for the hero headline.

Do not apply animated effects to every component.

## Motion quality

Animations should feel expensive, smooth, and intentional.

Respect prefers-reduced-motion.

Avoid excessive movement, unnecessary loading delays, and animation-related performance problems.

---

# PHASE 13 — MOBILE & DESKTOP QUALITY

Test all important layouts.

Mobile:

- 320px.
- 375px.
- 390px.
- 430px.

Tablet:

- 768px.

Desktop:

- 1024px.
- 1280px.
- 1440px.
- 1920px.

Verify:

- No horizontal overflow.
- No clipped content.
- No overlapping buttons.
- Proper image sizing.
- Correct typography.
- Functional drawers.
- Functional navigation.
- Proper keyboard behavior.
- Correct Telegram safe areas.
- Usable checkout forms.

Test regular browsers and Telegram environments.

---

# PHASE 14 — SEO, ACCESSIBILITY & PERFORMANCE

Implement:

- Page titles and meta descriptions.
- Open Graph metadata.
- Product metadata where appropriate.
- Sitemap.
- robots.txt.
- Semantic HTML.
- Accessible labels.
- Keyboard navigation.
- Focus states.
- Image alt text.
- Responsive image sizes.
- Lazy loading.
- Modern image formats.
- Code splitting where appropriate.
- Error boundaries.
- Loading states.
- Empty states.
- Network error handling.

Prioritize fast loading and smooth interactions.

Do not sacrifice performance for unnecessary animation.

---

# PHASE 15 — FINAL TESTING & DELIVERY

Do not finish by simply generating files.

Actually test the application.

Run:

npm install

npm run build

Fix all build and TypeScript errors.

Test:

1. Homepage rendering.
2. Desktop and mobile navigation.
3. Uzbek/Russian language switching.
4. Product search.
5. Product filtering.
6. Product detail galleries.
7. Wishlist.
8. Add to cart.
9. Quantity changes.
10. Promo codes.
11. Checkout validation.
12. Order creation.
13. Inventory updates.
14. Telegram browser fallback.
15. Telegram Mini App initialization.
16. Admin authentication.
17. Product creation and editing.
18. Order management.
19. Supabase security.
20. Responsive layouts.

Do not leave broken buttons or fake functionality.

If an external service cannot be connected because credentials are missing, clearly identify it and provide setup instructions.

## Development server

Launch the local development server.

Provide:

- Local PC testing URL.
- LAN testing URL for mobile.
- Instructions for testing on a phone connected to the same network.
- Any necessary Telegram BotFather configuration.
- Required Supabase environment variables.
- Deployment instructions.

Keep the development server running when the environment supports it.

## FINAL ACCEPTANCE CRITERIA

The project is complete only when:

- The Web Storefront works.
- The Telegram Mini App works.
- Both use the same backend.
- Both display the same product catalog.
- Orders are stored centrally.
- Inventory is shared.
- The admin dashboard works.
- Mobile and desktop layouts work.
- The design feels genuinely premium.
- The production build succeeds.
- Remaining external configuration requirements are documented.

**Most importantly: Build a real luxury jewelry commerce platform, not just an impressive-looking frontend.**

Make sensible implementation decisions independently, preserve working code, and prioritize a polished, reliable final product.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://megasilver.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f5a2e79f-c5ed-40e5-80df-14ed4f32a1eb).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
