# Purchase-focused navigation refactor

## Goal
Make product discovery, fit guidance, the shopping bag, and customer orders easier to reach on phones, tablets, and desktops while keeping community and brand content available without competing with shopping.

## Changes
- Reorder the desktop header around **Shop**, category shortcuts, **Size & fit**, **Our story**, and the account entry.
- Move **Cuddle House** out of the primary purchase path and keep it in the secondary menu/footer.
- Add a compact shop-category bar on larger screens so Lingerie, Bras, Panties, Swimwear, and Costumes are one click away.
- Reorganize the phone/tablet drawer into **Shop**, **Account**, **Help**, and **SnowGlo** groups, with Shop first and shorter labels.
- Keep the bag visible at every size, improve its label/count clarity, and preserve accessible keyboard navigation and touch targets.
- Refine the footer around Shop, Customer care, Account, and SnowGlo so shoppers can quickly find fit, delivery, returns, contact, and orders.
- Verify the header, drawer, bag access, active states, and page layout at phone, tablet, and desktop sizes.

## Technical details
- Reuse existing routes and TanStack `Link` navigation; no new pages or business logic.
- Centralize the revised link groups in the shared navigation model to keep desktop, mobile, and footer labels consistent.
- Preserve the current design tokens, sticky header behavior, focus handling, and reduced-motion support.
