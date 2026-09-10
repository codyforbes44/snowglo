import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin } from "@/lib/admin-guard";

export type AdminPost = {
  id: string;
  author_name: string;
  body: string;
  media_path: string | null;
  media_type: string | null;
  created_at: string;
  view_count: number;
  hidden: boolean;
  pinned: boolean;
  mediaUrl: string | null;
  replyCount: number;
};

export type AdminReply = {
  id: string;
  post_id: string;
  author_name: string;
  body: string;
  created_at: string;
  hidden: boolean;
};

export const listAdminPosts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminPost[]> => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data, error } = await supabaseAdmin
      .from("community_posts")
      .select(
        "id, author_name, body, media_path, media_type, created_at, view_count, hidden, pinned",
      )
      .order("pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error("Posts could not be loaded.");

    const posts = (data ?? []) as Omit<AdminPost, "mediaUrl" | "replyCount">[];
    if (posts.length === 0) return [];

    const paths = posts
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

    const { data: replies } = await supabaseAdmin
      .from("community_replies")
      .select("post_id")
      .in(
        "post_id",
        posts.map((p) => p.id),
      );
    const counts = new Map<string, number>();
    for (const r of replies ?? []) {
      counts.set(r.post_id, (counts.get(r.post_id) ?? 0) + 1);
    }

    return posts.map((p) => ({
      ...p,
      mediaUrl: p.media_path ? (urls.get(p.media_path) ?? null) : null,
      replyCount: counts.get(p.id) ?? 0,
    }));
  });

export const listAdminReplies = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { postId: string }) => {
    if (!input?.postId) throw new Error("Missing post.");
    return input;
  })
  .handler(async ({ data, context }): Promise<AdminReply[]> => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("community_replies")
      .select("id, post_id, author_name, body, created_at, hidden")
      .eq("post_id", data.postId)
      .order("created_at", { ascending: true });
    if (error) throw new Error("Replies could not be loaded.");
    return (rows ?? []) as AdminReply[];
  });

export const updatePostBody = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { id: string; body: string }) => {
    const body = input.body?.trim() ?? "";
    if (!input.id || !body) throw new Error("The post can't be empty.");
    if (body.length > 2000) throw new Error("Keep it under 2000 characters.");
    return { id: input.id, body };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("community_posts")
      .update({ body: data.body })
      .eq("id", data.id);
    if (error) throw new Error("That change couldn't be saved.");
    return { ok: true };
  });

export const updateReplyBody = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { id: string; body: string }) => {
    const body = input.body?.trim() ?? "";
    if (!input.id || !body) throw new Error("The reply can't be empty.");
    if (body.length > 1000) throw new Error("Keep it under 1000 characters.");
    return { id: input.id, body };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("community_replies")
      .update({ body: data.body })
      .eq("id", data.id);
    if (error) throw new Error("That change couldn't be saved.");
    return { ok: true };
  });

export const setPostFlags = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { id: string; hidden?: boolean; pinned?: boolean }) => {
    if (!input?.id) throw new Error("Missing post.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const patch: { hidden?: boolean; pinned?: boolean } = {};
    if (typeof data.hidden === "boolean") patch.hidden = data.hidden;
    if (typeof data.pinned === "boolean") patch.pinned = data.pinned;
    if (Object.keys(patch).length === 0) return { ok: true };
    const { error } = await supabaseAdmin
      .from("community_posts")
      .update(patch)
      .eq("id", data.id);
    if (error) throw new Error("That change couldn't be saved.");
    return { ok: true };
  });

export const setReplyHidden = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { id: string; hidden: boolean }) => {
    if (!input?.id) throw new Error("Missing reply.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("community_replies")
      .update({ hidden: data.hidden })
      .eq("id", data.id);
    if (error) throw new Error("That change couldn't be saved.");
    return { ok: true };
  });

export const deletePost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { id: string }) => {
    if (!input?.id) throw new Error("Missing post.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: post } = await supabaseAdmin
      .from("community_posts")
      .select("media_path")
      .eq("id", data.id)
      .maybeSingle();

    await supabaseAdmin.from("community_replies").delete().eq("post_id", data.id);
    const { error } = await supabaseAdmin
      .from("community_posts")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error("That post couldn't be removed.");

    if (post?.media_path) {
      await supabaseAdmin.storage.from("community-media").remove([post.media_path]);
    }
    return { ok: true };
  });

export const deleteReply = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { id: string }) => {
    if (!input?.id) throw new Error("Missing reply.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("community_replies")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error("That reply couldn't be removed.");
    return { ok: true };
  });

export const listBlockedAuthors = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ name: string; created_at: string }[]> => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("blocked_authors")
      .select("name, created_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error("The blocked list couldn't be loaded.");
    return (data ?? []) as { name: string; created_at: string }[];
  });

export const blockAuthor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { name: string }) => {
    const name = input.name?.trim() ?? "";
    if (!name) throw new Error("Enter a name to block.");
    if (name.length > 60) throw new Error("That name is too long.");
    return { name };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("blocked_authors")
      .upsert({ name: data.name }, { onConflict: "name" });
    if (error) throw new Error("That name couldn't be blocked.");
    return { ok: true };
  });

export const unblockAuthor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { name: string }) => {
    if (!input?.name) throw new Error("Missing name.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("blocked_authors")
      .delete()
      .eq("name", data.name);
    if (error) throw new Error("That name couldn't be unblocked.");
    return { ok: true };
  });
