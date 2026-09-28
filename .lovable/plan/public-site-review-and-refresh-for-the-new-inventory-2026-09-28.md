# Public site review and refresh for the new inventory

The shop now carries ~47 curated pieces across lingerie, bras, panties, swimwear and costumes. Several pages still describe "three numbered pieces made in small runs" (Snowfall, Nightfall, Afterglow). This plan brings every public page in line and tightens the shopping experience.

## 1. Homepage refactor
- Hero: "Jessica Snow's curated intimate apparel" with two actions — Shop the collection / Visit Cuddle House.
- New "Shop by category" row: Lingerie, Bras, Panties, Swimwear, Costumes (each opens the collection pre-filtered).
- "New & loved" row: 8 live products from the store (real price, photo, quick add to bag).
- Keep: Jessica's story teaser, Cuddle House strip, discreet-delivery promise, newsletter.
- Remove numbered-piece language and small-run claims.

## 2. Collection page (/signature, labelled "Shop")
- Category filter chips (synced to the address bar so filtered views are shareable), sort by featured / price low-high / high-low, product count.
- Consistent product cards, loading skeletons, empty state.

## 3. Navigation
- Desktop and mobile: Shop (with category shortcuts), Cuddle House, Our Story, Contact; bag and account icons.
- Footer regrouped: Shop categories, Help (size & fit, delivery, returns, contact), Company (story, Cuddle House), Legal.

## 4. Content corrections across public pages
- About: rewrite the design-process section as Jessica's curation process (how she chooses, fits and approves each piece).
- Size guide: replace the three per-piece notes with general fit guidance per category (bras, panties, swimwear, costumes) and advice to check each product's size chart.
- Shipping / Returns / Terms / Privacy: check wording fits a curated multi-category shop (e.g. hygiene rule for panties and swimwear, costume returns).
- Product page: add breadcrumb (Shop > Category > Product), category-appropriate care/fit notes, "You may also like" from the same category.
- Site-wide description and social text updated.

## 5. Best practices
- Unique title, description and social text on every public page; canonical and page URL tags on snowglo.me.
- Product pages: product structured data (name, price, availability, image); breadcrumb data on product and category views.
- Add a sitemap (static pages + live products) and reference it in robots.txt.
- Accessibility pass: one main heading per page, image alt text from product titles, visible focus, 44px tap targets, contrast check.
- Mobile-first check at phone, tablet and desktop widths.

## Technical details
- Files: src/routes/index.tsx, signature.tsx, product.$handle.tsx, about.tsx, size-guide.tsx, shipping.tsx, returns.tsx, terms.tsx, privacy.tsx, __root.tsx; src/lib/nav.ts, SiteHeader, MobileNav, footer; src/lib/shopify.ts (category query helper using product_type, `sortKey`).
- Filters via validated search params (`?type=bras&sort=price-asc`).
- Sitemap as server route `src/routes/sitemap[.]xml.ts` fetching products from Storefront.
- Verify with Playwright screenshots at 390 / 768 / 1280 widths and build log.
