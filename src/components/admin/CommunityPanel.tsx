import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";

import {
  PanelHeader,
  StateNote,
  btnDanger,
  btnGhost,
  btnPrimary,
  inputBase,
  label,
} from "@/components/admin/ui";
import {
  blockAuthor,
  deletePost,
  deleteReply,
  listAdminPosts,
  listAdminReplies,
  listBlockedAuthors,
  setPostFlags,
  setReplyHidden,
  unblockAuthor,
  updatePostBody,
  updateReplyBody,
  type AdminPost,
} from "@/lib/admin-community.functions";

export function CommunityPanel() {
  const queryClient = useQueryClient();
  const loadPosts = useServerFn(listAdminPosts);
  const [filter, setFilter] = useState<"all" | "visible" | "hidden">("all");

  const posts = useQuery({
    queryKey: ["admin-posts"],
    queryFn: () => loadPosts({ data: undefined }),
    retry: false,
  });

  const rows = (posts.data ?? []).filter((p) =>
    filter === "all" ? true : filter === "hidden" ? p.hidden : !p.hidden,
  );

  return (
    <div className="space-y-8">
      <PanelHeader
        title="Community wall"
        hint="Edit, hide, pin or delete anything on the wall. Hidden items stay here but disappear for visitors."
      >
        <div className="flex gap-2">
          {(["all", "visible", "hidden"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={
                f === filter
                  ? "min-h-11 border border-accent-gold px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-accent-gold"
                  : btnGhost
              }
            >
              {f}
            </button>
          ))}
        </div>
      </PanelHeader>

      <StateNote
        loading={posts.isLoading}
        error={posts.isError ? posts.error : undefined}
        empty={!posts.isLoading && rows.length === 0}
        emptyText="No posts match this filter."
      />

      <div className="space-y-6">
        {rows.map((post) => (
          <PostRow
            key={post.id}
            post={post}
            onChanged={() => queryClient.invalidateQueries({ queryKey: ["admin-posts"] })}
          />
        ))}
      </div>

      <BlockedAuthors />
    </div>
  );
}

