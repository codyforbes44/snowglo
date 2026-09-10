import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";

import { PanelHeader, StateNote, btnDanger, btnGhost } from "@/components/admin/ui";
import {
  deleteContactMessage,
  listContactMessages,
  setMessageHandled,
} from "@/lib/admin-inbox.functions";

export function MessagesPanel() {
  const queryClient = useQueryClient();
  const load = useServerFn(listContactMessages);
  const setHandled = useServerFn(setMessageHandled);
  const remove = useServerFn(deleteContactMessage);
  const [onlyUnread, setOnlyUnread] = useState(false);

  const messages = useQuery({
    queryKey: ["admin-messages"],
    queryFn: () => load({ data: undefined }),
    retry: false,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-messages"] });

  const handledMutation = useMutation({
    mutationFn: (v: { id: string; handled: boolean }) => setHandled({ data: v }),
    onSuccess: () => void refresh(),
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: () => {
      toast.success("Message removed.");
      void refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = (messages.data ?? []).filter((m) => (onlyUnread ? !m.handled : true));

  return (
    <div className="space-y-8">
      <PanelHeader title="Messages" hint="Everything sent through the contact form.">
        <button
          type="button"
          onClick={() => setOnlyUnread((v) => !v)}
          className={btnGhost}
        >
          {onlyUnread ? "Show all" : "Show unhandled"}
        </button>
      </PanelHeader>

      <StateNote
        loading={messages.isLoading}
        error={messages.isError ? messages.error : undefined}
        empty={!messages.isLoading && rows.length === 0}
        emptyText="No messages yet."
      />

      <ul className="space-y-5">
        {rows.map((m) => (
          <li key={m.id} className="border border-bone/10 p-5">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone">
                {m.name}
              </span>
              <a
                href={`mailto:${m.email}`}
                className="min-w-0 break-all text-sm text-accent-gold underline underline-offset-4"
              >
                {m.email}
              </a>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
                {new Date(m.created_at).toLocaleString()}
              </span>
              {!m.handled && (
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-gold">
                  New
                </span>
              )}
            </div>
            <p className="mt-3 font-display text-lg italic">{m.subject}</p>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-silver/80">
              {m.message}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  handledMutation.mutate({ id: m.id, handled: !m.handled })
                }
                className={btnGhost}
              >
                {m.handled ? "Mark unhandled" : "Mark handled"}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm("Delete this message?")) deleteMutation.mutate(m.id);
                }}
                className={btnDanger}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
