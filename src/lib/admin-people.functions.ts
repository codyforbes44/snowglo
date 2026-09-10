import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin } from "@/lib/admin-guard";

export type AdminAccount = {
  id: string;
  email: string;
  createdAt: string;
  lastSignInAt: string | null;
  confirmed: boolean;
  isAdmin: boolean;
  isSelf: boolean;
};

export const listAccounts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminAccount[]> => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: users, error } = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 200,
    });
    if (error) throw new Error("Accounts couldn't be loaded.");

    const { data: roles } = await supabaseAdmin
      .from("user_roles")
      .select("user_id, role");
    const admins = new Set(
      (roles ?? []).filter((r) => r.role === "admin").map((r) => r.user_id),
    );

    return users.users.map((u) => ({
      id: u.id,
      email: u.email ?? "—",
      createdAt: u.created_at,
      lastSignInAt: u.last_sign_in_at ?? null,
      confirmed: Boolean(u.email_confirmed_at),
      isAdmin: admins.has(u.id),
      isSelf: u.id === context.userId,
    }));
  });

export const grantAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { userId: string }) => {
    if (!input?.userId) throw new Error("Missing account.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: data.userId, role: "admin" }, { onConflict: "user_id,role" });
    if (error) throw new Error("That change couldn't be saved.");
    return { ok: true };
  });

export const revokeAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { userId: string }) => {
    if (!input?.userId) throw new Error("Missing account.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    if (data.userId === context.userId) {
      throw new Error("You can't remove your own admin access.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("user_roles")
      .delete()
      .eq("user_id", data.userId)
      .eq("role", "admin");
    if (error) throw new Error("That change couldn't be saved.");
    return { ok: true };
  });

export const deleteAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { userId: string }) => {
    if (!input?.userId) throw new Error("Missing account.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    if (data.userId === context.userId) {
      throw new Error("You can't delete your own account.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.userId);
    if (error) throw new Error("That account couldn't be removed.");
    return { ok: true };
  });

export const listAllowlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ email: string; created_at: string }[]> => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("admin_allowlist")
      .select("email, created_at")
      .order("created_at", { ascending: true });
    if (error) throw new Error("The allow-list couldn't be loaded.");
    return (data ?? []) as { email: string; created_at: string }[];
  });

export const addAllowlistEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { email: string }) => {
    const email = input.email?.trim().toLowerCase() ?? "";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Enter a valid email.");
    return { email };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("admin_allowlist")
      .upsert({ email: data.email }, { onConflict: "email" });
    if (error) throw new Error("That email couldn't be added.");
    return { ok: true };
  });

export const removeAllowlistEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { email: string }) => {
    if (!input?.email) throw new Error("Missing email.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const email = data.email.toLowerCase();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: claims } = await supabaseAdmin.auth.admin.getUserById(context.userId);
    if (claims.user?.email?.toLowerCase() === email) {
      throw new Error("You can't remove your own address.");
    }
    const { error } = await supabaseAdmin
      .from("admin_allowlist")
      .delete()
      .eq("email", email);
    if (error) throw new Error("That email couldn't be removed.");
    return { ok: true };
  });

export const getAdminOverview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [posts, replies, hidden, messages, unread, subscribers] = await Promise.all([
      supabaseAdmin.from("community_posts").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("community_replies").select("id", { count: "exact", head: true }),
      supabaseAdmin
        .from("community_posts")
        .select("id", { count: "exact", head: true })
        .eq("hidden", true),
      supabaseAdmin.from("contact_messages").select("id", { count: "exact", head: true }),
      supabaseAdmin
        .from("contact_messages")
        .select("id", { count: "exact", head: true })
        .eq("handled", false),
      supabaseAdmin
        .from("newsletter_subscribers")
        .select("id", { count: "exact", head: true }),
    ]);

    return {
      posts: posts.count ?? 0,
      replies: replies.count ?? 0,
      hiddenPosts: hidden.count ?? 0,
      messages: messages.count ?? 0,
      unreadMessages: unread.count ?? 0,
      subscribers: subscribers.count ?? 0,
    };
  });
