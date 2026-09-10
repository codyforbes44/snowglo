import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { PanelHeader, StateNote, btnDanger, btnPrimary } from "@/components/admin/ui";
import {
  deleteSubscriber,
  exportSubscribersCsv,
  listSubscribers,
} from "@/lib/admin-inbox.functions";

export function SubscribersPanel() {
  const queryClient = useQueryClient();
  const load = useServerFn(listSubscribers);
  const remove = useServerFn(deleteSubscriber);
  const exportCsv = useServerFn(exportSubscribersCsv);

  const subs = useQuery({
    queryKey: ["admin-subscribers"],
    queryFn: () => load({ data: undefined }),
    retry: false,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: () => {
      toast.success("Subscriber removed.");
      void queryClient.invalidateQueries({ queryKey: ["admin-subscribers"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const exportMutation = useMutation({
    mutationFn: () => exportCsv({ data: undefined }),
    onSuccess: ({ csv }) => {
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "snowglo-subscribers.csv";
      a.click();
      URL.revokeObjectURL(url);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-8">
      <PanelHeader
        title="Mailing list"
        hint="Everyone who signed up for SnowGlo news."
      >
        <button
          type="button"
          disabled={exportMutation.isPending}
          onClick={() => exportMutation.mutate()}
          className={btnPrimary}
        >
          Export CSV
        </button>
      </PanelHeader>

      <StateNote
        loading={subs.isLoading}
        error={subs.isError ? subs.error : undefined}
        empty={!subs.isLoading && (subs.data?.length ?? 0) === 0}
        emptyText="No sign-ups yet."
      />

      <ul className="divide-y divide-bone/10 border border-bone/10">
        {subs.data?.map((s) => (
          <li
            key={s.id}
            className="grid gap-3 p-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-4"
          >
            <div className="min-w-0">
              <p className="truncate text-sm text-bone">{s.email}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
                {s.source} · {new Date(s.created_at).toLocaleDateString()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (confirm(`Remove ${s.email}?`)) deleteMutation.mutate(s.id);
              }}
              className={btnDanger}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
