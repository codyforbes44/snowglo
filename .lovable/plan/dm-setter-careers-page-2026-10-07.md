# DM Setter Careers Page

## Goal
A new public page at `/careers` that presents the DM Setter job posting and collects applications through a form. Applications land in the existing admin Messages inbox and email jessica@snowglo.me, reusing the proven contact-form infrastructure.

## What to build

### 1. Page: `src/routes/careers.tsx`
- Route `/careers` with its own head(): unique title/description, canonical `https://snowglo.me/careers`, og:title/og:description/og:type, existing OG image, twitter:card.
- Editorial layout matching the storefront (Container + PageHeading), using the hiring copy provided:
  - Headline: "NOW HIRING: DM Setter for SnowGlo"
  - Intro: driven, social-media-savvy person to handle our DMs; chat, build rapport, set appointments; zero cold calling, real conversations with warm leads.
  - "The Perks" section: Flexible / Remote, Turn your screen time into a career, Great earning potential.
  - Application form below the posting.

### 2. Form: `src/components/ApplicationForm.tsx`
- Fields: full name, email, Instagram/TikTok/X handle (required), social profile or portfolio link (optional), "tell us about you" message (required).
- Zod client-side validation with friendly inline errors, same visual style as `ContactForm` (min-h-12 inputs, pride-glow submit, sent-confirmation state with "Send another").

### 3. Server function: `src/lib/contact.functions.ts`
- New `submitJobApplication` server fn alongside the existing ones, following the same pattern:
  - Zod validator (name, email, handle, optional link, message).
  - Inserts into the existing `contact_messages` table with subject `"DM Setter application"` and the handle/link/message folded into the body — no new table or migration needed, and applications appear automatically in the admin Messages panel (mark handled / delete).
  - Emails `jessica@snowglo.me` via the existing `contact-notification` template and an acknowledgement to the applicant via `contact-confirmation`, wrapped in the existing `withTimeout` guard so a slow email provider never blocks the confirmation.

### 4. Navigation & sitemap
- Footer: add "Careers" link under the SnowGlo column in `src/components/SiteFooter.tsx`.
- `src/routes/sitemap[].xml.ts`: add `/careers` to the STATIC list.
- No header/main-nav change — the purchase-first nav stays as is.

## Verification
- `bunx tsgo --noEmit` typecheck passes.
- Playwright: open `/careers` at mobile and desktop widths, submit a test application, confirm the "Application received" state, and confirm the row appears in the database/admin inbox.

## Not included
- No new database table (reuses `contact_messages`), no resume file upload, no header nav link.
