import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { productsQuery } from "@/lib/queries";
import { SIGNATURE_COLLECTION } from "@/lib/shopify";
import { sortProducts, SORT_OPTIONS, type SortKey } from "@/lib/queries";
import { CATEGORIES, CATEGORY_SLUGS, SITE_URL, categoryBySlug } from "@/lib/categories";
import { z } from "zod";

import heroImage from "@/assets/sig-hero.jpg";

const DESCRIPTION =
  "Shop Jessica Snow's curated intimate apparel — lingerie, bras, panties, swimwear and costumes, shipped in plain, unmarked packaging.";

const searchSchema = z.object({
  type: z.enum(CATEGORY_SLUGS).optional().catch(undefined),
  sort: z.enum(["featured", "price-asc", "price-desc", "title"]).optional().catch(undefined),
});

export const Route = createFileRoute("/signature")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Shop Lingerie, Bras, Swim & Costumes | SnowGlo" },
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
  const { data, isLoading, isError } = useQuery(
    productsQuery(SIGNATURE_COLLECTION.handle, SIGNATURE_COLLECTION.query),
  );
  const { type, sort } = Route.useSearch();
  const navigate = Route.useNavigate();
  const active = categoryBySlug(type);
  const products = sortProducts(
    (data ?? []).filter((p) => !active || p.node.productType === active.productType),
    (sort ?? "featured") as SortKey,
  );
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
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filter by category">
              <Link to="/signature" search={{ sort }} className={chip(!active)} aria-pressed={!active}>
                All
              </Link>
              {CATEGORIES.map((c) => (
                <Link
                  key={c.slug}
                  to="/signature"
                  search={{ type: c.slug, sort }}
                  className={`${chip(active?.slug === c.slug)} shrink-0`}
                  aria-pressed={active?.slug === c.slug}
                >
                  {c.label}
                </Link>
              ))}
            </div>
            <label className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-silver/70">
              Sort
              <select
                value={sort ?? "featured"}
                onChange={(e) =>
                  navigate({ search: (prev) => ({ ...prev, sort: e.target.value as SortKey }) })
                }
                className="min-h-11 border border-bone/20 bg-ink px-3 text-silver focus-visible:outline focus-visible:outline-accent-gold"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
          </div>

          {isLoading && (
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-3">
                  <div className="aspect-[3/4] w-full animate-pulse bg-bone/5" />
                  <div className="h-3 w-3/4 animate-pulse bg-bone/5" />
                  <div className="h-3 w-1/3 animate-pulse bg-bone/5" />
                </div>
              ))}
            </div>
          )}

          {isError && (
            <div className="mt-10 border border-bone/10 px-6 py-16 text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-silver">
                The collection is unavailable
              </p>
              <p className="mx-auto mt-4 max-w-sm text-sm text-silver/60">
                We couldn't load these pieces just now. Please refresh in a moment.
              </p>
            </div>
          )}

          {!isLoading && !isError && products.length === 0 && (
            <div className="mt-10 border border-bone/10 px-6 py-16 text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-silver">
                Nothing here yet
              </p>
              <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-silver/60">
                New pieces are added all the time. Check back shortly.
              </p>
            </div>
          )}

          {!isLoading && !isError && products.length > 0 && (
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
              {products.map((p, i) => (
                <ProductCard key={p.node.id} product={p} priority={i < 3} />
              ))}
            </div>
          )}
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