function PostRow({ post, onChanged }: { post: AdminPost; onChanged: () => void }) {
  const saveBody = useServerFn(updatePostBody);
  const saveFlags = useServerFn(setPostFlags);
  const removePost = useServerFn(deletePost);
  const block = useServerFn(blockAuthor);

  const [body, setBody] = useState(post.body);
  const [openReplies, setOpenReplies] = useState(false);

  const editMutation = useMutation({
    mutationFn: () => saveBody({ data: { id: post.id, body } }),
    onSuccess: () => {
      toast.success("Post updated.");
      onChanged();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const flagMutation = useMutation({
    mutationFn: (patch: { hidden?: boolean; pinned?: boolean }) =>
      saveFlags({ data: { id: post.id, ...patch } }),
    onSuccess: () => {
      toast.success("Post updated.");
      onChanged();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: () => removePost({ data: { id: post.id } }),
    onSuccess: () => {
      toast.success("Post deleted.");
      onChanged();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const blockMutation = useMutation({
    mutationFn: () => block({ data: { name: post.author_name } }),
    onSuccess: () => toast.success(`${post.author_name} is blocked from posting.`),
    onError: (e: Error) => toast.error(e.message),
  });

  const busy =
    editMutation.isPending || flagMutation.isPending || deleteMutation.isPending;

  return (
    <article className="grid gap-5 border border-bone/10 p-5 sm:grid-cols-[9rem_minmax(0,1fr)]">
      <div>
        {post.mediaUrl && post.media_type === "image" && (
          <img
            src={post.mediaUrl}
            alt=""
            loading="lazy"
            className="aspect-[4/3] w-full object-cover"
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
        {!post.mediaUrl && (
          <div className="grid aspect-[4/3] w-full place-items-center border border-bone/10 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
            Text only
          </div>
        )}
      </div>

      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone">
            {post.author_name}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
            {new Date(post.created_at).toLocaleString()} · {post.view_count} views ·{" "}
            {post.replyCount} replies
          </span>
          {post.hidden && (
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-red-300">
              Hidden
            </span>
          )}
          {post.pinned && (
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-gold">
              Pinned
            </span>
          )}
        </div>

        <div>
          <span className={label}>Post text</span>
          <textarea
            value={body}
            rows={3}
            maxLength={2000}
            onChange={(e) => setBody(e.target.value)}
            className="mt-2 w-full border border-bone/20 bg-transparent px-3 py-2 text-sm leading-relaxed text-bone outline-none focus:border-accent-gold"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy || body.trim() === post.body}
            onClick={() => editMutation.mutate()}
            className={btnPrimary}
          >
            Save text
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => flagMutation.mutate({ hidden: !post.hidden })}
            className={btnGhost}
          >
            {post.hidden ? "Unhide" : "Hide"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => flagMutation.mutate({ pinned: !post.pinned })}
            className={btnGhost}
          >
            {post.pinned ? "Unpin" : "Pin"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setOpenReplies((v) => !v)}
            className={btnGhost}
          >
            {openReplies ? "Hide replies" : `Replies (${post.replyCount})`}
          </button>
          <button
            type="button"
            disabled={blockMutation.isPending}
            onClick={() => blockMutation.mutate()}
            className={btnGhost}
          >
            Block name
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (confirm("Delete this post and its replies for good?")) {
                deleteMutation.mutate();
              }
            }}
            className={btnDanger}
          >
            Delete
          </button>
        </div>

        {openReplies && <ReplyList postId={post.id} onChanged={onChanged} />}
      </div>
    </article>
  );
}

function ReplyList({ postId, onChanged }: { postId: string; onChanged: () => void }) {
  const queryClient = useQueryClient();
  const loadReplies = useServerFn(listAdminReplies);
  const saveBody = useServerFn(updateReplyBody);
  const setHidden = useServerFn(setReplyHidden);
  const removeReply = useServerFn(deleteReply);

  const replies = useQuery({
    queryKey: ["admin-replies", postId],
    queryFn: () => loadReplies({ data: { postId } }),
    retry: false,
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-replies", postId] });
    onChanged();
  };

  const edit = useMutation({
    mutationFn: (v: { id: string; body: string }) => saveBody({ data: v }),
    onSuccess: () => {
      toast.success("Reply updated.");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const hide = useMutation({
    mutationFn: (v: { id: string; hidden: boolean }) => setHidden({ data: v }),
    onSuccess: () => {
      toast.success("Reply updated.");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: (id: string) => removeReply({ data: { id } }),
    onSuccess: () => {
      toast.success("Reply deleted.");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="border-t border-bone/10 pt-4">
      <StateNote
        loading={replies.isLoading}
        error={replies.isError ? replies.error : undefined}
        empty={!replies.isLoading && (replies.data?.length ?? 0) === 0}
        emptyText="No replies on this post."
      />
      <ul className="space-y-4">
        {replies.data?.map((reply) => (
          <li key={reply.id} className="border-l border-bone/15 pl-4">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-bone/80">
                {reply.author_name}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/35">
                {new Date(reply.created_at).toLocaleString()}
              </span>
              {reply.hidden && (
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-red-300">
                  Hidden
                </span>
              )}
            </div>
            <ReplyEditor
              initial={reply.body}
              onSave={(body) => edit.mutate({ id: reply.id, body })}
              onHide={() => hide.mutate({ id: reply.id, hidden: !reply.hidden })}
              onDelete={() => {
                if (confirm("Delete this reply?")) del.mutate(reply.id);
              }}
              hidden={reply.hidden}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ReplyEditor({
  initial,
  hidden,
  onSave,
  onHide,
  onDelete,
}: {
  initial: string;
  hidden: boolean;
  onSave: (body: string) => void;
  onHide: () => void;
  onDelete: () => void;
}) {
  const [body, setBody] = useState(initial);
  return (
    <div className="mt-2 space-y-2">
      <textarea
        value={body}
        rows={2}
        maxLength={1000}
        onChange={(e) => setBody(e.target.value)}
        className="w-full border border-bone/20 bg-transparent px-3 py-2 text-sm leading-relaxed text-bone outline-none focus:border-accent-gold"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={body.trim() === initial}
          onClick={() => onSave(body)}
          className={btnPrimary}
        >
          Save
        </button>
        <button type="button" onClick={onHide} className={btnGhost}>
          {hidden ? "Unhide" : "Hide"}
        </button>
        <button type="button" onClick={onDelete} className={btnDanger}>
          Delete
        </button>
      </div>
    </div>
  );
}

function BlockedAuthors() {
  const queryClient = useQueryClient();
  const load = useServerFn(listBlockedAuthors);
  const add = useServerFn(blockAuthor);
  const remove = useServerFn(unblockAuthor);
  const [name, setName] = useState("");

  const blocked = useQuery({
    queryKey: ["admin-blocked"],
    queryFn: () => load({ data: undefined }),
    retry: false,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-blocked"] });

  const addMutation = useMutation({
    mutationFn: () => add({ data: { name } }),
    onSuccess: () => {
      setName("");
      toast.success("Name blocked.");
      void refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const removeMutation = useMutation({
    mutationFn: (n: string) => remove({ data: { name: n } }),
    onSuccess: () => {
      toast.success("Name unblocked.");
      void refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <section className="border border-bone/10 p-5">
      <h3 className="font-display text-xl italic">Blocked names</h3>
      <p className="mt-2 text-sm leading-relaxed text-silver/60">
        Anyone posting under one of these names is turned away.
      </p>
      <div className="mt-4 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name to block"
          maxLength={60}
          className={inputBase}
        />
        <button
          type="button"
          disabled={!name.trim() || addMutation.isPending}
          onClick={() => addMutation.mutate()}
          className={btnPrimary}
        >
          Block
        </button>
      </div>
      <StateNote
        loading={blocked.isLoading}
        error={blocked.isError ? blocked.error : undefined}
        empty={!blocked.isLoading && (blocked.data?.length ?? 0) === 0}
        emptyText="No blocked names."
      />
      <ul className="mt-4 space-y-2">
        {blocked.data?.map((b) => (
          <li key={b.name} className="flex items-center justify-between gap-4">
            <span className="text-sm text-silver/80">{b.name}</span>
            <button
              type="button"
              onClick={() => removeMutation.mutate(b.name)}
              className={btnGhost}
            >
              Unblock
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
