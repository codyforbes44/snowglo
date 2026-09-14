import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Container, PageHeading } from "@/components/Container";
import { supabase } from "@/integrations/supabase/client";
import { useMember, signPaths } from "@/lib/member";

type MyPost = {
  id: string;
  body: string;
  created_at: string;
  view_count: number;
  hidden: boolean;
  pending: boolean;
  media_path: string | null;
  media_type: string | null;
  mediaUrl?: string | null;
  replyCount?: number;
};

export const Route = createFileRoute("/my-posts")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Your Posts | Cuddle House" },
      {
        name: "description",
        content: "Manage the posts you've shared on the Cuddle House wall.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Your Posts | Cuddle House" },
      {
        property: "og:description",
        content: "Manage the posts you've shared on the Cuddle House wall.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MyPostsPage,
});

function MyPostsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { userId, profile, loading } = useMember();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (!loading && !userId) void navigate({ to: "/auth", replace: true });
  }, [loading, userId, navigate]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-posts", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<MyPost[]> => {
      const { data: rows, error } = await supabase
        .from("community_posts")
        .select("id, body, created_at, view_count, hidden, pending, media_path, media_type")
        .eq("user_id", userId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      const posts = (rows ?? []) as MyPost[];

      const signed = await signPaths(
        posts.map((p) => p.media_path).filter((p): p is string => Boolean(p)),
      );

      const { data: replies } = await supabase
        .from("community_replies")
        .select("post_id")
        .in(
          "post_id",
          posts.map((p) => p.id),
        );

      for (const post of posts) {
        post.mediaUrl = post.media_path ? (signed.get(post.media_path) ?? null) : null;
        post.replyCount = (replies ?? []).filter((r) => r.post_id === post.id).length;
      }
      return posts;
    },
  });

  const save = useMutation({
    mutationFn: async ({ id, body }: { id: string; body: string }) => {
      const text = body.trim();
      if (!text) throw new Error("A post can't be empty.");
      if (text.length > 2000) throw new Error("Post must be 2000 characters or fewer.");
      const { error } = await supabase
        .from("community_posts")
        .update({ body: text })
        .eq("id", id);
      if (error) throw new Error("That change couldn't be saved.");
    },
    onSuccess: () => {
      setEditing(null);
      toast.success("Post updated.");
      void queryClient.invalidateQueries({ queryKey: ["my-posts", userId] });
      void queryClient.invalidateQueries({ queryKey: ["community-posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("community_posts").delete().eq("id", id);
      if (error) throw new Error("That post couldn't be deleted.");
    },
    onSuccess: () => {
      toast.success("Post deleted.");
      void queryClient.invalidateQueries({ queryKey: ["my-posts", userId] });
      void queryClient.invalidateQueries({ queryKey: ["community-posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (loading) {
    return (
      <Container className="py-16 sm:py-24">
        <p className="text-sm text-silver/60">Loading your posts…</p>
      </Container>
    );
  }

  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <PageHeading
          eyebrow="Cuddle House"
          title="Your posts"
          intro="Everything you've shared on the wall. Edit the words or take a post down at any time."
        />

        <div className="mt-6 flex flex-wrap gap-6">
          <Link
            to="/community"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent-gold"
          >
            Back to the wall
          </Link>
          <Link
            to="/member"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60 hover:text-accent-gold"
          >
            {profile ? "Your profile" : "Finish your profile"}
          </Link>
        </div>

        {isLoading && <p className="mt-10 text-sm text-silver/60">Loading your posts…</p>}
        {isError && (
          <p className="mt-10 text-sm text-silver/60">
            Your posts couldn't load. Please refresh the page.
          </p>
        )}

        {!isLoading && !isError && (data?.length ?? 0) === 0 && (
          <div className="mt-10 border border-bone/10 px-6 py-14 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-silver">
              Nothing posted yet
            </p>
            <Link
              to="/community"
              className="pride-glow mt-8 inline-flex min-h-12 items-center justify-center bg-bone px-8 font-mono text-[12px] uppercase tracking-[0.2em] text-ink"
            >
              Post to the house
            </Link>
          </div>
        )}

        <div className="mt-10 space-y-6">
          {data?.map((post) => (
            <article key={post.id} className="border border-bone/10 p-5 sm:p-6">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4">
                <p className="truncate font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
                  {(post.view_count ?? 0).toLocaleString()} views ·{" "}
                  {post.replyCount ?? 0} replies
                </p>
                <time
                  dateTime={post.created_at}
                  className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40"
                >
                  {new Date(post.created_at).toLocaleDateString()}
                </time>
              </div>

              {(post.pending || post.hidden) && (
                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-accent-gold">
                  {post.pending ? "Waiting to be reviewed" : "Hidden from the wall"}
                </p>
              )}

              {editing === post.id ? (
                <>
                  <label className="sr-only" htmlFor={`edit-${post.id}`}>
                    Edit your post
                  </label>
                  <textarea
                    id={`edit-${post.id}`}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    rows={5}
                    maxLength={2000}
                    className="mt-4 w-full border border-bone/20 bg-ink px-4 py-3 text-base leading-relaxed text-bone outline-none focus:border-accent-gold sm:text-sm"
                  />
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={save.isPending}
                      onClick={() => save.mutate({ id: post.id, body: draft })}
                      className="min-h-11 bg-bone px-6 font-mono text-[11px] uppercase tracking-[0.2em] text-ink disabled:opacity-60"
                    >
                      {save.isPending ? "Saving…" : "Save changes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="min-h-11 border border-bone/25 px-6 font-mono text-[11px] uppercase tracking-[0.2em] text-silver"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-silver/75">
                    {post.body}
                  </p>
                  {post.mediaUrl && post.media_type === "image" && (
                    <img
                      src={post.mediaUrl}
                      alt=""
                      loading="lazy"
                      className="mt-4 aspect-[4/3] w-full max-w-sm bg-bone/5 object-cover"
                    />
                  )}
                  {post.mediaUrl && post.media_type === "video" && (
                    <video
                      src={post.mediaUrl}
                      controls
                      playsInline
                      preload="metadata"
                      className="mt-4 aspect-[4/3] w-full max-w-sm bg-bone/5 object-cover"
                    />
                  )}
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(post.id);
                        setDraft(post.body);
                      }}
                      className="min-h-11 border border-bone/25 px-5 font-mono text-[11px] uppercase tracking-[0.2em] text-bone hover:border-accent-gold hover:text-accent-gold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={remove.isPending}
                      onClick={() => {
                        if (window.confirm("Delete this post? This can't be undone."))
                          remove.mutate(post.id);
                      }}
                      className="min-h-11 border border-bone/25 px-5 font-mono text-[11px] uppercase tracking-[0.2em] text-silver/70 hover:border-red-400/60 hover:text-red-300 disabled:opacity-60"
                    >
                      Delete
                    </button>
                    <Link
                      to="/community"
                      hash={`post-${post.id}`}
                      className="inline-flex min-h-11 items-center px-2 font-mono text-[11px] uppercase tracking-[0.2em] text-silver/50 hover:text-accent-gold"
                    >
                      View on the wall
                    </Link>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      </div>
    </Container>
  );
}
