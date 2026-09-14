# Full app review and mobile-first refactor

A pass over every SnowGlo screen — home, the Signature collection, product pages, Cuddle House, member and account pages, and the private control centre — tuned so a phone feels like the primary device and tablet/desktop scale up from there. No change to the look (dark editorial + pride accents), no new features, no backend changes.

## What each visitor gets

**Shoppers**
- Home reordered for a phone: shorter hero, the three Signature pieces visible sooner, a single clear call to action per screenful.
- Product page: swipeable gallery with position dots, grouped size buttons with sold-out states, and an add-to-bag bar that stays reachable while scrolling on a phone.
- Bag drawer: full-height on phones, comfortable quantity controls, clear subtotal and one primary checkout button.
- Consistent 44px minimum tap targets, no sideways scrolling at 320px, images sized so phones download smaller files.

**Cuddle House members**
- The page is currently one very long file doing many jobs; it gets split into focused pieces (house intro, post form, post card, reply thread) so each behaves predictably on narrow screens.
- Media posts get a fixed aspect ratio so the wall stops jumping while photos and videos load.
- Reply threads keep readable indentation at small widths; long names, links and emails truncate instead of stretching the page.
- Clearer states for posting, pending review, and errors.

**Members / account**
- Sign-in and profile forms sized for thumbs, labelled fields, visible focus, and clear success/failure messages.

**Jessica (admin)**
- Tab bar becomes a swipeable strip that keeps the active tab in view, with a compact selector on very small screens.
- Every admin list row audited for overflow; action buttons wrap into a tidy row on phones instead of crowding.
- Panels load only when their tab is opened, so the control centre opens fast.

## Cross-cutting work

- One shared set of layout pieces (section, card, button, input, empty/error state) replacing repeated class strings, so spacing and rhythm match from page to page.
- Every row mixing text with icons or buttons rebuilt to survive narrow widths (grid on mobile, flex from `sm`, truncation on headings).
- Accessibility: focus rings everywhere, correct heading order, labelled fields, live regions for form results, working focus traps in the menu and bag.
- Reduced-motion respected, including the animated pride accents.
- Head metadata re-checked on every route: unique title, description and social tags.

## Technical notes

- Split `src/routes/community.tsx` (732 lines) into `src/components/community/*`; split `src/components/admin/CommunityPanel.tsx` (464 lines) the same way.
- Lazy-load admin panels via `React.lazy` behind the tab switch.
- Extract shared primitives into `src/components/ui`-adjacent files; add type/spacing tokens in `src/styles.css` instead of repeating arbitrary values.
- Keep all Shopify, Supabase and server-function logic as-is; changes stay in presentation code.

## Verification

- TypeScript check.
- Playwright pass at 390px, 768px and 1280px across `/`, `/signature`, a product page, `/community`, `/about`, `/contact`, `/auth`, `/member` and `/admin`, checking for horizontal overflow, clipped text and console errors.

## Out of scope

No new features, no pricing or product changes, no schema or email changes, no visual rebrand.
