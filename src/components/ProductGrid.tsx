import { EmptyProducts, ProductCard } from "@/components/ProductCard";
import type { ShopifyProduct } from "@/lib/shopify";

export function ProductGrid({
  products,
  isLoading,
  isError,
  emptyMessage,
  skeletonCount = 8,
  columns = 4,
}: {
  products?: ShopifyProduct[] | undefined;
  isLoading?: boolean | undefined;
  isError?: boolean | undefined;
  emptyMessage?: string | undefined;
  skeletonCount?: number | undefined;
  columns?: 3 | 4;
}) {
  const lg = columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";
  if (isLoading) {
    return (
      <div className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 ${lg}`}>
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="aspect-[3/4] w-full animate-pulse bg-bone/5" />
            <div className="h-3 w-3/4 animate-pulse bg-bone/5" />
            <div className="h-3 w-1/3 animate-pulse bg-bone/5" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="border border-bone/10 px-6 py-16 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-silver">
          The shop is unavailable
        </p>
        <p className="mx-auto mt-4 max-w-sm text-sm text-silver/60">
          We couldn't load these pieces just now. Please refresh in a moment.
        </p>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="grid">
        {emptyMessage ? <EmptyProducts message={emptyMessage} /> : <EmptyProducts />}
      </div>
    );

  }

  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 ${lg}`}>
      {products.map((p, i) => (
        <ProductCard key={p.node.id} product={p} priority={i < columns} />
      ))}
    </div>
  );
}
