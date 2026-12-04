import { SITE_URL } from "@/lib/categories";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import { SignatureStrip } from "@/components/SignatureStrip";
import { HouseIntro } from "@/components/community/HouseIntro";
import { PostCard } from "@/components/community/PostCard";
import { PostForm } from "@/components/community/PostForm";
import { fetchPosts, type Post } from "@/components/community/posts";
import heroImage from "@/assets/hero-help.jpg";
import { supabase } from "@/integrations/supabase/client";
import { useMember } from "@/lib/member";

const DESCRIPTION =
  "Cuddle House — a safe, friendly ladies-only group and hangout. Make friends, share a photo or a video, and post to the house wall.";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Cuddle House | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Cuddle House | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/community` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/community` }],
  }),
  component: CommunityPage,
});

function CommunityPage() {
  const queryClient = useQueryClient();
  const { profile, userId } = useMember();
  const memberName = profile?.display_name ?? null;

  const {
    data: posts,
    isLoading,
    isError,
  } = useQuery({ queryKey: ["community-posts"], queryFn: fetchPosts });

  // Count a view once per browser session, per post.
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
        old?.map((p) => (updates.has(p.id) ? { ...p, view_count: updates.get(p.id)! } : p)),
      );
    })();
  }, [posts, queryClient]);

  // Deep links: /community#post-<id>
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

  return (
    <>
      <PageHero
        image={heroImage}
        eyebrow="Ladies only · Safe & friendly"
        title="Cuddle House"
        intro="A group and hangout you can set as 'home' and live rent-free. Make friends. Women only."
      />

      <Container className="py-12 sm:py-16">
        <HouseIntro />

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
                className="pride-glow mt-5 inline-flex min-h-12 w-full items-center justify-center bg-bone px-8 font-mono text-[12px] uppercase tracking-[0.2em] text-ink sm:w-auto"
              >
                Join the house
              </Link>
            </div>
          )}

          {userId && (
            <div className="mb-6 flex flex-wrap gap-6">
              <Link
                to="/my-posts"
                className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent-gold"
              >
                Manage your posts
              </Link>
              <Link
                to="/orders"
                className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60 hover:text-accent-gold"
              >
                Your orders
              </Link>
            </div>
          )}

          <PostForm profile={profile} userId={userId} />

          <section aria-labelledby="wall-heading" className="mt-16">
            <h2
              id="wall-heading"
              className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
            >
              Latest from the house
            </h2>

            {isLoading && (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="border border-bone/10 p-5">
                    <div className="h-3 w-1/2 animate-pulse bg-bone/5" />
                    <div className="mt-4 h-3 w-full animate-pulse bg-bone/5" />
                    <div className="mt-2 h-3 w-4/5 animate-pulse bg-bone/5" />
                    <div className="mt-4 aspect-[4/3] w-full animate-pulse bg-bone/5" />
                  </div>
                ))}
              </div>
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

            {!isLoading && (posts?.length ?? 0) > 0 && (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {posts?.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    highlighted={targetPost === post.id}
                    memberName={memberName}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        <SignatureStrip className="mt-20 border-t border-bone/10 pt-14" />
      </Container>
    </>
  );
}
