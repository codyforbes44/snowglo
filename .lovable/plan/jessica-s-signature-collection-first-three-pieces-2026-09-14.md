# Jessica's Signature Collection — first three pieces

A private, numbered line of three coordinating lingerie sets, priced just above the main
range, with its own page on the site and a feature band on the homepage.

## The three sets

Each is a matching bra-and-brief set in sizes S–XL, with a short piece of writing in
Jessica's voice rather than a spec list.

1. **Signature No. 1 — Snowfall** — $98
   Ivory guipure lace with a bone silk-satin band. The quiet one.
2. **Signature No. 2 — Nightfall** — $112
   Black stretch lace with sheer mesh panels and satin trim. The bold one.
3. **Signature No. 3 — Afterglow** — $126
   Deep garnet silk with hand-finished scalloped lace edging. The one she wears.

All three carry a "signature" tag so the collection page fills itself, and the
collection type "Signature" so it can also be managed from your admin panel.

## The Signature page

A new page at `/signature`, styled like the existing collection pages but quieter and
more editorial:

- Full-width opening image with the collection name and a short note from Jessica
- The three pieces in a wide grid, larger than the normal product tiles, each numbered
- A closing line about the line being made in small runs

Linked from the main navigation (desktop and mobile), from the shop page, and from the
footer alongside the other collections.

## Homepage feature

A band between the hero and the shop invite: the collection name, one line of copy,
the three pieces side by side, and a link through to the Signature page. It sits above
the existing collection tiles so it reads as the headline of the store.

## Photography

I'll create new editorial imagery in the SnowGlo look — dark, soft-lit, fabric-forward,
no faces — one main shot per piece plus one wide opening image for the page.

## Technical notes

- Products are created in Shopify with S–XL variants, SKUs, prices and the generated
  images attached. The Shopify admin connection has expired since the store was
  claimed, so the first step is reconnecting the Shopify account; nothing else can
  proceed until that succeeds.
- `COLLECTIONS` in `src/lib/shopify.ts` gains a `signature` entry
  (`product_type:Signature OR tag:signature`), and the admin panel's collection list
  gains "Signature" so pieces can be moved in and out later.
- New route `src/routes/signature.tsx` reusing `PageHero`, `ProductGrid` and the
  existing Storefront query, with its own page title, description and social preview.
- Homepage band added to `src/routes/index.tsx` as a new section component.
- Existing cart, bag drawer and Shopify checkout are reused unchanged.

## Out of scope

- No changes to pricing or imagery of the current 15 products
- No separate members-only access or gating on the Signature page
