import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { fetchReplies } from "@/components/community/posts";
import { supabase } from "@/integrations/supabase/client";

export function ReplyThread({
  postId,
  memberName,
}: {
  postId: string;
  memberName: string | null;
}) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");

  const { data: replies, isLoading } = useQuery({
    queryKey: ["community-replies", postId],
    queryFn: () => fetchReplies(postId),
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
        memberName
          ? "Reply posted."
          : "Reply sent. First-time posters are reviewed before appearing.",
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
            <li key={reply.id} className="min-w-0 border-l border-bone/15 pl-3 sm:pl-4">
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
                className="min-h-11 w-full border border-bone/20 bg-ink px-3 text-base text-bone outline-none focus:border-accent-gold sm:text-sm"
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
            className="w-full border border-bone/20 bg-ink px-3 py-2 text-base leading-relaxed text-bone outline-none focus:border-accent-gold sm:text-sm"
          />
          <button
            type="submit"
            disabled={send.isPending}
            className="min-h-11 w-full border border-bone/25 px-5 font-mono text-[10px] uppercase tracking-[0.2em] text-bone disabled:opacity-60 sm:w-auto"
          >
            {send.isPending ? "Sending…" : "Post reply"}
          </button>
          <p aria-live="polite" className="sr-only">
            {send.isSuccess ? "Reply posted." : send.isError ? "Reply failed." : ""}
          </p>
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
