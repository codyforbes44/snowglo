import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { ProductGrid } from "@/components/ProductGrid";
import { productsQuery, sortProducts } from "@/lib/queries";
import { SIGNATURE_COLLECTION } from "@/lib/shopify";

/**
 * Live collection pieces — prices, sizes and photos come straight from the
 * store, so edits there appear here without a code change.
 */
export function SignatureStrip({ className = "" }: { className?: string }) {
  const { data, isLoading, isError } = useQuery(
    productsQuery(SIGNATURE_COLLECTION.handle, SIGNATURE_COLLECTION.query),
  );

  if (isError) return null;

  return (
    <section aria-labelledby="signature-strip" className={className}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          id="signature-strip"
          className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
        >
          <span className="pride-rule h-px w-8 shrink-0" aria-hidden="true" />
          From the collection
        </h2>
        <Link
          to="/signature"
          className="min-h-11 font-mono text-[11px] uppercase tracking-[0.2em] text-silver underline-offset-4 hover:text-accent-gold hover:underline"
        >
          See the collection
        </Link>
      </div>

      <div className="mt-8">
        <ProductGrid
          products={data && sortProducts(data).slice(0, 3)}
          columns={3}
          isLoading={isLoading}
          skeletonCount={3}
        />
      </div>
    </section>
  );
}
