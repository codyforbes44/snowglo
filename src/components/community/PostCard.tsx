import type { Post } from "@/components/community/posts";
import { ReplyThread } from "@/components/community/ReplyThread";
import { SharePost } from "@/components/community/SharePost";

export function PostCard({
  post,
  highlighted,
  memberName,
}: {
  post: Post;
  highlighted: boolean;
  memberName: string | null;
}) {
  return (
    <article
      id={`post-${post.id}`}
      className={`flex scroll-mt-28 flex-col border p-4 transition-colors sm:p-5 ${
        post.pinned ? "pride-edge" : ""
      } ${highlighted ? "border-accent-gold/70 bg-accent-gold/5" : "border-bone/10"}`}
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
        <div className="mt-4 aspect-[4/3] w-full overflow-hidden bg-bone/5">
          <video
            src={post.mediaUrl}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <p className="truncate font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
          {(post.view_count ?? 0).toLocaleString()}{" "}
          {post.view_count === 1 ? "view" : "views"}
        </p>
        <SharePost postId={post.id} author={post.author_name} />
      </div>

      <div className="mt-auto">
        <ReplyThread postId={post.id} memberName={memberName} />
      </div>
    </article>
  );
}
