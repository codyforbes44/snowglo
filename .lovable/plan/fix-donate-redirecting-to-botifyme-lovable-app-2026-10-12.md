# Fix /donate redirecting to botifyme.lovable.app

## Root cause

The donate page adds the donation item through a hidden iframe (`shopbotify.myshopify.com/cart/add?id=...`) and then redirects the whole tab to `/checkout`. Browsers block the iframe's third-party cookies, so the cart never sticks — the shopper arrives at checkout with an empty cart, and Shopify bounces an empty checkout to the store's primary Online Store domain, which is `botifyme.lovable.app`. That is the redirect the user is seeing.

## Fix

Replace the iframe hack with the same Storefront API cart flow the shopping bag already uses:

1. **Create the cart via the Storefront API** — on Donate click, call `cartCreate` with the selected donation variant (full GraphQL ID `gid://shopify/ProductVariant/<id>`, quantity 1).
2. **Open the returned checkout URL** in a new tab with `channel=online_store` appended (same as the main bag's `formatCheckoutUrl`). No iframe, no cookie problem, no empty-cart bounce.
3. **Keep the existing UX**: $25 pre-selected, gold highlight, "Taking you to checkout…" state, amount saved for the /donation-received thank-you page. Remove the hidden iframe and the 2.5s fallback timer.
4. **Storefront credentials**: the donation products live on `shopbotify.myshopify.com`, but the app's configured Storefront token points at the other connected store. Verify which store the five donation variant IDs belong to; if the current token doesn't cover them, add a small dedicated Storefront request helper for the donate store (token fetched via the Shopify integration).

## Files

- `src/routes/donate.tsx` — new donate flow (Storefront cartCreate + checkout redirect), iframe removed
- possibly `src/lib/shopify.ts` — small helper/constants for the donate store if a second token is needed

## Verify

- Click Donate $25 in the preview: a new tab opens Shopify checkout showing the $25 donation item and a Pay now button — not botifyme.lovable.app.
- Repeat for $5 and $100 to confirm each variant maps correctly.
- No console errors; /donation-received still shows the chosen amount after return.
