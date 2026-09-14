import { supabase } from "@/integrations/supabase/client";
import { signPaths } from "@/lib/member";

export const MAX_BYTES = 50 * 1024 * 1024;

export type Post = {
  id: string;
  author_name: string;
  body: string;
  media_path: string | null;
  media_type: string | null;
  created_at: string;
  view_count: number;
  pinned?: boolean;
  user_id?: string | null;
  mediaUrl?: string | null;
  avatarUrl?: string | null;
};

export type Reply = {
  id: string;
  post_id: string;
  author_name: string;
  body: string;
  created_at: string;
};

export async function fetchPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from("community_posts")
    .select(
      "id, author_name, body, media_path, media_type, created_at, view_count, pinned, user_id",
    )
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(60);
  if (error) throw error;

  const posts = (data ?? []) as Post[];

  const mediaSigned = await signPaths(
    posts.map((p) => p.media_path).filter((p): p is string => Boolean(p)),
  );

  const userIds = Array.from(
    new Set(posts.map((p) => p.user_id).filter((id): id is string => Boolean(id))),
  );
  const avatarByUser = new Map<string, string>();
  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, avatar_path")
      .in("id", userIds);
    const avatarSigned = await signPaths(
      (profiles ?? []).map((p) => p.avatar_path).filter((p): p is string => Boolean(p)),
    );
    for (const profile of profiles ?? []) {
      const url = profile.avatar_path ? avatarSigned.get(profile.avatar_path) : undefined;
      if (url) avatarByUser.set(profile.id, url);
    }
  }

  for (const post of posts) {
    post.mediaUrl = post.media_path ? (mediaSigned.get(post.media_path) ?? null) : null;
    post.avatarUrl = post.user_id ? (avatarByUser.get(post.user_id) ?? null) : null;
  }

  return posts;
}

export async function fetchReplies(postId: string): Promise<Reply[]> {
  const { data, error } = await supabase
    .from("community_replies")
    .select("id, post_id, author_name, body, created_at")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Reply[];
}
