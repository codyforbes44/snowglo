# SnowGlo — full app review and refactor

Goal: bring every page up to a best-in-class boutique shopping experience, designed mobile-first and scaling cleanly to tablet and desktop, without changing the Ink & Bone look.

## What's wrong today

- The footer and page chrome live inside the home page only, so the shop, product, and contact pages end abruptly with no footer.
- Several footer links ("Shop All", "New Arrivals", "Archive") point at a section of the home page rather than a real shop page, and they do nothing from other pages.
- The home page is built at phone width. On a laptop the hero text sits in a narrow column, sections stretch edge to edge, and images are larger than they need to be.
- A lot of text is 8–10px, which is below a comfortable reading size and hurts accessibility.
- The bag drawer can't be closed with the Escape key, doesn't trap keyboard focus, and the page behind it still scrolls.
- Product pages stack every photo in one long column and show raw variant names instead of grouped choices like Size and Colour.
- There is no shop-everything page, no 404 page, and no search.

## What I'll build

### Shared shell
- Move the header and footer into the shared layout so every page has the same navigation, footer, and newsletter sign-up.
- Add a proper mobile menu (slide-in panel) instead of the horizontally scrolling row of links, keep the desktop nav inline, and add a persistent bag button with count.
- Add a "skip to content" link and consistent page-width container used by every page.

### Pages
- **Home**: responsive hero (readable headline on phones, larger balanced layout on desktop), collection tiles that reflow 2-up on phones and 4-up on desktop, featured products fed from the store, founder section side-by-side on desktop.
- **Shop (new `/shop`)**: all products in one grid with sorting (newest, price) and a collection filter; footer links point here.
- **Collections**: same grid component, breadcrumb, product count, sort control.
- **Product**: image gallery with swipe on phones and thumbnail + large image on desktop, grouped option selectors (Size, Colour) that respect availability, quantity picker, sticky add-to-bag bar on mobile, accordion for shipping/returns/care, and related pieces from the same collection.
- **Contact/FAQ**: keep content, tighten layout and use the accordion component for FAQ.
- **404 page** matching the brand.

### Bag & checkout
- Escape to close, focus trap, background scroll lock, focus returns to the bag button.
- Clear line-item controls with accessible labels, running subtotal, free-shipping style messaging removed unless you want it, and a checkout button that goes straight to secure checkout.
- Toast confirmation on add, plus graceful errors when the store is unreachable.

### Quality pass across the app
- Type scale raised to readable minimums; contrast checked against the dark background.
- Every interactive element gets a visible focus ring, accessible name, and a 44px touch target.
- Images get width/height, lazy loading below the fold, and responsive sizes so phones don't download desktop-sized files.
- Loading skeletons that match the real layout, empty states, and error states on every data-driven page.
- Per-page titles/descriptions and product structured data for search results.
- Respect "reduce motion" for the reveal animations.

## Technical notes

- Extract `SiteFooter`, `PageContainer`, `ProductGrid`, `ProductGallery`, `VariantSelector`, and `MobileNav`; mount header/footer in `src/routes/__root.tsx`.
- Add `src/routes/shop.tsx` and `src/routes/$.tsx` (catch-all 404); keep existing collection/product routes.
- Move Shopify reads to shared `queryOptions` with `staleTime`, prefetch product data on card hover/focus.
- Group variants by `selectedOptions` so option buttons are per-option, disabling combinations that are out of stock.
- Cart drawer rebuilt on the existing `sheet` primitive for accessibility instead of the hand-rolled fixed panel.
- Tailwind: add a small set of semantic type/spacing tokens in `src/styles.css` rather than repeating arbitrary values.

## Not included unless you ask

- Customer accounts / order history
- On-site search with autocomplete
- Wishlist and product reviews
