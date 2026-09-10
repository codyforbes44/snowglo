import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import {
  PanelHeader,
  StateNote,
  btnDanger,
  btnGhost,
  btnPrimary,
} from "@/components/admin/ui";
import {
  approveAuthor,
  approvePendingItem,
  listApprovedAuthors,
  listPendingItems,
  rejectPendingItem,
  removeApprovedAuthor,
} from "@/lib/admin-members.functions";

function when(value: string) {
  return new Date(value).toLocaleString();
}

export function MembersPanel() {
  const queryClient = useQueryClient();
  const loadPending = useServerFn(listPendingItems);
  const loadApproved = useServerFn(listApprovedAuthors);
  const approveName = useServerFn(approveAuthor);
  const approveOne = useServerFn(approvePendingItem);
  const rejectOne = useServerFn(rejectPendingItem);
  const removeName = useServerFn(removeApprovedAuthor);

  const pending = useQuery({
    queryKey: ["admin-pending"],
    queryFn: () => loadPending({ data: undefined }),
    retry: false,
  });

  const approved = useQuery({
    queryKey: ["admin-approved-authors"],
    queryFn: () => loadApproved({ data: undefined }),
    retry: false,
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-pending"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-approved-authors"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-posts"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
  };

  const approveMemberMutation = useMutation({
    mutationFn: (name: string) => approveName({ data: { name } }),
    onSuccess: () => {
      toast.success("Member approved.");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const approveItemMutation = useMutation({
    mutationFn: (v: { kind: "post" | "reply"; id: string }) => approveOne({ data: v }),
    onSuccess: () => {
      toast.success("Published.");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rejectMutation = useMutation({
    mutationFn: (v: { kind: "post" | "reply"; id: string }) => rejectOne({ data: v }),
    onSuccess: () => {
      toast.success("Removed.");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const removeMutation = useMutation({
    mutationFn: (name: string) => removeName({ data: { name } }),
    onSuccess: () => {
      toast.success("Member removed from the approved list.");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const items = pending.data ?? [];

  return (
    <div className="space-y-10">
      <section>
        <PanelHeader
          title="Waiting for approval"
          hint="A first post or reply from a new name is held back until you approve it. Approving the member also publishes everything else they have waiting."
        >
          <button
            type="button"
            className={btnGhost}
            onClick={() => void pending.refetch()}
            disabled={pending.isFetching}
          >
            Refresh
          </button>
        </PanelHeader>

        <StateNote
          loading={pending.isLoading}
          error={pending.error}
          empty={!pending.isLoading && !pending.error && items.length === 0}
          emptyText="Nothing is waiting. New names will appear here."
        />

        <ul className="mt-6 space-y-4">
          {items.map((item) => (
            <li key={`${item.kind}-${item.id}`} className="border border-bone/10 p-4">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone">
                  {item.author_name}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/45">
                  {item.kind === "post" ? "New post" : "Reply"} · {when(item.created_at)}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-silver/80">
                {item.body}
              </p>

              {item.mediaUrl && item.media_type === "image" && (
                <img
                  src={item.mediaUrl}
                  alt={`Attachment from ${item.author_name}`}
                  loading="lazy"
                  className="mt-4 max-h-64 w-auto border border-bone/10 object-cover"
                />
              )}
              {item.mediaUrl && item.media_type === "video" && (
                <video
                  src={item.mediaUrl}
                  controls
                  className="mt-4 max-h-64 w-full border border-bone/10"
                />
              )}

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  className={btnPrimary}
                  onClick={() => approveMemberMutation.mutate(item.author_name)}
                  disabled={approveMemberMutation.isPending}
                >
                  Approve member
                </button>
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() =>
                    approveItemMutation.mutate({ kind: item.kind, id: item.id })
                  }
                  disabled={approveItemMutation.isPending}
                >
                  Publish this only
                </button>
                <button
                  type="button"
                  className={btnDanger}
                  onClick={() => rejectMutation.mutate({ kind: item.kind, id: item.id })}
                  disabled={rejectMutation.isPending}
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <PanelHeader
          title="Approved members"
          hint="These names post straight to the wall. Remove a name and their next post waits for approval again."
        />

        <StateNote
          loading={approved.isLoading}
          error={approved.error}
          empty={
            !approved.isLoading && !approved.error && (approved.data?.length ?? 0) === 0
          }
          emptyText="No approved members yet."
        />

        <ul className="mt-6 space-y-2">
          {(approved.data ?? []).map((a) => (
            <li
              key={a.name}
              className="flex flex-wrap items-center justify-between gap-3 border border-bone/10 px-4 py-3"
            >
              <span className="text-sm text-bone">{a.name}</span>
              <button
                type="button"
                className={btnDanger}
                onClick={() => removeMutation.mutate(a.name)}
                disabled={removeMutation.isPending}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
