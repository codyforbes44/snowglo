import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { productsQuery } from "@/lib/queries";
import { SIGNATURE_COLLECTION } from "@/lib/shopify";

import heroImage from "@/assets/sig-hero.jpg";

const DESCRIPTION =
  "Jessica's signature line of intimate apparel — three numbered lingerie sets in ivory lace, black mesh and garnet silk, made in small runs.";

export const Route = createFileRoute("/signature")({
  head: () => ({
    meta: [
      { title: "The Signature Line | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "The Signature Line | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://snowglo.me/og-image.jpg" },
      { name: "twitter:image", content: "https://snowglo.me/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignaturePage,
});

function SignaturePage() {
  const { data, isLoading, isError } = useQuery(
    productsQuery(SIGNATURE_COLLECTION.handle, SIGNATURE_COLLECTION.query),
  );
  const products = data ?? [];

  return (
    <>
      <PageHero
        image={heroImage}
        eyebrow="Private collection"
        title={SIGNATURE_COLLECTION.name}
        intro={SIGNATURE_COLLECTION.blurb}
      />

      <Container className="py-14 sm:py-20">


        <blockquote className="max-w-2xl">
          <p className="font-display text-xl italic leading-snug sm:text-2xl lg:text-3xl">
            "I stopped waiting to find the pieces I wanted and started drawing them.
            These three are the first."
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
            The first three
          </h2>

          {isLoading && (
            <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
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
                The signature pieces are being finished. Check back shortly.
              </p>
            </div>
          )}

          {!isLoading && !isError && products.length > 0 && (
            <div className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p, i) => (
                <div key={p.node.id}>
                  <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.35em] text-silver/40">
                    No. {String(i + 1).padStart(2, "0")}
                  </p>
                  <ProductCard product={p} priority={i < 3} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="pride-top mt-20 border-t border-bone/10 pt-10">
          <p className="max-w-xl text-sm leading-relaxed text-silver/65">
            SnowGlo is this collection and nothing else. Each piece is cut in small runs,
            so sizes sell through and return slowly, and everything ships in plain,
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
