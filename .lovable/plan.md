# SnowGlo Admin Dashboard

Turn the current single-page admin into a full control centre: manage community posts and replies, contact messages, newsletter subscribers, products, site analytics, and who has access.

## Layout

A private admin area at `/admin` with its own sidebar and these sections:

- **Overview** — headline numbers and trends at a glance
- **Community** — posts and replies
- **Messages** — contact form enquiries
- **Subscribers** — newsletter list
- **Products** — the existing product editing, kept and tidied
- **Analytics** — traffic and engagement
- **Team & roles** — who can get in and what they can do

Only signed-in users on the allowlist reach it; everyone else is sent to the sign-in page.

## Community management

- Table of every post: author, text preview, photo/video thumbnail, views, reply count, date
- Edit a post's author name and text inline, replace or remove its photo/video
- Delete a post (its replies go with it), with a confirm step
- Expand a post to see, edit and delete individual replies
- Pin a post so it leads the wall and the homepage strip
- Hide a post from the public wall without deleting it
- Search by author or text, sort by newest, most viewed or most replied

## Messages and subscribers

- Contact enquiries listed newest first with name, email, subject, message, date
- Mark handled / unhandled, delete, filter by state, search
- Newsletter list with email, where they signed up, date; search, remove, and export as a spreadsheet file

## Analytics

- Cards for total posts, replies, views, subscribers, messages, and week-over-week change
- Chart of posts, replies and views over the last 30 days
- Most-viewed and most-discussed posts
- Newsletter growth over time and sign-up sources
- Date-range picker (7 / 30 / 90 days, all time)

## Team and roles

- Three levels: **owner** (everything, including managing people), **editor** (community, messages, subscribers, products), **viewer** (read-only, including analytics)
- List of people with access, their level and when they were added
- Invite by email address, change someone's level, remove access
- The owner account (jessica@snowglo.me) can never be removed or demoted by anyone else
- Menu items and actions the signed-in person isn't allowed to use simply don't appear

## Public-side changes

- Hidden posts stop showing on the community wall and the homepage strip
- Pinned posts appear first in both places

## Technical notes

- New columns on community posts: `is_hidden`, `is_pinned`, `updated_at`; posts and replies get edit/delete/update policies restricted to admin roles via a security-definer role check
- Public read policies narrow to `is_hidden = false`; admin reads go through authenticated server functions that bypass the public filter
- Role model extends the existing `app_role` enum with `editor` and `viewer` and reuses `user_roles` + `has_role`; a new `has_any_role` helper backs the permission checks
- Contact messages and newsletter subscribers gain admin-only read/update/delete policies (they are currently insert-only, so the dashboard reads them through server functions using the caller's session)
- All admin data access goes through `createServerFn` handlers with `requireSupabaseAuth` plus a per-handler role assertion, extending the existing `src/lib/admin.functions.ts` pattern into `community.admin.functions.ts`, `inbox.admin.functions.ts`, and `analytics.admin.functions.ts`
- Media edits use signed upload/delete against the private `community-media` bucket
- Analytics are computed in SQL aggregate functions (security definer, admin-gated) rather than pulling full tables to the browser
- Charts use the recharts components already available in the design system; styling stays on the existing ink/bone/gold tokens
- Route files: `src/routes/_authenticated/admin/` with `route.tsx` (sidebar shell) and child routes per section, replacing the current single `admin.tsx`
