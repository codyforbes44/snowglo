import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { MAX_BYTES } from "@/components/community/posts";
import { supabase } from "@/integrations/supabase/client";
import type { MemberProfile } from "@/lib/member";

export function PostForm({
  profile,
  userId,
}: {
  profile: (MemberProfile & { avatarUrl?: string | null }) | null;
  userId: string | null;
}) {
  const queryClient = useQueryClient();
  const memberName = profile?.display_name ?? null;
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const submit = useMutation({
    mutationFn: async () => {
      const author = (memberName ?? name).trim();
      const message = body.trim();
      if (!author || !message) throw new Error("Add your name and a message.");
      if (author.length > 60) throw new Error("Name must be 60 characters or fewer.");
      if (message.length > 2000)
        throw new Error("Message must be 2000 characters or fewer.");

      let mediaPath: string | null = null;
      let mediaType: string | null = null;

      if (file) {
        const isImage = file.type.startsWith("image/");
        const isVideo = file.type.startsWith("video/");
        if (!isImage && !isVideo) throw new Error("Attach a photo or a video.");
        if (file.size > MAX_BYTES) throw new Error("File must be under 50 MB.");

        const ext =
          file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("community-media")
          .upload(path, file, { contentType: file.type, upsert: false });
        if (uploadError)
          throw new Error("That file couldn't be uploaded. Try another one.");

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
        memberName
          ? "Posted to the house."
          : "Sent. First-time posters are reviewed before appearing.",
      );
      void queryClient.invalidateQueries({ queryKey: ["community-posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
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
        <div className="flex min-w-0 items-center gap-3">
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
            autoComplete="name"
            className="mt-2 min-h-12 w-full border border-bone/20 bg-ink px-4 text-base text-bone outline-none focus:border-accent-gold sm:text-sm"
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
          className="mt-2 w-full border border-bone/20 bg-ink px-4 py-3 text-base leading-relaxed text-bone outline-none focus:border-accent-gold sm:text-sm"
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
          className="mt-2 block w-full text-sm text-silver/70 file:mr-4 file:min-h-11 file:border file:border-bone/20 file:bg-transparent file:px-4 file:py-2 file:font-mono file:text-[11px] file:uppercase file:tracking-[0.2em] file:text-bone"
        />
      </div>

      <button
        type="submit"
        disabled={submit.isPending}
        className="pride-glow min-h-12 w-full bg-bone px-8 font-mono text-[12px] uppercase tracking-[0.2em] text-ink disabled:opacity-60 sm:w-auto"
      >
        {submit.isPending ? "Posting…" : "Post to the house"}
      </button>

      <p aria-live="polite" className="sr-only">
        {submit.isPending
          ? "Posting your update."
          : submit.isSuccess
            ? "Your update was sent."
            : submit.isError
              ? "Your update could not be sent."
              : ""}
      </p>

      <p className="text-xs leading-relaxed text-silver/50">
        Anything you post is public. Please don't share personal details you wouldn't
        want others to see.
      </p>
    </form>
  );
}
