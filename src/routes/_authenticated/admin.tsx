import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { lazy, Suspense, useEffect, useRef, useState } from "react";

const CommunityPanel = lazy(() =>
  import("@/components/admin/CommunityPanel").then((m) => ({ default: m.CommunityPanel })),
);
const MembersPanel = lazy(() =>
  import("@/components/admin/MembersPanel").then((m) => ({ default: m.MembersPanel })),
);
const MessagesPanel = lazy(() =>
  import("@/components/admin/MessagesPanel").then((m) => ({ default: m.MessagesPanel })),
);
const OverviewPanel = lazy(() =>
  import("@/components/admin/OverviewPanel").then((m) => ({ default: m.OverviewPanel })),
);
const PeoplePanel = lazy(() =>
  import("@/components/admin/PeoplePanel").then((m) => ({ default: m.PeoplePanel })),
);
const ShopPanel = lazy(() =>
  import("@/components/admin/ShopPanel").then((m) => ({ default: m.ShopPanel })),
);
const SubscribersPanel = lazy(() =>
  import("@/components/admin/SubscribersPanel").then((m) => ({ default: m.SubscribersPanel })),
);
import { Container, PageHeading } from "@/components/Container";
import { supabase } from "@/integrations/supabase/client";
import { ensureAdminAccess } from "@/lib/admin.functions";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "community", label: "Community" },
  { id: "members", label: "Members" },
  { id: "messages", label: "Messages" },
  { id: "subscribers", label: "Mailing list" },
  { id: "shop", label: "Shop" },
  { id: "people", label: "People" },
] as const;

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Control Centre | SnowGlo" },
      { name: "description", content: "Private SnowGlo management." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Control Centre | SnowGlo" },
      { property: "og:description", content: "Private SnowGlo management." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const ensureAccess = useServerFn(ensureAdminAccess);
  const [tab, setTab] = useState<string>("overview");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    tabRefs.current[tab]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [tab]);

  const access = useQuery({
    queryKey: ["admin-access"],
    queryFn: () => ensureAccess({ data: undefined }),
    retry: false,
  });

  const isAdmin = access.data?.isAdmin === true;

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <Container className="py-12 sm:py-16">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <PageHeading
          eyebrow="Admin"
          title="Control centre"
          intro="Everything on SnowGlo — the wall, the inbox, the mailing list, the shop and who has access."
        />
        <button
          type="button"
          onClick={signOut}
          className="min-h-11 border border-bone/25 px-5 font-mono text-[11px] uppercase tracking-[0.2em] text-silver hover:border-accent-gold hover:text-accent-gold"
        >
          Sign out
        </button>
      </div>

      {access.isLoading && (
        <p className="mt-12 font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60">
          Checking access…
        </p>
      )}

      {!access.isLoading && !isAdmin && (
        <p className="mt-12 max-w-lg text-sm leading-relaxed text-silver/75">
          This account isn't on the staff list. Sign in with jessica@snowglo.me,
          or ask for your address to be added.
        </p>
      )}

      {isAdmin && (
        <>
          <nav
            aria-label="Admin sections"
            className="sticky top-[4.5rem] z-30 -mx-5 mt-10 overflow-x-auto border-y border-bone/10 bg-ink/95 px-5 py-2 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none"
          >
            <ul className="flex min-w-max gap-2">
              {TABS.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    ref={(el) => {
                      tabRefs.current[t.id] = el;
                    }}
                    aria-current={tab === t.id ? "page" : undefined}
                    onClick={() => setTab(t.id)}
                    className={
                      tab === t.id
                        ? "min-h-11 border border-accent-gold px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-accent-gold"
                        : "min-h-11 border border-bone/15 px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/70 hover:border-bone/40 hover:text-bone"
                    }
                  >
                    {t.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-10">
            <Suspense
              fallback={
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60">
                  Loading…
                </p>
              }
            >
              {tab === "overview" && <OverviewPanel onGo={setTab} />}
              {tab === "community" && <CommunityPanel />}
              {tab === "members" && <MembersPanel />}
              {tab === "messages" && <MessagesPanel />}
              {tab === "subscribers" && <SubscribersPanel />}
              {tab === "shop" && <ShopPanel />}
              {tab === "people" && <PeoplePanel />}
            </Suspense>
          </div>
        </>
      )}
    </Container>
  );
}
