# Subtle rainbow accents across SnowGlo

Add a quiet, tasteful pride thread through the whole site — nothing that fights the dark editorial look, no loud stripes on every block.

## What changes

- **Header** — a hairline rainbow gradient rule under the sticky bar, muted so it reads as a whisper of colour on charcoal.
- **Mobile menu** — the same hairline under the menu title, so the accent carries on small screens.
- **Page heroes and headings** — the short eyebrow rule above section titles becomes a soft rainbow gradient instead of flat gold.
- **Buttons and links** — a faint rainbow glow on focus/hover for primary buttons, keeping gold as the main accent.
- **Community wall** — pinned posts get a thin rainbow edge on the left instead of plain gold.
- **Footer** — a hairline rainbow rule above the footer plus one short line of support copy, e.g. "SnowGlo stands with the LGBTQ+ community. Everyone is welcome here."
- **About page** — one short paragraph in the values section making that support explicit in Jessica's voice.

Every accent is low-opacity and thin, so the site still reads as dark, editorial SnowGlo.

## Technical notes

- Define a reusable `--gradient-pride` token in `src/styles.css` (oklch stops, low chroma) plus a `@utility pride-rule` for the hairline, so all pages share one definition and no component hardcodes colours.
- Apply the utility in `SiteHeader.tsx`, `MobileNav.tsx`, `PageHero.tsx`, `Container.tsx` (PageHeading eyebrow rule), `SiteFooter.tsx`, and the pinned-post styling in `community.tsx` / `CommunityStrip.tsx`.
- Respect `prefers-reduced-motion` — the accents are static, no animated gradients.
- No backend, data, or copy changes beyond the footer line and the About paragraph.
