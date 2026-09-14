import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Link2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import heroImage from "@/assets/hero-help.jpg";
import badge from "@/assets/cuddle-house-badge.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { signPaths, useMember } from "@/lib/member";

const DESCRIPTION =
  "Cuddle House — a safe, friendly ladies-only group and hangout. Make friends, share a photo or a video, and post to the house wall.";

const MAX_BYTES = 50 * 1024 * 1024;

const AMENITIES = [
  "House",
  "Beach",
  "Garden",
  "Patio",
  "Pool",
  "Sauna",
  "Clinic",
  "Cinema",
  "Dance parties",
  "Dating",
  "Dressing room",
  "Pole dance",
  "Free group gifts",
];

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Cuddle House | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Cuddle House | SnowGlo" },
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
  pinned?: boolean;
  user_id?: string | null;
  mediaUrl?: string | null;
  avatarUrl?: string | null;
};

async function fetchPosts(): Promise<Post[]> {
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


type Reply = {
  id: string;
  post_id: string;
  author_name: string;
  body: string;
  created_at: string;
};

function Replies({ postId, memberName }: { postId: string; memberName: string | null }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");

  const { data: replies, isLoading } = useQuery({
    queryKey: ["community-replies", postId],
    queryFn: async (): Promise<Reply[]> => {
      const { data, error } = await supabase
        .from("community_replies")
        .select("id, post_id, author_name, body, created_at")
        .eq("post_id", postId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Reply[];
    },
  });

  const send = useMutation({
    mutationFn: async () => {
      const author = (memberName ?? name).trim();
      const message = body.trim();
      if (!author || !message) throw new Error("Add your name and a reply.");
      if (author.length > 60) throw new Error("Name must be 60 characters or fewer.");
      if (message.length > 1000) throw new Error("Reply must be 1000 characters or fewer.");
      const { error } = await supabase
        .from("community_replies")
        .insert({ post_id: postId, author_name: author, body: message });
      if (error) throw new Error("Your reply couldn't be saved. Please try again.");
    },
    onSuccess: () => {
      setBody("");
      toast.success(
        memberName ? "Reply posted." : "Reply sent. First-time posters are reviewed before appearing.",
      );
      void queryClient.invalidateQueries({ queryKey: ["community-replies", postId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });


  const count = replies?.length ?? 0;

  return (
    <div className="mt-5 border-t border-bone/10 pt-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="min-h-11 font-mono text-[10px] uppercase tracking-[0.2em] text-accent-gold"
      >
        {isLoading
          ? "Replies…"
          : count === 0
            ? open
              ? "Hide reply box"
              : "Reply"
            : `${count} ${count === 1 ? "reply" : "replies"}`}
      </button>

      {(open || count > 0) && (
        <ul className="mt-4 space-y-4">
          {replies?.map((reply) => (
            <li key={reply.id} className="min-w-0 border-l border-bone/15 pl-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
                <span className="truncate font-mono text-[10px] uppercase tracking-[0.2em] text-bone/80">
                  {reply.author_name}
                </span>
                <time
                  dateTime={reply.created_at}
                  className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/35"
                >
                  {new Date(reply.created_at).toLocaleDateString()}
                </time>
              </div>
              <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-silver/70">
                {reply.body}
              </p>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send.mutate();
          }}
          className="mt-4 space-y-3"
        >
          {memberName ? (
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/50">
              Replying as {memberName}
            </p>
          ) : (
            <>
              <label className="sr-only" htmlFor={`reply-name-${postId}`}>
                Your name
              </label>
              <input
                id={`reply-name-${postId}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                maxLength={60}
                required
                className="min-h-11 w-full border border-bone/20 bg-ink px-3 text-sm text-bone outline-none focus:border-accent-gold"
              />
            </>
          )}
          <label className="sr-only" htmlFor={`reply-body-${postId}`}>
            Your reply
          </label>
          <textarea
            id={`reply-body-${postId}`}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a reply…"
            maxLength={1000}
            required
            rows={3}
            className="w-full border border-bone/20 bg-ink px-3 py-2 text-sm leading-relaxed text-bone outline-none focus:border-accent-gold"
          />
          <button
            type="submit"
            disabled={send.isPending}
            className="min-h-11 border border-bone/25 px-5 font-mono text-[10px] uppercase tracking-[0.2em] text-bone disabled:opacity-60"
          >
            {send.isPending ? "Sending…" : "Post reply"}
          </button>
        </form>
      )}

      {!open && count > 0 && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-3 block min-h-11 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/60"
        >
          Add your reply
        </button>
      )}
    </div>
  );
}

function SharePost({ postId, author }: { postId: string; author: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = `${window.location.origin}/community#post-${postId}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${author} on the Cuddle House wall`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* user dismissed the share sheet */
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex min-h-9 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/50 transition-colors hover:text-accent-gold focus-visible:text-accent-gold"
    >
      <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
      {copied ? "Link copied" : "Share"}
    </button>
  );
}

function CommunityPage() {
  const queryClient = useQueryClient();
  const { profile, userId } = useMember();
  const memberName = profile?.display_name ?? null;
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

  const [targetPost, setTargetPost] = useState<string | null>(null);
  useEffect(() => {
    if (!posts?.length) return;
    const hash = window.location.hash;
    if (!hash.startsWith("#post-")) return;
    const id = hash.slice("#post-".length);
    if (!posts.some((p) => p.id === id)) return;
    setTargetPost(id);
    requestAnimationFrame(() => {
      document
        .getElementById(`post-${id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }, [posts]);


  const submit = useMutation({
    mutationFn: async () => {
      const author = (memberName ?? name).trim();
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
      toast.success(
        memberName ? "Posted to the house." : "Sent. First-time posters are reviewed before appearing.",
      );
      void queryClient.invalidateQueries({ queryKey: ["community-posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <>
      <PageHero
        image={heroImage}
        eyebrow="Ladies only · Safe & friendly"
        title="Cuddle House"
        intro="A group and hangout you can set as 'home' and live rent-free. Make friends. Women only."
      />

      <Container className="py-12 sm:py-16">
        <div className="grid gap-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start">
          <img
            src={badge.url}
            alt="Cuddle House emblem: two women embracing"
            width={128}
            height={128}
            className="h-24 w-24 bg-bone p-3 sm:h-32 sm:w-32"
          />
          <div className="min-w-0">
            <p className="text-[0.95rem] leading-relaxed text-silver/80">
              CUDDLE HOUSE is a safe &amp; friendly LADIES ONLY group &amp; hangout you
              can set as 'home' and live rent-free. Make friends. House beach garden
              patio pool sauna clinic cinema dance parties dating dressing room pole
              dance &amp; FREE group gifts. Women only. NO Men &amp; NO Drama.
            </p>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-silver/80">
              If you are a girl, homeless &amp; nice, come and visit us.
            </p>
          </div>
        </div>

        <section aria-labelledby="house-amenities" className="mt-12">
          <h2
            id="house-amenities"
            className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
          >
            What's in the house
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {AMENITIES.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 border border-bone/10 px-4 py-3 text-sm text-silver/75"
              >
                <span className="pride-dot h-1.5 w-1.5 shrink-0" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="house-rules"
          className="pride-edge mt-12 border border-bone/10 p-5 sm:p-7"
        >
          <h2
            id="house-rules"
            className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
          >
            House rules
          </h2>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-silver/80">
            <li>Women only.</li>
            <li>NO Men.</li>
            <li>NO Drama.</li>
          </ul>
        </section>

        <section aria-labelledby="house-video" className="mt-12">
          <h2
            id="house-video"
            className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
          >
            Welcome to Cuddle House
          </h2>
          <a
            href="https://www.youtube.com/watch?v=eAI7JD4Flmk"
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-5 block aspect-video w-full max-w-3xl overflow-hidden border border-bone/10 bg-bone/5"
          >
            <span className="relative block h-full w-full">
              <img
                src="https://i.ytimg.com/vi/eAI7JD4Flmk/hqdefault.jpg"
                alt="Welcome to Cuddle House video"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-opacity group-hover:opacity-80"
              />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="border border-bone/60 bg-ink/70 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-bone">
                  Watch on YouTube
                </span>
              </span>
            </span>
          </a>
          <p className="mt-3 max-w-3xl text-xs leading-relaxed text-silver/50">
            The video opens on YouTube in a new tab.
          </p>
        </section>

        <div className="mt-16">
        {!userId && (
          <div className="pride-edge mb-6 max-w-2xl border border-bone/10 p-5 sm:p-7">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold">
              Become a member
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-silver/75">
              Create a free account to get your own name and photo on the wall, share
              photos and videos, and have your posts go up straight away.
            </p>
            <Link
              to="/auth"
              className="pride-glow mt-5 inline-flex min-h-12 items-center bg-bone px-8 font-mono text-[12px] uppercase tracking-[0.2em] text-ink"
            >
              Join the house
            </Link>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit.mutate();
          }}
          className="max-w-2xl space-y-5 border border-bone/10 p-5 sm:p-7"
        >
          <h2 className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold">
            Post to the house
          </h2>

          {memberName ? (
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-bone/20 bg-bone/5">
                {profile?.avatarUrl ? (
                  <img src={profile.avatarUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="pride-dot h-2 w-2" aria-hidden="true" />
                )}
              </span>
              <p className="min-w-0 font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60">
                Posting as {memberName} ·{" "}
                <Link to="/member" className="text-accent-gold">
                  Edit profile
                </Link>
              </p>
            </div>
          ) : userId ? (
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60">
              <Link to="/member" className="text-accent-gold">
                Finish your profile
              </Link>{" "}
              to post as a member.
            </p>
          ) : null}

          {!memberName && (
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
          )}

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
            className="pride-glow min-h-12 w-full bg-bone px-8 font-mono text-[12px] uppercase tracking-[0.2em] text-ink disabled:opacity-60 sm:w-auto"
          >
            {submit.isPending ? "Posting…" : "Post to the house"}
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
            Latest from the house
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

          <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {posts?.map((post) => (
              <article
                key={post.id}
                id={`post-${post.id}`}
                className={`flex scroll-mt-28 flex-col border p-5 transition-colors ${post.pinned ? "pride-edge" : ""} ${
                  targetPost === post.id
                    ? "border-accent-gold/70 bg-accent-gold/5"
                    : "border-bone/10"
                }`}
              >
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full border border-bone/15 bg-bone/5">
                    {post.avatarUrl ? (
                      <img
                        src={post.avatarUrl}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="pride-dot h-2 w-2" aria-hidden="true" />
                    )}
                  </span>
                  <h3 className="truncate font-mono text-[11px] uppercase tracking-[0.2em] text-bone">
                    {post.author_name}
                  </h3>
                  <time
                    dateTime={post.created_at}
                    className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40"
                  >
                    {new Date(post.created_at).toLocaleDateString()}
                  </time>
                </div>
                <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-silver/75">
                  {post.body}
                </p>
                {post.mediaUrl && post.media_type === "image" && (
                  <div className="mt-4 aspect-[4/3] w-full overflow-hidden bg-bone/5">
                    <img
                      src={post.mediaUrl}
                      alt={`Shared by ${post.author_name}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                {post.mediaUrl && post.media_type === "video" && (
                  <video
                    src={post.mediaUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="mt-4 aspect-[4/3] w-full bg-bone/5 object-cover"
                  />
                )}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
                    {(post.view_count ?? 0).toLocaleString()}{" "}
                    {post.view_count === 1 ? "view" : "views"}
                  </p>
                  <SharePost postId={post.id} author={post.author_name} />
                </div>
                <div className="mt-auto">
                  <Replies postId={post.id} memberName={memberName} />
                </div>
              </article>
            ))}
          </div>
        </section>
        </div>
      </Container>
    </>
  );
}
