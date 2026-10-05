# Show newest inventory first in "New & loved"

## Finding
The homepage "New & loved" row is **not** sorted by newest. `fetchProducts` in `src/lib/shopify.ts` asks Shopify for products with no sort order, so Shopify returns its default (best-selling/featured) order. The homepage then picks a round-robin mix across categories from that order — so the row shows an arbitrary mix, not the newest additions.

## Change
1. `src/lib/shopify.ts`
   - Add `createdAt` to the product fields requested from Shopify.
   - Add `createdAt` to the `ShopifyProduct` type.
2. `src/lib/queries.ts`
   - Add a `newest` sort option ("Newest") that orders by `createdAt` descending (sold-out pieces still sink to the end).
3. `src/routes/index.tsx`
   - The "New & loved" row defaults to the `newest` sort (shoppers can still switch to price or A–Z via the existing sort menu; the choice stays in the page link).

The Shop page (/signature) keeps "Featured" as its default — only the homepage row changes.

## Verification
- `bunx tsgo --noEmit` passes; build log clean.
- Playwright at 390 and 1280: confirm the "New & loved" row shows the most recently created products first and the sort menu still works.
