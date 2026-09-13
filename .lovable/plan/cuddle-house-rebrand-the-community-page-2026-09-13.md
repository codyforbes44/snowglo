# Cuddle House — rebrand the community page

The community page becomes The Cuddle House: a ladies-only safe space and hangout, with the same posting wall underneath.

## The page

- Hero: the two-women silhouette badge you uploaded, sitting beside the title "Cuddle House", with the eyebrow "Ladies only · Safe & friendly".
- Intro, verbatim as written:
  - "CUDDLE HOUSE is a safe & friendly LADIES ONLY group & hangout you can set as 'home' and live rent-free. Make friends. House beach garden patio pool sauna clinic cinema dance parties dating dressing room pole dance & FREE group gifts. Women only. NO Men & NO Drama."
  - "If you are a girl, homeless & nice, come and visit us."
- Amenities shown as a clean tiled list (house, beach, garden, patio, pool, sauna, clinic, cinema, dance parties, dating, dressing room, pole dance, free group gifts) so the run-on line is also readable at a glance, with the verbatim sentence kept above it.
- House rules called out in their own panel: Women only. NO Men. NO Drama.
- The "Welcome to Cuddle House" video embedded from YouTube (https://www.youtube.com/watch?v=eAI7JD4Flmk), lazy-loaded, responsive 16:9.
- Posting form and the wall below stay exactly as they are, with the heading reworded to the house ("Post to the house", "Latest from the house"). First-time review wording unchanged.
- Keep the existing pride accents; badge and panels use the site's charcoal/bone/gold tokens.

## Everywhere else

- Nav (desktop + mobile) and footer: "Community" becomes "Cuddle House".
- Homepage community strip: retitled to the house, with the ladies-only line replacing "What the SnowGlo circle is saying". Links unchanged.
- Page title, description and social preview text updated to Cuddle House.

## Technical notes

- Route path stays `/community` so existing links and shares keep working.
- The uploaded silhouette is registered as a CDN asset pointer (`lovable-assets`) and imported; no binary added to the repo.
- YouTube embed via a plain `<iframe>` with `loading="lazy"` and `youtube-nocookie.com`; no new dependency.
- Files touched: `src/routes/community.tsx`, `src/components/CommunityStrip.tsx`, `src/components/SiteHeader.tsx`, `src/components/MobileNav.tsx`, `src/components/SiteFooter.tsx`, plus the new asset pointer.
- No database or posting-logic changes.
