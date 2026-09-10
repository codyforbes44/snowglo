# Full review and mobile-first polish pass

A end-to-end review of every SnowGlo screen — visitor pages, the community wall, and the private control centre — refactoring anything that isn't comfortable on a phone first, then tablet and desktop.

## What changes for each type of visitor

**Shoppers**
- Consistent tap targets (min 44px) on every button, link and form control across shop, collection and product pages.
- Product images get correct sizing hints so phones download smaller files and pages settle without jumping.
- One shared page-section rhythm so spacing is identical from page to page.

**Community members**
- Post form and each post card reworked for narrow screens: full-width media with fixed aspect ratio so the wall doesn't jump while images load, clearer reply threads with indentation that survives small widths.
- Video posts get poster/aspect handling instead of raw full-width players.
- Clearer pending-review messaging for first-time posters.

**Jessica (admin)**
- Control centre tab bar becomes a scrollable strip with the active tab always scrolled into view, plus a compact select on very small screens.
- Every admin row (community, messages, subscribers, people, members, shop) audited for text overflow: long emails, names and URLs truncate instead of stretching the layout.
- Action button clusters wrap into a consistent bottom row on phones rather than crowding the header.
- Admin panels load only when their tab is opened, so the first paint is fast.

## Cross-cutting work

- Shared layout primitives: one `Section`, one card style, one button/input set, replacing repeated class strings so future changes stay consistent.
- Responsive rule enforcement on every multi-item row: two-column grid on mobile promoting to flex at `sm`, `min-w-0` on text containers, `shrink-0` on icons, `truncate` on single-line headings.
- Accessibility: focus-visible rings on all interactive elements, correct heading order per page, labelled form fields, live regions for submit results, drawer/menu focus traps verified.
- Reduced-motion respected everywhere, including the pride accents.
- SEO/head metadata re-checked on every route (unique title, description, og tags).
- Fix the hydration warning seen on the homepage.

## Verification

- TypeScript check.
- Playwright pass at 390px, 768px and 1280px across `/`, `/shop`, a collection, a product, `/community`, `/contact`, `/about`, `/auth` and `/admin`, checking for horizontal overflow, clipped text, and console errors.

## Out of scope

No backend/schema changes, no new features, no changes to pricing, product data or email flows. Visual identity (dark editorial + pride accents) stays as-is.
