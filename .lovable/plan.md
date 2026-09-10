# Full Admin Control Centre

Today the private admin at `/admin` only manages shop products (price, photo, collection). This plan turns it into one control centre where you can moderate the community wall, read customer messages, manage the mailing list, and control who else gets admin access.

## What you'll be able to do

**Community moderation**
- See every post and reply in one list, newest first, with author name, date, views and attached photo/video.
- Edit the text of any post or reply (fix typos, remove personal details).
- Hide a post or reply from the public wall without deleting it, and unhide later.
- Delete a post (its replies and uploaded file go too) or delete a single reply.
- Pin a post to the top of the wall and of the homepage strip.
- Block an author name so new posts under it are rejected.

**Customer messages**
- Read every message sent through the contact form.
- Mark a message handled or unhandled, and filter by that.

**Mailing list**
- See every newsletter subscriber with sign-up date and source.
- Remove a subscriber, and export the full list as a spreadsheet file.

**People and access**
- See every account that has signed in, with its role.
- Grant or remove admin for an account.
- Add or remove email addresses on the admin allow-list, so a new teammate becomes admin the first time they sign in.
- Your own admin can't be removed by accident.

**Shop (existing, kept)**
- Prices, photos and collections stay where they are, moved under a "Shop" tab.

## How it's organised

`/admin` becomes a tabbed page: Overview, Community, Messages, Subscribers, Shop, People. Overview shows counts — posts today, unread messages, subscribers, pending replies — each linking into its tab. Everything stays behind the existing sign-in and the `jessica@snowglo.me` allow-list, and stays hidden from search engines.

## Technical notes

Database migration:
- `community_posts`: add `hidden boolean not null default false`, `pinned boolean not null default false`, `updated_at`.
- `community_replies`: add `hidden boolean not null default false`, `updated_at`.
- Rewrite the public SELECT policies on both tables to `using (hidden = false)`; public reads keep working, hidden rows disappear from the wall, homepage strip and reply threads.
- New `blocked_authors` table (name text primary key, created_at) with no anon access; enforce it with a `BEFORE INSERT` trigger on posts and replies that raises when the trimmed name matches.
- GRANTs on every new table per the standard block (`service_role` only for admin-managed tables).
- No new public write paths: all admin edits/deletes run server-side through the service-role client, so no anon UPDATE/DELETE policies are added.

Server functions — extend `src/lib/admin.functions.ts` (or split into `admin-community.functions.ts`, `admin-inbox.functions.ts`, `admin-people.functions.ts` for readability). Every handler keeps `.middleware([requireSupabaseAuth])` plus the existing `assertAdmin(context)` role check before doing anything, and loads `supabaseAdmin` inside the handler via `await import(...)`:
- `listAdminPosts`, `updatePostBody`, `setPostHidden`, `setPostPinned`, `deletePost` (also removes the storage object from `community-media`), `listAdminReplies`, `updateReplyBody`, `setReplyHidden`, `deleteReply`.
- `listBlockedAuthors`, `blockAuthor`, `unblockAuthor`.
- `listContactMessages`, `setMessageHandled`.
- `listSubscribers`, `deleteSubscriber`, `exportSubscribersCsv` (returns a CSV string the browser downloads).
- `listAccounts` (Auth Admin `listUsers` joined with `user_roles`), `grantAdmin`, `revokeAdmin` (refuses to revoke the caller's own role), `listAllowlist`, `addAllowlistEmail`, `removeAllowlistEmail`.

UI: split `src/routes/_authenticated/admin.tsx` into a shell with tab state plus one component per tab under `src/components/admin/`, reusing the existing editorial styling (bone/ink/gold, mono uppercase labels, `min-h-11` touch targets), mobile-first single column with tabs scrolling horizontally on small screens. Each mutation uses `useServerFn` + `useMutation` with toast feedback and query invalidation.

Public side: `src/routes/community.tsx` and `src/components/CommunityStrip.tsx` order by `pinned desc, created_at desc`; hidden rows are already filtered by RLS.

## Not included

Order management and refunds (Shopify's own admin owns those), a full audit log, and visitor-facing user accounts — the community wall stays no-login. Say the word if you want any of these.
