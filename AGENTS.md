<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Storefront header and footer share the uploaded logo asset as their fallback and honor the builder's logo override so branding remains owner-editable.

- The reference-inspired storefront reuses CMS sections, shared product cards and existing account/checkout flows; presentation must not invent promotions or bypass payment review.
- The welcome dialog sends visitors to the existing account flow rather than collecting unconnected newsletter emails; section settings provide owner-editable imagery and copy.
- The homepage uses lightweight GPU-accelerated GSAP photographic scroll animations (`useCinematicScroll`) with direct 1:1 native scroll tracking on touch devices and smooth Lenis scrolling on desktop, avoiding heavy frame-sequence canvas atlases.
- Only an explicit same-origin owner draft message enables builder selection mode; ordinary iframe previews must retain storefront scrolling and navigation.
- Shared storefront icon navigation uses a route-controlled bottom LimelightNav dock with existing links and cart actions; semantic store tokens keep it themed, and safe-area spacing prevents content obstruction.
- Liquid checkout is a scoped, theme-token presentation layer over existing order submission and receipt review; its interactive card shows merchant transfer details, never card credentials or simulated payment success.
- Keep storefront section rendering as a small dispatcher to dedicated components; shared builder selection and CMS helpers belong in section-context, avoiding duplicated editor behavior.
- Keep the contact footer under src/components/footer, with panel and magnetic-button motion in dedicated files; this keeps external editing consistent with the storefront component structure.
- Source-editable brand/theme/copy defaults and active animation physics live in src/config/siteConfig.ts; runtime admin CMS and catalog data override defaults, and live prices/stock must never be duplicated as static configuration.
