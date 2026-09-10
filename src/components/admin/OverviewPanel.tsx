import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { PanelHeader, StateNote } from "@/components/admin/ui";
import { getAdminOverview } from "@/lib/admin-people.functions";

export function OverviewPanel({ onGo }: { onGo: (tab: string) => void }) {
  const load = useServerFn(getAdminOverview);
  const stats = useQuery({
    queryKey: ["admin-overview"],
    queryFn: () => load({ data: undefined }),
    retry: false,
  });

  const cards = [
    { label: "Community posts", value: stats.data?.posts, tab: "community" },
    { label: "Replies", value: stats.data?.replies, tab: "community" },
    { label: "Hidden posts", value: stats.data?.hiddenPosts, tab: "community" },
    { label: "Messages", value: stats.data?.messages, tab: "messages" },
    { label: "Unhandled messages", value: stats.data?.unreadMessages, tab: "messages" },
    { label: "Mailing list", value: stats.data?.subscribers, tab: "subscribers" },
  ];

  return (
    <div className="space-y-8">
      <PanelHeader
        title="Overview"
        hint="A quick read on the wall, the inbox and the mailing list."
      />
      <StateNote
        loading={stats.isLoading}
        error={stats.isError ? stats.error : undefined}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => onGo(c.tab)}
            className="border border-bone/10 p-5 text-left transition-colors hover:border-accent-gold"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/50">
              {c.label}
            </span>
            <span className="mt-3 block font-display text-4xl italic text-bone">
              {c.value ?? "—"}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
