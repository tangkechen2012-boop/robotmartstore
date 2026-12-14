# Preview QA report (preview only, not published)

- Base SHA: a26402ab1aaf07fa8a7b68c498e17213585cc0e2
- Head SHA: see the commit that adds this file
- Preview: https://id-preview-6--0e2a8f2f-2b8f-41ae-a30d-b68271c6b1e3.lovable.app
- Checked against the local SSR dev server (http://localhost:8080) with Python requests (no redirects followed) and headless Chromium.

## Changed files
- src/pages/AboutPage.tsx: removed the placeholder "testimonials will appear here" note; removed Noetix (no longer in the catalog) from the sourcing sentence.
- src/test/storefront-copy.test.ts: regression test for the above.
- QA-PREVIEW-REPORT.md: this report.

## Commands and results
- `bunx vitest run`: 12 files, 97 passed, 0 failed
- `bunx tsgo -b --noEmit`: exit 0, no errors
- `bun run build`: exit 0; prebuild sitemap step "sitemap.xml written (74 entries)" (regenerated file restored; URL set identical)

## Sitemap
- Static public/sitemap.xml: 74 URLs. Freshly generated: 74 URLs, identical URL set. /sitemap.xml serves 200 text/xml.
- All 74 URLs: HTTP 200 with a self-referencing https://www.robotmart.store canonical. No hidden/merged used handles, no /request-quote, no ?condition URLs.

## Redirects
- 7 hidden standalone handles x /product/, /products/, /collections/ (21 URLs): all 302 to /products/pre-owned.
- /request-quote: 302 to /products.
- 7 merged legacy handles: all 301 to /product/<parent>?condition=used, and each target has New + Used Offers:
  G1 EDU U1 39900/21900, G1 EDU U2 49900/27900, G1 Basic 23900/12990, Go2 Pro 2800/2199, R1 EDU U1 16900/10400, R1 EDU U2 19900/15300, H2 46900/34348.
- 4 legacy /collections/<singular> aliases: 302 to humanoid-robots, quadruped-robots, robot-accessories (x2). Unknown /collections/nope and /product/unitree-g1: 404, noindex, follow, no canonical.

## Destinations
- View all targets (/products/humanoid-robots, /quadruped-robots, /robot-accessories, /products): 200 with the correct H1.
- 14 brand links (/products?q=<vendor>): all 200, card counts match the Brands page counts.
- Policies (/policies/refund-policy, shipping-policy, privacy-policy, terms-of-service, contact-information, legal-notice, /terms, /privacy, /support): all 200 with the correct title and H1.

## Commerce (browser)
- Go2 Pro: New $2,800.00 -> Used $2,199.00 (URL gets ?condition=used) -> New $2,800.00.
- DM-Tac W: Large $3,500 / Medium $3,200 / Small $2,900 follow the size buttons.
- Card -> cart: Pre-Owned card Go2 Used $2199.00 added; DM-Tac Medium added from the product page. Cart showed "Used $2199.00" and "Medium $3200.00", total $5399.00.
- Checkout handoff: the button opened https://robotmart.store/cart/c/...&channel=online_store (Shopify cart permalink on the store's own apex domain). The request was intercepted and aborted; no details entered, no order placed.

## Copy scan
- All 74 sitemap pages plus /brands, /terms, /privacy and policy pages: visible HTML, title, description, OG/Twitter tags and JSON-LD scanned for warranty, quote/RFQ, DDP, tariff/duties/import charges, business-day SLAs, testimonials, Lorem/TODO/placeholder text, Default Title, internal tags (Has_Used_Variant, Condition_Used), "Shopify Admin", "Edit with Lovable" and Chinese characters.
- Every collapsible section opened one by one on /, /faq (9), /support (3), both buying guides (2 and 4) and the homepage FAQ (7): no hits.
- App-owned copy: clean after the About fix.

## Assets and badge
- /lovable-uploads/723ffb1f-...png (header logo): 200 image/png; both files in public/lovable-uploads intact.
- "Edit with Lovable" badge: setting is hidden (hide_badge: true); no badge markup in page HTML.

## Blockers (not fixed here; need owner action or a decision)
1. Shopify-managed policy bodies still contain prohibited wording (they come from Shopify Admin and are not overridden):
   - Terms of Service (also /terms): "tariffs", "Quotes and Special Orders", "Quote-based products", "warranty".
   - Refund Policy: "supplier warranty support", "return, warranty, cancellation".
   - Shipping Policy: "Quote-Based and Special-Order Products", "freight quotes".
2. Checkout hands off to robotmart.store (apex), not www. This is Shopify's configured checkout domain; confirm it is the approved domain.
3. FAQ shipping answer says batteries ship "via certified carriers"; left unchanged under the earlier instruction not to edit Shipping & Lead Time answers. Confirm or reword.
4. Live published site was not checked; nothing was published.
