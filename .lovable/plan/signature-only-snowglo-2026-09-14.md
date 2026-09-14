# Signature-only SnowGlo

SnowGlo becomes a single private collection: Snowfall ($98), Nightfall ($112), Afterglow ($126). Everything else is retired.

## 1. Remove the 17 other products

Permanently delete these from Shopify (this cannot be undone):

- Bodysuits: Nocturne Lace, Midnight Mesh, Bone Satin
- Clubwear: Liquid Silver Mini Dress, Patent Two-Piece Set, Blackout Sequin Bodysuit
- Lingerie: Noir Lace Set, Champagne Silk Chemise, Shadow Mesh Robe, Onyx Lace Bra & Brief Set, Pearl Silk Slip, Velvet Garter Set, Crimson Lace Teddy, Smoke Mesh Three-Piece
- Costumes: Dark Angel, Velvet Cat, Masquerade Corset Set

## 2. Remove the four collection pages

- Delete the collection page and its links from the menu, the mobile menu, the footer and anywhere else they appear.
- Old collection links will show the site's "page not found" screen rather than an empty page.

## 3. The Signature page becomes the store

- The Shop page is retired; every "Shop" link in the menu, footer and buttons goes to the Signature page.
- Product pages stay as they are — the three pieces keep their own detail pages, sizes, bag and checkout.
- The Signature page keeps its editorial hero and numbered layout, with copy updated to read as the whole store rather than one line among many.

## 4. Homepage leads with the collection

- Hero flows straight into the three Signature pieces, shown large with name, number, price and a link to each piece.
- Then the short "why it's a private collection" note, the Cuddle House strip, and Jessica's story.
- The old collection tiles and Featured Pieces grid are removed.

## 5. Copy and detail pages

- Our Story, Size & Fit, Shipping, Returns and the footer get their wording adjusted where they refer to four collections or a broad catalogue.
- Page titles and preview text updated so search and shared links describe the private collection.

## Technical notes

- Delete products via `shopify--batch_delete_products` (two batches).
- Remove `COLLECTIONS` and `getCollection` from `src/lib/shopify.ts`; keep `SIGNATURE_COLLECTION` as the single source. Remove collection imagery imports that become unused.
- Delete `src/routes/collections.$handle.tsx` and `src/routes/shop.tsx`; keep `product.$handle.tsx`, `ProductCard`, `ProductGrid`, `VariantSelector`, `CartDrawer`.
- Update `SiteHeader.tsx`, `MobileNav.tsx`, `SiteFooter.tsx` links; rebuild the product sections of `src/routes/index.tsx`.
- Admin panel Shop tab keeps working — it lists whatever is in Shopify, which will be the three pieces.
- Verify with a typecheck plus HTTP 200 on `/`, `/signature`, and a product page.
