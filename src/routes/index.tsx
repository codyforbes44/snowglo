import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";

import { CommunityStrip } from "@/components/CommunityStrip";
import { Container } from "@/components/Container";
import { ProductGrid } from "@/components/ProductGrid";
import { productsQuery } from "@/lib/queries";
import { COLLECTIONS, SIGNATURE_COLLECTION } from "@/lib/shopify";

import heroImg from "@/assets/hero.jpg";
import colBodysuits from "@/assets/col-bodysuits.jpg";
import colClubwear from "@/assets/col-clubwear.jpg";
import colCostumes from "@/assets/col-costumes.jpg";
import colLingerie from "@/assets/col-lingerie.jpg";
import founder from "@/assets/jessica-snow.jpg.asset.json";

const COLLECTION_IMAGES: Record<string, string> = {
  bodysuits: colBodysuits,
  clubwear: colClubwear,
  lingerie: colLingerie,
  costumes: colCostumes,
};


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SnowGlo | After-Hours Lingerie & Bodysuits" },
      {
        name: "description",
        content:
          "SnowGlo is Jessica Snow's curated boutique for lingerie, bodysuits, clubwear and costumes. Discreet delivery, expert fit guidance.",
      },
      { property: "og:title", content: "SnowGlo | After-Hours Lingerie & Bodysuits" },
      {
        property: "og:description",
        content:
          "Curated lingerie, bodysuits, clubwear and costumes, selected by Jessica Snow.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://snowglo.me/og-image.jpg" },
      { name: "twitter:image", content: "https://snowglo.me/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data, isLoading, isError } = useQuery(productsQuery("all"));
  const featured = useMemo(() => (data ?? []).slice(0, 4), [data]);

  const {
    data: signature,
    isLoading: sigLoading,
    isError: sigError,
  } = useQuery(productsQuery(SIGNATURE_COLLECTION.handle, SIGNATURE_COLLECTION.query));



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
            <h1 className="text-balance font-display text-[2.75rem] italic leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
              The After-Hours <span className="text-accent-gold">Edit</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-silver/80">
              Curated silhouettes for the confident, the sensual, and the bold.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/shop"
                className="pride-glow min-h-12 bg-bone px-8 py-4 text-center font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-transform active:scale-[0.99]"
              >
                Shop the collection
              </Link>
              <Link
                to="/collections/$handle"
                params={{ handle: "lingerie" }}
                className="min-h-12 border border-bone/30 px-8 py-4 text-center font-mono text-[12px] uppercase tracking-[0.2em] text-bone transition-colors hover:border-accent-gold hover:text-accent-gold"
              >
                Explore lingerie
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="home-signature"
        className="pride-top border-t border-bone/10 bg-ink py-16 sm:py-24"
      >
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold">
                Private collection
              </p>
              <h2 id="home-signature" className="mt-3 font-display text-3xl italic sm:text-4xl">
                The Signature Line
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-silver/70">
                Three pieces designed by Jessica herself, made in small runs and numbered
                in the order she finished them.
              </p>
            </div>
            <Link
              to="/signature"
              className="min-h-11 border border-bone/20 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.25em] text-silver transition-colors hover:border-accent-gold hover:text-accent-gold"
            >
              See the line
            </Link>
          </div>
          <div className="mt-8">
            <ProductGrid
              products={signature}
              isLoading={sigLoading}
              isError={sigError}
              skeletonCount={3}
              emptyMessage="The signature pieces are being finished. Check back shortly."
            />
          </div>
        </Container>
      </section>

      <section className="pride-top pride-veil border-y border-bone/10 bg-ink py-16 text-center sm:py-24">
        <Container>
          <h2 className="font-display text-3xl italic sm:text-4xl">
            Step inside the shop
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-silver/70">
            Bodysuits, lingerie, clubwear and costumes — curated and shipped discreetly.
          </p>
          <Link
            to="/shop"
            className="pride-glow mt-8 inline-block min-h-12 bg-bone px-10 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-transform active:scale-[0.99]"
          >
            Browse the shop
          </Link>
        </Container>
      </section>

      <section aria-labelledby="home-collections" className="bg-ink py-16 sm:py-24">
        <Container>
          <h2
            id="home-collections"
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
        </Container>
      </section>

      <section
        aria-labelledby="home-featured"
        className="pride-top border-t border-bone/10 bg-ink pb-16 sm:pb-24"
      >
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4 pt-16 sm:pt-24">
            <h2
              id="home-featured"
              className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
            >
              Featured pieces
            </h2>
            <Link
              to="/shop"
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/70 transition-colors hover:text-accent-gold"
            >
              View all
            </Link>
          </div>
          <div className="mt-8">
            <ProductGrid
              products={featured}
              isLoading={isLoading}
              isError={isError}
              skeletonCount={4}
              emptyMessage="New pieces are landing soon."
            />
          </div>
        </Container>
      </section>







      <CommunityStrip />

      <section className="bg-ink py-16 sm:py-24">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="animate-reveal aspect-[4/5] w-full overflow-hidden border border-bone/5 bg-bone/5">
              <img
                src={founder.url}
                alt="Jessica Snow, founder of SnowGlo"
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="animate-reveal">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold">
                The vision
              </h2>
              <p className="mt-6 font-display text-xl italic leading-snug sm:text-2xl lg:text-3xl">
                "SnowGlo was born from a desire to bring the most exquisite silhouettes to a
                curated audience. We believe in the power of intimacy through design."
              </p>
              <p className="mt-8 font-mono text-sm tracking-tight text-silver/60">
                Jessica Snow — Founder &amp; Creative Director
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="pride-top border-t border-bone/10 py-12">
        <Container>
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              {
                n: "01",
                t: "Size & fit guide",
                d: "Every body is a masterpiece. Send your measurements for a precise recommendation.",
              },
              {
                n: "02",
                t: "Discreet delivery",
                d: "Plain, unmarked packaging with a neutral sender name on every order.",
              },
              {
                n: "03",
                t: "Answers in a day",
                d: "Jessica's team replies to every message within one business day.",
              },
            ].map((i) => (
              <div key={i.n} className="flex items-start gap-4">
                <span className="flex items-center gap-2 font-mono text-xs text-accent-gold">
                  <span className="pride-dot h-1.5 w-1.5" aria-hidden="true" />
                  {i.n}
                </span>
                <div>
                  <h3 className="text-sm uppercase tracking-widest">{i.t}</h3>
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
