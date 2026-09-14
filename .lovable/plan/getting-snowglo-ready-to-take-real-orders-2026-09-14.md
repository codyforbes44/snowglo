# Getting SnowGlo ready to take real orders

Good news first: four of your five asks are already built and working in the app. The one thing that still blocks a real sale is the payment and shipping setup inside Shopify, and that can only be done by you in the Shopify admin — no tool here can switch on a payment provider or bank account on your behalf.

## What already exists (verified just now)

- The three Signature pieces are live in Shopify with real prices and S–XL sizes: Snowfall ($98), Nightfall ($112), Afterglow ($126).
- Each piece has its own product page in the app with photos, size picker, quantity and add-to-bag.
- The private collection page at `/signature` pulls those three pieces straight from Shopify.
- Prices, sizes, photos and sold-out state all come live from Shopify — change something in Shopify and the app follows automatically, no rebuild.
- The bag and checkout are wired to Shopify's real checkout: add to bag, then "Checkout" opens Shopify's secure payment page in a new tab, and the bag clears once the order goes through.

So nothing needs rebuilding for items 2–5. The plan below covers the gap plus a few finishing touches.

## Step 1 — You: turn on payments and shipping (about 10 minutes)

In your Shopify admin:

1. **Payments** — Settings → Payments → activate Shopify Payments (or PayPal). You'll enter business and bank details; this is what makes a card actually charge.
2. **Shipping** — Settings → Shipping and delivery → add rates to your shipping profile (for example a flat US rate and a free-over-$150 tier). Without a rate, checkout stops at the delivery step.
3. **Order emails to you** — Settings → Notifications → Staff notifications → add `jessica@snowglo.me` and tick "New order". Shopify's email includes the customer, the item, the size, the quantity, the price and the delivery address.

Then place one low-value real order through the site and refund it. That proves the card charge and the email in one go.

## Step 2 — Me: checkout polish and a real order confirmation page

Once payments are on, I'll add:

- A **thank-you / order-received page** customers land on when they come back from Shopify, instead of just returning to the shop.
- **Clear shipping messaging** on the bag and product pages ("Shipping calculated at checkout — discreet packaging"), so nobody is surprised at the payment step.
- A **"payments not live yet" safeguard**: if checkout can't be created, the bag shows a plain message and a contact link instead of a dead button.
- A **re-check of each product page** at phone, tablet and desktop size after the Shopify settings change, including a walk-through of add-to-bag → checkout.

## Step 3 — Me: your order feed inside the app

Your `/orders` page and the Shopify order webhook are already built, but the webhook is switched off because it has no signing secret yet. I'll:

- Ask you for a signing secret through the secure form.
- Give you the exact webhook URL to paste into Shopify (Settings → Notifications → Webhooks, "Order creation").
- Verify a test order lands in your admin order list in the app.

## Technical notes

- Storefront API 2025-07, cart created via `cartCreate`, lines updated via `cartLinesAdd/Update/Remove`; checkout URL carries `channel=online_store` and opens in a new tab. No manual checkout URLs anywhere.
- Product, price and variant data is read live from Shopify per request via `src/lib/shopify.ts` + React Query, so no code change is needed when you edit a product.
- Payment providers, shipping rates and staff notifications are not exposed by the Shopify API available here — they are admin-only actions, which is why Step 1 is yours.
- The Shopify Admin API token stored in the project currently returns "invalid token", so I cannot read orders server-side; the webhook in Step 3 is the reliable path.
