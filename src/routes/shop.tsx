import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import heroImage from "@/assets/hero-shop.jpg";
import { ProductGrid } from "@/components/ProductGrid";
import { productsQuery, sortProducts, SORT_OPTIONS, type SortKey } from "@/lib/queries";
import { COLLECTIONS } from "@/lib/shopify";
import colBodysuits from "@/assets/col-bodysuits.jpg";
import colClubwear from "@/assets/col-clubwear.jpg";
import colCostumes from "@/assets/col-costumes.jpg";
import colLingerie from "@/assets/col-lingerie.jpg";
import sigHero from "@/assets/sig-hero.jpg";

const DESCRIPTION =
  "Browse every SnowGlo piece — bodysuits, clubwear, lingerie and costumes, with discreet delivery and fit guidance.";

const COLLECTION_IMAGES: Record<string, string> = {
  bodysuits: colBodysuits,
  clubwear: colClubwear,
  lingerie: colLingerie,
  costumes: colCostumes,
};

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Shop | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://snowglo.me/og-image.jpg" },
      { name: "twitter:image", content: "https://snowglo.me/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const [sort, setSort] = useState<SortKey>("featured");
  const { data, isLoading, isError } = useQuery(productsQuery("all"));

  const products = useMemo(() => sortProducts(data ?? [], sort), [data, sort]);
  const featured = useMemo(() => (data ?? []).slice(0, 4), [data]);

  return (
    <>
      <PageHero
        image={heroImage}
      eyebrow="Shop"
      title="The SnowGlo edit"
      intro="Four collections, hand-picked by Jessica. Discreet delivery on every order."
      />
      <Container className="py-12 sm:py-16">

      <section aria-labelledby="collections-heading">
        <h2
          id="collections-heading"
          className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
        >
          Collections
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {COLLECTIONS.map((c) => (
            <Link
              key={c.handle}
              to="/collections/$handle"
              params={{ handle: c.handle }}
              className="group relative block overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-gold"
            >
              <img
                src={COLLECTION_IMAGES[c.handle]}
                alt=""
                loading="lazy"
                className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-4">
                <span className="block font-display text-lg italic text-bone sm:text-xl">
                  {c.name}
                </span>
                <span className="mt-1 hidden text-xs leading-relaxed text-silver/70 sm:block">
                  {c.blurb}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <Link
        to="/signature"
        className="group relative mt-8 block overflow-hidden border border-bone/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-gold"
      >
        <img
          src={sigHero}
          alt=""
          loading="lazy"
          className="h-48 w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100 sm:h-56"
        />
        <span className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/30" />
        <span className="absolute inset-0 flex flex-col justify-center p-6 sm:p-10">
          <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold">
            Private collection
          </span>
          <span className="mt-2 font-display text-2xl italic text-bone sm:text-3xl">
            The Signature Line
          </span>
          <span className="mt-2 max-w-sm text-xs leading-relaxed text-silver/75 sm:text-sm">
            Three numbered pieces designed by Jessica, made in small runs.
          </span>
        </span>
      </Link>

      {featured.length > 0 && (
        <section aria-labelledby="featured-heading" className="mt-16">
          <h2
            id="featured-heading"
            className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
          >
            Featured
          </h2>
          <div className="mt-6">
            <ProductGrid products={featured} />
          </div>
        </section>
      )}

      <section aria-labelledby="all-heading" className="mt-16 scroll-mt-24" id="all">
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-bone/10 py-4">
          <h2
            id="all-heading"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60"
          >
            {isLoading
              ? "Loading…"
              : `All pieces · ${products.length} item${products.length === 1 ? "" : "s"}`}
          </h2>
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

        <div className="mt-10">
          <ProductGrid
            products={products}
            isLoading={isLoading}
            isError={isError}
            emptyMessage="Tell me what you'd like to sell and I'll add it to the shop."
          />
        </div>
      </section>
      </Container>
    </>
  );
}
