import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { Container, PageHeading } from "@/components/Container";
import { ProductGrid } from "@/components/ProductGrid";
import { productsQuery, sortProducts, SORT_OPTIONS, type SortKey } from "@/lib/queries";
import { COLLECTIONS } from "@/lib/shopify";

const DESCRIPTION =
  "Browse every SnowGlo piece — bodysuits, clubwear, lingerie and costumes, with discreet delivery and fit guidance.";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop All | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Shop All | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const [sort, setSort] = useState<SortKey>("featured");
  const { data, isLoading, isError } = useQuery(productsQuery("all"));

  const products = useMemo(() => sortProducts(data ?? [], sort), [data, sort]);

  return (
    <Container className="py-12 sm:py-16">
      <PageHeading
        eyebrow="Shop"
        title="Every piece"
        intro="The full SnowGlo selection, hand-picked by Jessica. Discreet delivery on every order."
      />

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-bone/10 py-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60">
          {isLoading ? "Loading…" : `${products.length} piece${products.length === 1 ? "" : "s"}`}
        </p>
        <label className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60">
          Sort
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="min-h-11 border border-bone/20 bg-ink px-3 font-mono text-[11px] uppercase tracking-[0.15em] text-bone"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <nav
        aria-label="Collections"
        className="mt-6 flex flex-wrap gap-x-6 gap-y-3 font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60"
      >
        {COLLECTIONS.map((c) => (
          <Link
            key={c.handle}
            to="/collections/$handle"
            params={{ handle: c.handle }}
            className="hover:text-accent-gold"
          >
            {c.name}
          </Link>
        ))}
      </nav>

      <div className="mt-12">
        <ProductGrid
          products={products}
          isLoading={isLoading}
          isError={isError}
          emptyMessage="Tell me what you'd like to sell and I'll add it to the shop."
        />
      </div>
    </Container>
  );
}
