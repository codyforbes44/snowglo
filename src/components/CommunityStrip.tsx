import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { Container } from "@/components/Container";
import { supabase } from "@/integrations/supabase/client";

type WallPost = {
  id: string;
  author_name: string;
  body: string;
  media_path: string | null;
  media_type: string | null;
  created_at: string;
  view_count: number;
  pinned?: boolean;
  mediaUrl?: string | null;
  replyCount?: number;
};

async function fetchWallPreview(): Promise<WallPost[]> {
  const { data, error } = await supabase
    .from("community_posts")
    .select("id, author_name, body, media_path, media_type, created_at, view_count, pinned")
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(3);
  if (error) throw error;

  const posts = (data ?? []) as WallPost[];
  if (posts.length === 0) return posts;

  const paths = posts.map((p) => p.media_path).filter((p): p is string => Boolean(p));
  if (paths.length > 0) {
    const { data: signed } = await supabase.storage
      .from("community-media")
      .createSignedUrls(paths, 60 * 60);
    const map = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));
    for (const post of posts) {
      post.mediaUrl = post.media_path ? (map.get(post.media_path) ?? null) : null;
    }
  }

  const { data: replies } = await supabase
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
  for (const post of posts) post.replyCount = counts.get(post.id) ?? 0;

  return posts;
}

export function CommunityStrip() {
  const { data: posts, isLoading } = useQuery({
    queryKey: ["community-preview"],
    queryFn: fetchWallPreview,
    staleTime: 60_000,
  });

  return (
    <section
      aria-labelledby="community-strip-heading"
      className="pride-top pride-veil border-y border-bone/10 bg-ink py-16 sm:py-24"
    >
      <Container>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold">
              Cuddle House
            </p>
            <h2
              id="community-strip-heading"
              className="mt-3 font-display text-3xl italic sm:text-4xl"
            >
              Ladies only, safe &amp; friendly
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-silver/65">
              Make friends, share a photo or a question — no account needed, and
              everyone can reply. Women only. No men, no drama.
            </p>
          </div>
          <Link
            to="/community"
            className="min-h-12 w-full bg-accent-gold px-7 py-4 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-ink transition-transform active:scale-[0.99] sm:w-auto"
          >
            Visit the house
          </Link>
        </div>

        {isLoading && (
          <div className="grid gap-5 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-40 animate-pulse border border-bone/10 bg-bone/5" />
            ))}
          </div>
        )}

        {!isLoading && (posts?.length ?? 0) === 0 && (
          <div className="border border-bone/10 p-8 text-center">
            <p className="text-sm leading-relaxed text-silver/65">
              The wall is empty — be the first to post.
            </p>
            <Link
              to="/community"
              className="mt-5 inline-flex min-h-11 items-center border border-bone/25 px-6 font-mono text-[11px] uppercase tracking-[0.2em] text-bone transition-colors hover:border-accent-gold hover:text-accent-gold"
            >
              Start the conversation
            </Link>
          </div>
        )}

        {!isLoading && (posts?.length ?? 0) > 0 && (
          <ul className="grid gap-5 sm:grid-cols-3">
            {posts?.map((post) => (
              <li
                key={post.id}
                className={`border border-bone/10 ${post.pinned ? "pride-edge" : ""}`}
              >
                {post.mediaUrl && post.media_type === "image" && (
                  <img
                    src={post.mediaUrl}
                    alt={`Shared by ${post.author_name}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full bg-bone/5 object-cover"
                  />
                )}
                {post.mediaUrl && post.media_type === "video" && (
                  <video
                    src={post.mediaUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="aspect-[4/3] w-full bg-bone/5 object-cover"
                  />
                )}
                <div className="p-5">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
                    <span className="truncate font-mono text-[10px] uppercase tracking-[0.2em] text-bone">
                      {post.author_name}
                    </span>
                    <time
                      dateTime={post.created_at}
                      className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40"
                    >
                      {new Date(post.created_at).toLocaleDateString()}
                    </time>
                  </div>
                  <p className="mt-3 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-silver/70">
                    {post.body}
                  </p>
                  <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
                    {(post.view_count ?? 0).toLocaleString()}{" "}
                    {post.view_count === 1 ? "view" : "views"} ·{" "}
                    {post.replyCount ?? 0}{" "}
                    {post.replyCount === 1 ? "reply" : "replies"}
                  </p>
                  <Link
                    to="/community"
                    className="mt-3 inline-flex min-h-11 items-center font-mono text-[10px] uppercase tracking-[0.2em] text-accent-gold"
                  >
                    Join the thread
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}
