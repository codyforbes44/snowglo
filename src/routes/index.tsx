import { useQueries, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Container } from "@/components/Container";
import { ProductGrid } from "@/components/ProductGrid";
import { SortSelect } from "@/components/SortSelect";
import {
  categoryDirectoryQuery,
  collectionProductsQuery,
  productsQuery,
  sortProducts,
  toSortKey,
} from "@/lib/queries";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { imageUrl } from "@/lib/shopify";
import { CATEGORIES, NAV_CATEGORIES, SITE_URL, productsForCategoryType } from "@/lib/categories";

import heroImg from "@/assets/hero.jpg";

const DESCRIPTION =
  "Shop Jessica Snow's curated intimate apparel — lingerie, bras, panties, swimwear and costumes — shipped in plain, unmarked packaging from Dallas, TX.";

export const Route = createFileRoute("/")({
  validateSearch: zodValidator(z.object({ sort: fallback(z.string().optional(), undefined) })),
  head: () => ({
    meta: [
      { title: "SnowGlo | Curated Lingerie & Intimate Apparel by Jessica Snow" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "SnowGlo | Curated Lingerie & Intimate Apparel by Jessica Snow" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: SITE_URL },
    ],
    links: [{ rel: "canonical", href: SITE_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "SnowGlo",
          url: SITE_URL,
          logo: `${SITE_URL}/favicon.png`,
          founder: { "@type": "Person", name: "Jessica Snow" },
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  const {
    data: signature,
    isLoading,
    isError,
  } = useQuery(productsQuery());
  const directory = useQuery({
    ...categoryDirectoryQuery(signature ?? []),
    enabled: signature !== undefined,
  });
  const categoryCollections = useQueries({
    queries: NAV_CATEGORIES.map((category) => {
      const handle = directory.data?.find(
        (entry) => entry.category.slug === category.slug,
      )?.collectionHandle ?? null;
      return {
        ...collectionProductsQuery(handle ?? ""),
        enabled: handle !== null,
      };
    }),
  });
  const rawSort = Route.useSearch().sort;
  // "New & loved" defaults to newest inventory first; shoppers can switch.
  const sort = rawSort ? toSortKey(rawSort) : "newest";
  const navigate = Route.useNavigate();
  const all = sortProducts(signature ?? [], "newest");
  // A mix across categories: take products round-robin so the row isn't all one type.
  const products = (() => {
    const buckets = CATEGORIES.map((c) => productsForCategoryType(all, c));
    const out: typeof all = [];
    for (let i = 0; out.length < 8 && buckets.some((b) => b[i]); i++)
      for (const b of buckets) { const item = b[i]; if (item && out.length < 8) out.push(item); }
    return sortProducts(out, sort);
  })();
  return (
    <div>
      <section className="relative flex min-h-[78svh] items-end overflow-hidden lg:min-h-[86svh]">
        <img
          src={heroImg}
          alt="Lace bodysuit photographed in low light"
          width={780}
          height={1248}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/10" />
        <Container className="relative py-14 sm:py-20">
          <div className="animate-reveal max-w-xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold">
              Curated by Jessica Snow
            </p>
            <h1 className="mt-4 text-balance font-display text-[2.75rem] italic leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
              Intimate apparel,{" "}
              <span className="text-accent-gold">chosen by Jessica.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-silver/80">
              Lingerie, bras, panties, swimwear and costumes — every piece hand-picked,
              every order shipped in plain, unmarked packaging.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/signature"
                className="pride-glow min-h-12 bg-bone px-8 py-4 text-center font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-transform active:scale-[0.99]"
              >
                Shop the collection
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="home-categories" className="border-t border-bone/10 bg-ink py-16 sm:py-20">
        <Container>
          <h2
            id="home-categories"
            className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
          >
            <span className="pride-rule h-px w-8 shrink-0" aria-hidden="true" />
            Shop by category
          </h2>
          <ul className="-mx-4 mt-8 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {NAV_CATEGORIES.map((c, index) => {
              const resolved = directory.data?.find((entry) => entry.category.slug === c.slug);
              if (!resolved) return null;
              const categoryProducts = resolved.collectionHandle
                ? categoryCollections[index]?.data
                : resolved.products;
              if (!categoryProducts || categoryProducts.length === 0) return null;
              const cover = sortProducts(categoryProducts, "newest")[0]?.node.images.edges[0]?.node.url;
              const n = categoryProducts.length;
              return (
                <li key={c.slug} className="w-40 shrink-0 snap-start sm:w-auto">
                  <Link
                    to="/signature"
                    search={{ type: c.slug }}
                    className="group block focus-visible:outline focus-visible:outline-accent-gold"
                  >
                    <div className="aspect-[3/4] overflow-hidden border border-bone/10 bg-bone/5">
                      {cover && (
                        <img
                          src={imageUrl(cover, 480)}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <p className="mt-3 font-mono text-[12px] uppercase tracking-[0.2em] group-hover:text-accent-gold">
                      {c.label}
                    </p>
                    {n > 0 && <p className="mt-1 text-xs text-silver/55">{n} pieces</p>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <section
        aria-labelledby="home-signature"
        className="pride-top border-t border-bone/10 bg-ink py-16 sm:py-24"
      >
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4">
          <h2
            id="home-signature"
            className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
          >
            <span className="pride-rule h-px w-8 shrink-0" aria-hidden="true" />
            New &amp; loved
          </h2>
            <SortSelect
              value={sort}
              onChange={(v) =>
                navigate({
                  search: { sort: v === "newest" ? undefined : v },
                  replace: true,
                  resetScroll: false,
                })
              }
            />
          </div>

          <div className="mt-10" aria-live="polite">
            <ProductGrid products={products} isLoading={isLoading} isError={isError} skeletonCount={4} />
          </div>

          <Link
            to="/signature"
            className="mt-12 inline-block min-h-11 border border-bone/20 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.25em] text-silver transition-colors hover:border-accent-gold hover:text-accent-gold"
          >
            View the full collection
          </Link>
        </Container>
      </section>

      <section className="pride-top pride-veil border-y border-bone/10 bg-ink py-16 text-center sm:py-24">
        <Container>
          <h2 className="font-display text-3xl italic sm:text-4xl">
            Chosen, by Design.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-silver/70">
            SnowGlo carries a tightly edited collection. Jessica picks every piece, and
            each one ships in plain, unmarked packaging.
          </p>
        </Container>
      </section>

      <section className="pride-top border-t border-bone/10 py-12">
        <Container>
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              {
                n: "01",
                t: "Size & fit guide",
                to: "/size-guide" as const,
                d: "Category-by-category fit notes, plus a personal recommendation if you send your measurements.",
              },
              {
                n: "02",
                t: "Discreet delivery",
                to: "/shipping" as const,
                d: "Plain, unmarked packaging with a neutral sender name on every order.",
              },
              {
                n: "03",
                t: "Answers in a day",
                to: "/contact" as const,
                d: "Jessica's team replies to every message within one business day.",
              },
            ].map((i) => (
              <div key={i.n} className="flex items-start gap-4">
                <span className="flex items-center gap-2 font-mono text-xs text-accent-gold">
                  <span className="pride-dot h-1.5 w-1.5" aria-hidden="true" />
                  {i.n}
                </span>
                <div>
                  <h3 className="text-sm uppercase tracking-widest">
                    <Link to={i.to} className="hover:text-accent-gold">{i.t}</Link>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-silver/60">{i.d}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
