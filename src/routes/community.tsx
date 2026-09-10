import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import heroImage from "@/assets/hero-help.jpg";
import { supabase } from "@/integrations/supabase/client";

const DESCRIPTION =
  "The SnowGlo community wall — share a note, a photo or a video and see what everyone else is posting.";

const MAX_BYTES = 50 * 1024 * 1024;

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community Wall | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Community Wall | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://snowglo.me/og-image.jpg" },
      { name: "twitter:image", content: "https://snowglo.me/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CommunityPage,
});

type Post = {
  id: string;
  author_name: string;
  body: string;
  media_path: string | null;
  media_type: string | null;
  created_at: string;
  view_count: number;
  mediaUrl?: string | null;
};

async function fetchPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from("community_posts")
    .select("id, author_name, body, media_path, media_type, created_at, view_count")
    .order("created_at", { ascending: false })
    .limit(60);
  if (error) throw error;

  const posts = (data ?? []) as Post[];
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

  return posts;
}

function CommunityPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: posts, isLoading, isError } = useQuery({
    queryKey: ["community-posts"],
    queryFn: fetchPosts,
  });

  const viewed = useRef(new Set<string>());
  useEffect(() => {
    if (!posts?.length) return;
    const fresh = posts
      .map((p) => p.id)
      .filter((id) => {
        if (viewed.current.has(id)) return false;
        const key = `cw-view-${id}`;
        if (sessionStorage.getItem(key)) {
          viewed.current.add(id);
          return false;
        }
        sessionStorage.setItem(key, "1");
        viewed.current.add(id);
        return true;
      });
    if (fresh.length === 0) return;
    void (async () => {
      const results = await Promise.all(
        fresh.map(async (id) => {
          const { data, error } = await supabase.rpc("increment_community_post_view", {
            _post_id: id,
          });
          return error ? null : ([id, data as number] as const);
        }),
      );
      const updates = new Map(results.filter((r): r is readonly [string, number] => !!r));
      if (updates.size === 0) return;
      queryClient.setQueryData<Post[]>(["community-posts"], (old) =>
        old?.map((p) =>
          updates.has(p.id) ? { ...p, view_count: updates.get(p.id)! } : p,
        ),
      );
    })();
  }, [posts, queryClient]);

  const submit = useMutation({
    mutationFn: async () => {
      const author = name.trim();
      const message = body.trim();
      if (!author || !message) throw new Error("Add your name and a message.");
      if (author.length > 60) throw new Error("Name must be 60 characters or fewer.");
      if (message.length > 2000) throw new Error("Message must be 2000 characters or fewer.");

      let mediaPath: string | null = null;
      let mediaType: string | null = null;

      if (file) {
        const isImage = file.type.startsWith("image/");
        const isVideo = file.type.startsWith("video/");
        if (!isImage && !isVideo) throw new Error("Attach a photo or a video.");
        if (file.size > MAX_BYTES) throw new Error("File must be under 50 MB.");

        const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("community-media")
          .upload(path, file, { contentType: file.type, upsert: false });
        if (uploadError) throw new Error("That file couldn't be uploaded. Try another one.");

        mediaPath = path;
        mediaType = isImage ? "image" : "video";
      }

      const { error } = await supabase.from("community_posts").insert({
        author_name: author,
        body: message,
        media_path: mediaPath,
        media_type: mediaType,
      });
      if (error) throw new Error("Your post couldn't be saved. Please try again.");
    },
    onSuccess: () => {
      setName("");
      setBody("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      toast.success("Posted to the wall.");
      void queryClient.invalidateQueries({ queryKey: ["community-posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <>
      <PageHero
        image={heroImage}
        eyebrow="Community"
        title="The SnowGlo wall"
        intro="Share a note, a photo or a video. Posts go live straight away for everyone to see."
      />
      <Container className="py-12 sm:py-16">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit.mutate();
          }}
          className="max-w-2xl space-y-5 border border-bone/10 p-5 sm:p-7"
        >
          <h2 className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold">
            Post an update
          </h2>

          <div>
            <label
              htmlFor="cw-name"
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60"
            >
              Your name
            </label>
            <input
              id="cw-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              required
              className="mt-2 min-h-12 w-full border border-bone/20 bg-ink px-4 text-sm text-bone outline-none focus:border-accent-gold"
            />
          </div>

          <div>
            <label
              htmlFor="cw-body"
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60"
            >
              Your update
            </label>
            <textarea
              id="cw-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={2000}
              required
              rows={5}
              className="mt-2 w-full border border-bone/20 bg-ink px-4 py-3 text-sm leading-relaxed text-bone outline-none focus:border-accent-gold"
            />
          </div>

          <div>
            <label
              htmlFor="cw-file"
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60"
            >
              Photo or video (optional, max 50 MB)
            </label>
            <input
              id="cw-file"
              ref={fileRef}
              type="file"
              accept="image/*,video/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="mt-2 block w-full text-sm text-silver/70 file:mr-4 file:border file:border-bone/20 file:bg-transparent file:px-4 file:py-2 file:font-mono file:text-[11px] file:uppercase file:tracking-[0.2em] file:text-bone"
            />
          </div>

          <button
            type="submit"
            disabled={submit.isPending}
            className="min-h-12 bg-bone px-8 font-mono text-[12px] uppercase tracking-[0.2em] text-ink disabled:opacity-60"
          >
            {submit.isPending ? "Posting…" : "Post to the wall"}
          </button>

          <p className="text-xs leading-relaxed text-silver/50">
            Anything you post is public. Please don't share personal details you
            wouldn't want others to see.
          </p>
        </form>

        <section aria-labelledby="wall-heading" className="mt-16">
          <h2
            id="wall-heading"
            className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
          >
            Latest posts
          </h2>

          {isLoading && (
            <p className="mt-6 text-sm text-silver/60">Loading the wall…</p>
          )}
          {isError && (
            <p className="mt-6 text-sm text-silver/60">
              The wall couldn't load. Please refresh the page.
            </p>
          )}
          {!isLoading && !isError && (posts?.length ?? 0) === 0 && (
            <p className="mt-6 text-sm text-silver/60">
              Nothing here yet — be the first to post.
            </p>
          )}

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {posts?.map((post) => (
              <article key={post.id} className="border border-bone/10 p-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone">
                    {post.author_name}
                  </h3>
                  <time
                    dateTime={post.created_at}
                    className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40"
                  >
                    {new Date(post.created_at).toLocaleDateString()}
                  </time>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-silver/75">
                  {post.body}
                </p>
                {post.mediaUrl && post.media_type === "image" && (
                  <img
                    src={post.mediaUrl}
                    alt={`Shared by ${post.author_name}`}
                    loading="lazy"
                    className="mt-4 w-full bg-bone/5 object-cover"
                  />
                )}
                {post.mediaUrl && post.media_type === "video" && (
                  <video
                    src={post.mediaUrl}
                    controls
                    playsInline
                    className="mt-4 w-full bg-bone/5"
                  />
                )}
                <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
                  {(post.view_count ?? 0).toLocaleString()}{" "}
                  {post.view_count === 1 ? "view" : "views"}
                </p>
                <Replies postId={post.id} />
              </article>
            ))}
          </div>
        </section>
      </Container>
    </>
  );
}
