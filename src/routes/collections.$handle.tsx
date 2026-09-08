import { useQuery } from "@tanstack/react-query";
import { createFileRoute, notFound, Link } from "@tanstack/react-router";

import { EmptyProducts, ProductCard } from "@/components/ProductCard";
import { fetchProducts, getCollection, COLLECTIONS } from "@/lib/shopify";

export const Route = createFileRoute("/collections/$handle")({
  loader: ({ params }) => {
    const collection = getCollection(params.handle);
    if (!collection) throw notFound();
    return collection;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Collection unavailable | SnowGlo" }, { name: "robots", content: "noindex" }],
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
    <div className="mx-auto max-w-6xl px-6 py-32 text-center">
      <h1 className="font-display text-4xl italic">Collection not found</h1>
      <Link to="/" className="mt-6 inline-block font-mono text-[10px] uppercase tracking-[0.25em] text-accent-gold">
        Back home
      </Link>
    </div>
  ),
  errorComponent: () => (
    <div className="mx-auto max-w-6xl px-6 py-32 text-center">
      <h1 className="font-display text-4xl italic">This page didn't load</h1>
    </div>
  ),
});

function CollectionPage() {
  const collection = Route.useLoaderData();
  const { data, isLoading } = useQuery({
    queryKey: ["products", collection.handle],
    queryFn: () => fetchProducts(collection.query),
  });

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-silver">
        Collection
      </p>
      <h1 className="mb-3 mt-4 font-display text-5xl italic">{collection.name}</h1>
      <p className="mb-12 max-w-md text-sm text-silver/70">{collection.blurb}</p>

      <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse bg-bone/5" />
          ))
        ) : data && data.length > 0 ? (
          data.map((p) => <ProductCard key={p.node.id} product={p} />)
        ) : (
          <EmptyProducts message="Tell me what to stock in this collection and I'll add it." />
        )}
      </div>

      <div className="mt-20 flex flex-wrap gap-5 border-t border-bone/10 pt-8">
        {COLLECTIONS.filter((c) => c.handle !== collection.handle).map((c) => (
          <Link
            key={c.handle}
            to="/collections/$handle"
            params={{ handle: c.handle }}
            className="font-mono text-[10px] uppercase tracking-[0.25em] text-silver/60 hover:text-accent-gold"
          >
            {c.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
