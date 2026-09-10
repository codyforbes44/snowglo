type MinimalClient = {
  rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }>;
};

/** Every admin handler calls this first — being signed in is not enough. */
export async function assertAdmin(context: { supabase: unknown; userId: string }) {
  const client = context.supabase as MinimalClient;
  const { data } = await client.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (data !== true) throw new Error("Forbidden");
}
