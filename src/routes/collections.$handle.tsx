import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { Container, PageHeading } from "@/components/Container";
import { ProductGrid } from "@/components/ProductGrid";
import { productsQuery, sortProducts, SORT_OPTIONS, type SortKey } from "@/lib/queries";
import { COLLECTIONS, getCollection } from "@/lib/shopify";

export const Route = createFileRoute("/collections/$handle")({
  loader: ({ params }) => {
    const collection = getCollection(params.handle);
    if (!collection) throw notFound();
    return collection;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Collection unavailable | SnowGlo" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const title = `${loaderData.name} | SnowGlo`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.blurb },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.blurb },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: CollectionPage,
  notFoundComponent: () => (
    <Container className="py-28 text-center">
      <h1 className="font-display text-4xl italic">Collection not found</h1>
      <Link
        to="/shop"
        className="mt-8 inline-block min-h-11 border border-bone/20 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.25em] text-accent-gold"
      >
        Browse the shop
      </Link>
    </Container>
  ),
  errorComponent: () => (
    <Container className="py-28 text-center">
      <h1 className="font-display text-4xl italic">This page didn't load</h1>
    </Container>
  ),
});

function CollectionPage() {
  const collection = Route.useLoaderData();
  const [sort, setSort] = useState<SortKey>("featured");
  const { data, isLoading, isError } = useQuery(
    productsQuery(collection.handle, collection.query),
  );
  const products = useMemo(() => sortProducts(data ?? [], sort), [data, sort]);

  return (
    <Container className="py-12 sm:py-16">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-silver/50"
      >
        <Link to="/shop" className="hover:text-accent-gold">
          Shop
        </Link>
        <span className="px-2">/</span>
        <span className="text-silver/80">{collection.name}</span>
      </nav>

      <PageHeading eyebrow="Collection" title={collection.name} intro={collection.blurb} />

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-bone/10 py-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60">
          {isLoading
            ? "Loading…"
            : `${products.length} piece${products.length === 1 ? "" : "s"}`}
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

      <div className="mt-12">
        <ProductGrid
          products={products}
          isLoading={isLoading}
          isError={isError}
          emptyMessage="Tell me what to stock in this collection and I'll add it."
        />
      </div>

      <nav
        aria-label="Other collections"
        className="mt-20 flex flex-wrap gap-x-6 gap-y-3 border-t border-bone/10 pt-8 font-mono text-[11px] uppercase tracking-[0.25em] text-silver/60"
      >
        {COLLECTIONS.filter((c) => c.handle !== collection.handle).map((c) => (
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
    </Container>
  );
}
