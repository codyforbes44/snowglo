import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import { ProductGrid } from "@/components/ProductGrid";
import { SortSelect } from "@/components/SortSelect";
import {
  categoryDirectoryQuery,
  collectionProductsQuery,
  productsQuery,
  sortProducts,
  toSortKey,
} from "@/lib/queries";
import { SIGNATURE_COLLECTION } from "@/lib/shopify";
import { SITE_URL, categoryBySlug } from "@/lib/categories";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";

import heroImage from "@/assets/sig-hero.jpg";

const DESCRIPTION =
  "Shop Jessica Snow's curated collection — lingerie, swimwear, dresses, jewelry, beauty and more, shipped in plain, unmarked packaging.";
const PAGE_SIZE = 48;

const searchSchema = z.object({
  type: fallback(z.string().optional(), undefined),
  sort: fallback(z.string().optional(), undefined),
});

export const Route = createFileRoute("/signature")({
  validateSearch: zodValidator(searchSchema),
  head: () => ({
    meta: [
      { title: "Shop the Full Collection | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Shop the SnowGlo Collection" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/signature` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/signature` }],
  }),
  component: SignaturePage,
});

function SignaturePage() {
  const allProducts = useQuery(productsQuery());
  const directory = useQuery({
    ...categoryDirectoryQuery(allProducts.data ?? []),
    enabled: allProducts.data !== undefined,
  });
  const { type, sort: rawSort } = Route.useSearch();
  const sort = toSortKey(rawSort);
  // Keep the default out of the URL so shared links stay clean.
  const sortParam = sort === "featured" ? undefined : sort;
  const navigate = Route.useNavigate();
  const active = categoryBySlug(type);
  const resolvedActive = directory.data?.find((entry) => entry.category.slug === active?.slug);
  const collectionHandle = resolvedActive?.collectionHandle ?? null;
  const collection = useQuery({
    ...collectionProductsQuery(collectionHandle ?? ""),
    enabled: collectionHandle !== null,
  });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => setVisibleCount(PAGE_SIZE), [active?.slug, sort]);

  const source = !active
    ? (allProducts.data ?? [])
    : collectionHandle
      ? (collection.data ?? [])
      : (resolvedActive?.products ?? []);
  const products = sortProducts(source, sort);
  const isLoading =
    allProducts.isLoading ||
    Boolean(active && (directory.isLoading || (collectionHandle && collection.isLoading)));
  const isError =
    allProducts.isError || Boolean(active && (directory.isError || collection.isError));
  const availableCategories = (directory.data ?? []).filter(
    (entry) => entry.collectionHandle !== null || entry.products.length > 0,
  );
  const visibleProducts = products.slice(0, visibleCount);
  const chip = (on: boolean) =>
    `inline-flex min-h-11 items-center border px-4 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
      on ? "border-accent-gold bg-accent-gold text-ink" : "border-bone/20 text-silver hover:border-accent-gold hover:text-accent-gold"
    }`;

  return (
    <>
      <PageHero
        image={heroImage}
        eyebrow="Curated by Jessica Snow"
        title={SIGNATURE_COLLECTION.name}
        intro={SIGNATURE_COLLECTION.blurb}
      />

      <Container className="py-14 sm:py-20">
        <blockquote className="max-w-2xl">
          <p className="font-display text-xl italic leading-snug sm:text-2xl lg:text-3xl">
            "I only put my name on pieces I would wear myself — that is the whole
            rule."
          </p>
          <footer className="mt-6 font-mono text-[11px] uppercase tracking-[0.25em] text-silver/55">
            Jessica Snow
          </footer>
        </blockquote>

        <section aria-labelledby="signature-pieces" className="mt-16">
          <h2
            id="signature-pieces"
            className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
          >
            <span className="pride-rule h-px w-8 shrink-0" aria-hidden="true" />
            {active ? active.label : "Shop all"}
            {!isLoading && !isError && (
              <span className="text-silver/50">· {products.length} pieces</span>
            )}
          </h2>

          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="-mx-4 flex min-w-0 flex-1 gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filter by category">
              <Link to="/signature" search={{ sort: sortParam }} className={`${chip(!active)} shrink-0`} aria-pressed={!active}>
                All
              </Link>
              {availableCategories.map(({ category }) => (
                <Link
                  key={category.slug}
                  to="/signature"
                  search={{ type: category.slug, sort: sortParam }}
                  className={`${chip(active?.slug === category.slug)} shrink-0`}
                  aria-pressed={active?.slug === category.slug}
                >
                  {category.label}
                </Link>
              ))}
            </div>
            <div className="shrink-0 self-end lg:self-auto">
              <SortSelect
                value={sort}
                onChange={(v) =>
                  navigate({
                    search: (prev) => ({ ...prev, sort: v === "featured" ? undefined : v }),
                    replace: true,
                    resetScroll: false,
                  })
                }
              />
            </div>
          </div>

          <div className="mt-10" aria-live="polite">
            <ProductGrid
              products={visibleProducts}
              isLoading={isLoading}
              isError={isError}
              skeletonCount={6}
              columns={3}
              emptyMessage="Nothing in this category right now. New pieces are added all the time."
            />
            {visibleCount < products.length && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  className="min-h-12 border border-bone/20 px-8 py-3 font-mono text-[11px] uppercase tracking-[0.25em] text-silver transition-colors hover:border-accent-gold hover:text-accent-gold"
                >
                  Load more · {products.length - visibleCount} remaining
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="pride-top mt-20 border-t border-bone/10 pt-10">
          <p className="max-w-xl text-sm leading-relaxed text-silver/65">
            Every piece in the collection is chosen by Jessica and ships in plain,
            unmarked packaging.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/size-guide"
              className="inline-block min-h-11 border border-bone/20 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.25em] text-silver transition-colors hover:border-accent-gold hover:text-accent-gold"
            >
              Size &amp; fit
            </Link>
            <Link
              to="/shipping"
              className="inline-block min-h-11 border border-bone/20 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.25em] text-silver transition-colors hover:border-accent-gold hover:text-accent-gold"
            >
              Discreet delivery
            </Link>
          </div>
        </section>
      </Container>
    </>
  );
}
