import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Container, PageHeading } from "@/components/Container";
import { supabase } from "@/integrations/supabase/client";
import { useMember } from "@/lib/member";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

export const Route = createFileRoute("/member")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Your House Profile | SnowGlo" },
      { name: "description", content: "Set the name and photo other Cuddle House members see." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Your House Profile | SnowGlo" },
      { property: "og:description", content: "Set the name and photo other Cuddle House members see." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MemberPage,
});

const inputClass =
  "min-h-12 w-full border border-bone/20 bg-transparent px-4 text-sm text-bone outline-none placeholder:text-silver/40 focus:border-accent-gold";

function MemberPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { userId, email, profile, loading } = useMember();

  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const seeded = useRef(false);

  useEffect(() => {
    if (!loading && !userId) void navigate({ to: "/auth", replace: true });
  }, [loading, userId, navigate]);

  useEffect(() => {
    if (profile && !seeded.current) {
      seeded.current = true;
      setName(profile.display_name);
    }
  }, [profile]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    const displayName = name.trim();
    if (!displayName) {
      toast.error("Choose a name the house will see.");
      return;
    }
    setBusy(true);
    try {
      let avatarPath = profile?.avatar_path ?? null;

      if (file) {
        if (!file.type.startsWith("image/")) throw new Error("Choose a photo file.");
        if (file.size > MAX_AVATAR_BYTES) throw new Error("Photo must be under 5 MB.");
        const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
        const path = `avatars/${userId}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("community-media")
          .upload(path, file, { contentType: file.type, upsert: false });
        if (uploadError) throw new Error("That photo couldn't be uploaded. Try another one.");
        avatarPath = path;
      }

      const { error } = await supabase
        .from("profiles")
        .upsert({ id: userId, display_name: displayName, avatar_path: avatarPath });
      if (error) throw new Error("Your profile couldn't be saved. Please try again.");

      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      await queryClient.invalidateQueries({ queryKey: ["member-profile", userId] });
      await queryClient.invalidateQueries({ queryKey: ["community-posts"] });
      toast.success(profile ? "Profile updated." : "Welcome to the house.");
      if (!profile) await navigate({ to: "/community" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function onSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  if (loading) {
    return (
      <Container className="py-16 sm:py-24">
        <p className="text-sm text-silver/60">Loading your profile…</p>
      </Container>
    );
  }

  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-md">
        <PageHeading
          eyebrow="Cuddle House"
          title={profile ? "Your house profile" : "Finish joining the house"}
          intro="This is the name and photo other members see beside everything you post."
        />

        <form onSubmit={onSubmit} className="mt-10 space-y-5">
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border border-bone/20 bg-bone/5">
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt=""
                  className="h-full w-full object-cover"
                  width={64}
                  height={64}
                />
              ) : (
                <span className="pride-dot h-3 w-3" aria-hidden="true" />
              )}
            </span>
            <p className="min-w-0 break-words text-xs leading-relaxed text-silver/50">
              Signed in as {email}
            </p>
          </div>

          <div>
            <label
              htmlFor="member-name"
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/70"
            >
              Display name
            </label>
            <input
              id="member-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              required
              placeholder="What should we call you?"
              className={`mt-2 ${inputClass}`}
            />
          </div>

          <div>
            <label
              htmlFor="member-avatar"
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/70"
            >
              Profile photo (optional, max 5 MB)
            </label>
            <input
              id="member-avatar"
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="mt-2 block w-full text-sm text-silver/70 file:mr-4 file:border file:border-bone/20 file:bg-transparent file:px-4 file:py-2 file:font-mono file:text-[11px] file:uppercase file:tracking-[0.2em] file:text-bone"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="pride-glow min-h-12 w-full bg-bone px-6 font-mono text-[12px] uppercase tracking-[0.2em] text-ink disabled:opacity-60"
          >
            {busy ? "Saving…" : profile ? "Save profile" : "Join the house"}
          </button>
        </form>

        <div className="mt-10 border-t border-bone/10 pt-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/50">
            Your account
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Link
              to="/orders"
              className="pride-glow flex min-h-14 items-center justify-between border border-bone/15 px-4 text-sm text-bone hover:border-accent-gold/50"
            >
              My orders
              <span aria-hidden="true" className="text-accent-gold">
                →
              </span>
            </Link>
            <Link
              to="/my-posts"
              className="pride-glow flex min-h-14 items-center justify-between border border-bone/15 px-4 text-sm text-bone hover:border-accent-gold/50"
            >
              My posts
              <span aria-hidden="true" className="text-accent-gold">
                →
              </span>
            </Link>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-silver/50">
            Orders you place with this email address appear under My orders with their delivery
            status and tracking as soon as they ship.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-6">
          <Link
            to="/community"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent-gold"
          >
            Go to the wall
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60 hover:text-accent-gold"
          >
            Sign out
          </button>
        </div>
      </div>
    </Container>
  );
}
