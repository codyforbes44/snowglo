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
} from "@/components/admin/ui";
import {
  addAllowlistEmail,
  deleteAccount,
  grantAdmin,
  listAccounts,
  listAllowlist,
  removeAllowlistEmail,
  revokeAdmin,
} from "@/lib/admin-people.functions";

export function PeoplePanel() {
  const queryClient = useQueryClient();
  const loadAccounts = useServerFn(listAccounts);
  const grant = useServerFn(grantAdmin);
  const revoke = useServerFn(revokeAdmin);
  const removeAccount = useServerFn(deleteAccount);

  const accounts = useQuery({
    queryKey: ["admin-accounts"],
    queryFn: () => loadAccounts({ data: undefined }),
    retry: false,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-accounts"] });

  const roleMutation = useMutation({
    mutationFn: (v: { userId: string; makeAdmin: boolean }) =>
      v.makeAdmin ? grant({ data: { userId: v.userId } }) : revoke({ data: { userId: v.userId } }),
    onSuccess: () => {
      toast.success("Access updated.");
      void refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (userId: string) => removeAccount({ data: { userId } }),
    onSuccess: () => {
      toast.success("Account removed.");
      void refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-8">
      <PanelHeader
        title="People"
        hint="Accounts that can sign in, and who has staff access."
      />

      <StateNote
        loading={accounts.isLoading}
        error={accounts.isError ? accounts.error : undefined}
        empty={!accounts.isLoading && (accounts.data?.length ?? 0) === 0}
        emptyText="No accounts yet."
      />

      <ul className="divide-y divide-bone/10 border border-bone/10">
        {accounts.data?.map((a) => (
          <li
            key={a.id}
            className="grid gap-3 p-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-4"
          >
            <div className="min-w-0">
              <p className="truncate text-sm text-bone">
                {a.email}
                {a.isSelf && (
                  <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.2em] text-accent-gold">
                    You
                  </span>
                )}
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
                {a.isAdmin ? "Staff" : "Visitor"} ·{" "}
                {a.confirmed ? "confirmed" : "unconfirmed"} · last seen{" "}
                {a.lastSignInAt ? new Date(a.lastSignInAt).toLocaleDateString() : "never"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={a.isSelf && a.isAdmin}
                onClick={() =>
                  roleMutation.mutate({ userId: a.id, makeAdmin: !a.isAdmin })
                }
                className={btnGhost}
              >
                {a.isAdmin ? "Remove staff access" : "Make staff"}
              </button>
              <button
                type="button"
                disabled={a.isSelf}
                onClick={() => {
                  if (confirm(`Delete the account for ${a.email}?`)) {
                    deleteMutation.mutate(a.id);
                  }
                }}
                className={btnDanger}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      <Allowlist />
    </div>
  );
}

function Allowlist() {
  const queryClient = useQueryClient();
  const load = useServerFn(listAllowlist);
  const add = useServerFn(addAllowlistEmail);
  const remove = useServerFn(removeAllowlistEmail);
  const [email, setEmail] = useState("");

  const list = useQuery({
    queryKey: ["admin-allowlist"],
    queryFn: () => load({ data: undefined }),
    retry: false,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-allowlist"] });

  const addMutation = useMutation({
    mutationFn: () => add({ data: { email } }),
    onSuccess: () => {
      setEmail("");
      toast.success("Address added.");
      void refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const removeMutation = useMutation({
    mutationFn: (e: string) => remove({ data: { email: e } }),
    onSuccess: () => {
      toast.success("Address removed.");
      void refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <section className="border border-bone/10 p-5">
      <h3 className="font-display text-xl italic">Staff addresses</h3>
      <p className="mt-2 text-sm leading-relaxed text-silver/60">
        Only these addresses can open this control centre.
      </p>
      <div className="mt-4 flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@snowglo.me"
          className={inputBase}
        />
        <button
          type="button"
          disabled={!email.trim() || addMutation.isPending}
          onClick={() => addMutation.mutate()}
          className={btnPrimary}
        >
          Add
        </button>
      </div>
      <StateNote
        loading={list.isLoading}
        error={list.isError ? list.error : undefined}
        empty={!list.isLoading && (list.data?.length ?? 0) === 0}
        emptyText="No addresses yet."
      />
      <ul className="mt-4 space-y-2">
        {list.data?.map((row) => (
          <li key={row.email} className="flex items-center justify-between gap-4">
            <span className="text-sm text-silver/80">{row.email}</span>
            <button
              type="button"
              onClick={() => removeMutation.mutate(row.email)}
              className={btnGhost}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
