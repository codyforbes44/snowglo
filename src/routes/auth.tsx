import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Container, PageHeading } from "@/components/Container";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Join the Cuddle House | SnowGlo" },
      { name: "description", content: "Create your Cuddle House account or sign in to post photos and videos." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Join the Cuddle House | SnowGlo" },
      { property: "og:description", content: "Create your Cuddle House account or sign in to post photos and videos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const inputClass =
  "min-h-12 w-full border border-bone/20 bg-transparent px-4 text-sm text-bone outline-none placeholder:text-silver/40 focus:border-accent-gold";

/** Sends a member to their profile setup, the wall, or the admin desk. */
async function landAfterAuth(navigate: ReturnType<typeof useNavigate>) {
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    await navigate({ to: "/member", replace: true });
    return;
  }

  const { data: isAdmin } = await supabase.rpc("has_role", {
    _user_id: user.id,
    _role: "admin",
  });

  await navigate({ to: isAdmin ? "/admin" : "/community", replace: true });
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) throw error;
        if (!data.session) {
          setNotice("Check your email and click the confirmation link, then sign in.");
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
      }
      await landAfterAuth(navigate);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  }

  async function onGoogle() {
    setBusy(true);
    setNotice(null);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) throw result.error;
      if (result.redirected) return;
      await landAfterAuth(navigate);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Google sign in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-md">
        <PageHeading
          eyebrow="Cuddle House"
          title={mode === "signin" ? "Sign in" : "Create your account"}
          intro="Members get their own name and photo on the wall, and their posts go up straight away."
        />


        <form onSubmit={onSubmit} className="mt-10 space-y-4">
          <div>
            <label htmlFor="email" className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/70">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`mt-2 ${inputClass}`}
            />
          </div>
          <div>
            <label htmlFor="password" className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/70">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`mt-2 ${inputClass}`}
            />
          </div>

          {notice && (
            <p className="text-sm leading-relaxed text-accent-gold">{notice}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="min-h-12 w-full bg-bone px-6 font-mono pride-glow text-[12px] uppercase tracking-[0.2em] text-ink disabled:opacity-60"
          >
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>

        <div className="mt-6 flex items-center gap-4">
          <span className="h-px flex-1 bg-bone/15" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">or</span>
          <span className="h-px flex-1 bg-bone/15" />
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={onGoogle}
          className="mt-6 min-h-12 w-full border border-bone/20 px-6 font-mono text-[12px] uppercase tracking-[0.2em] text-bone hover:border-accent-gold disabled:opacity-60"
        >
          Continue with Google
        </button>

        <button
          type="button"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setNotice(null);
          }}
          className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60 hover:text-accent-gold"
        >
          {mode === "signin" ? "New here? Join the house" : "Already a member? Sign in"}
        </button>
      </div>
    </Container>
  );
}
