import { useQuery } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

export type MemberProfile = {
  id: string;
  display_name: string;
  avatar_path: string | null;
  avatarUrl: string | null;
};

const BUCKET = "community-media";

/** Signs a batch of storage paths and returns a path -> url map. */
export async function signPaths(paths: string[]): Promise<Map<string, string>> {
  const unique = Array.from(new Set(paths.filter(Boolean)));
  if (unique.length === 0) return new Map();
  const { data } = await supabase.storage.from(BUCKET).createSignedUrls(unique, 60 * 60);
  const pairs: [string, string][] = [];
  for (const entry of data ?? []) {
    if (entry.path && entry.signedUrl) pairs.push([entry.path, entry.signedUrl]);
  }
  return new Map(pairs);


}

/** Current Supabase session, kept in sync with auth changes. */
export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setReady(true);
    });
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return { session, ready };
}

/** Session plus the signed-in member's house profile (name + photo). */
export function useMember() {
  const { session, ready } = useSession();
  const userId = session?.user.id ?? null;

  const { data, isLoading } = useQuery({
    queryKey: ["member-profile", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<MemberProfile | null> => {
      const { data: row, error } = await supabase
        .from("profiles")
        .select("id, display_name, avatar_path")
        .eq("id", userId!)
        .maybeSingle();
      if (error) throw error;
      if (!row) return null;
      const urls = row.avatar_path ? await signPaths([row.avatar_path]) : new Map();
      return {
        id: row.id,
        display_name: row.display_name,
        avatar_path: row.avatar_path,
        avatarUrl: row.avatar_path ? (urls.get(row.avatar_path) ?? null) : null,
      };
    },
  });

  return {
    session,
    userId,
    email: session?.user.email ?? null,
    profile: data ?? null,
    loading: !ready || (Boolean(userId) && isLoading),
  };
}
