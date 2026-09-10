import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin } from "@/lib/admin-guard";

export type PendingItem = {
  kind: "post" | "reply";
  id: string;
  author_name: string;
  body: string;
  created_at: string;
  mediaUrl: string | null;
  media_type: string | null;
};

export type ApprovedAuthor = { name: string; created_at: string };

export const listPendingItems = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PendingItem[]> => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [posts, replies] = await Promise.all([
      supabaseAdmin
        .from("community_posts")
        .select("id, author_name, body, created_at, media_path, media_type")
        .eq("pending", true)
        .order("created_at", { ascending: true })
        .limit(200),
      supabaseAdmin
        .from("community_replies")
        .select("id, author_name, body, created_at")
        .eq("pending", true)
        .order("created_at", { ascending: true })
        .limit(200),
    ]);

    if (posts.error || replies.error) throw new Error("The pending list couldn't be loaded.");

    const paths = (posts.data ?? [])
      .map((p) => p.media_path)
      .filter((p): p is string => Boolean(p));
    const urls = new Map<string, string>();
    if (paths.length > 0) {
      const { data: signed } = await supabaseAdmin.storage
        .from("community-media")
        .createSignedUrls(paths, 60 * 60);
      for (const s of signed ?? []) {
        if (s.path && s.signedUrl) urls.set(s.path, s.signedUrl);
      }
    }

    const items: PendingItem[] = [
      ...(posts.data ?? []).map((p) => ({
        kind: "post" as const,
        id: p.id,
        author_name: p.author_name,
        body: p.body,
        created_at: p.created_at,
        media_type: p.media_type,
        mediaUrl: p.media_path ? (urls.get(p.media_path) ?? null) : null,
      })),
      ...(replies.data ?? []).map((r) => ({
        kind: "reply" as const,
        id: r.id,
        author_name: r.author_name,
        body: r.body,
        created_at: r.created_at,
        media_type: null,
        mediaUrl: null,
      })),
    ];

    return items.sort((a, b) => a.created_at.localeCompare(b.created_at));
  });

/** Approve a name: everything they have waiting goes live, and they post freely from now on. */
export const approveAuthor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { name: string }) => {
    const name = input?.name?.trim().toLowerCase() ?? "";
    if (!name) throw new Error("Missing name.");
    return { name };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { error } = await supabaseAdmin
      .from("approved_authors")
      .upsert({ name: data.name }, { onConflict: "name" });
    if (error) throw new Error("That name couldn't be approved.");

    await supabaseAdmin
      .from("community_posts")
      .update({ pending: false, hidden: false })
      .eq("pending", true)
      .ilike("author_name", data.name);
    await supabaseAdmin
      .from("community_replies")
      .update({ pending: false, hidden: false })
      .eq("pending", true)
      .ilike("author_name", data.name);

    return { ok: true };
  });

/** Approve just this one item without approving the name for future posts. */
export const approvePendingItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { kind: "post" | "reply"; id: string }) => {
    if (!input?.id) throw new Error("Missing item.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const table = data.kind === "post" ? "community_posts" : "community_replies";
    const { error } = await supabaseAdmin
      .from(table)
      .update({ pending: false, hidden: false })
      .eq("id", data.id);
    if (error) throw new Error("That item couldn't be approved.");
    return { ok: true };
  });

/** Reject: delete the waiting post or reply. */
export const rejectPendingItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { kind: "post" | "reply"; id: string }) => {
    if (!input?.id) throw new Error("Missing item.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    if (data.kind === "post") {
      const { data: row } = await supabaseAdmin
        .from("community_posts")
        .select("media_path")
        .eq("id", data.id)
        .maybeSingle();
      if (row?.media_path) {
        await supabaseAdmin.storage.from("community-media").remove([row.media_path]);
      }
    }

    const table = data.kind === "post" ? "community_posts" : "community_replies";
    const { error } = await supabaseAdmin.from(table).delete().eq("id", data.id);
    if (error) throw new Error("That item couldn't be removed.");
    return { ok: true };
  });

export const listApprovedAuthors = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ApprovedAuthor[]> => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("approved_authors")
      .select("name, created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error("The approved list couldn't be loaded.");
    return (data ?? []) as ApprovedAuthor[];
  });

export const removeApprovedAuthor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { name: string }) => {
    if (!input?.name) throw new Error("Missing name.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("approved_authors")
      .delete()
      .eq("name", data.name);
    if (error) throw new Error("That name couldn't be removed.");
    return { ok: true };
  });
