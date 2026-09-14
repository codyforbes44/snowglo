import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { CommunityStrip } from "@/components/CommunityStrip";
import { Container } from "@/components/Container";
import { ProductCard } from "@/components/ProductCard";
import { productsQuery } from "@/lib/queries";
import { SIGNATURE_COLLECTION } from "@/lib/shopify";

import heroImg from "@/assets/hero.jpg";
import founder from "@/assets/jessica-snow.jpg.asset.json";

const DESCRIPTION =
  "SnowGlo is Jessica Snow's private collection: three numbered lingerie sets, made in small runs and shipped discreetly.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SnowGlo | Jessica Snow's Private Collection" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "SnowGlo | Jessica Snow's Private Collection" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://snowglo.me/og-image.jpg" },
      { name: "twitter:image", content: "https://snowglo.me/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const {
    data: signature,
    isLoading,
    isError,
  } = useQuery(productsQuery(SIGNATURE_COLLECTION.handle, SIGNATURE_COLLECTION.query));
  const products = signature ?? [];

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
              Private collection
            </p>
            <h1 className="mt-4 text-balance font-display text-[2.75rem] italic leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
              Three pieces. <span className="text-accent-gold">Nothing else.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-silver/80">
              Jessica's signature line of intimate apparel — drawn by hand, cut in small
              runs, numbered in the order she finished them.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/signature"
                className="pride-glow min-h-12 bg-bone px-8 py-4 text-center font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-transform active:scale-[0.99]"
              >
                See the collection
              </Link>
              <Link
                to="/about"
                className="min-h-12 border border-bone/30 px-8 py-4 text-center font-mono text-[12px] uppercase tracking-[0.2em] text-bone transition-colors hover:border-accent-gold hover:text-accent-gold"
              >
                Our story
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
          <h2
            id="home-signature"
            className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
          >
            <span className="pride-rule h-px w-8 shrink-0" aria-hidden="true" />
            The Signature Line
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
            Why only three
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-silver/70">
            SnowGlo no longer carries a broad catalogue. Jessica designs a small number of
            pieces, makes them in limited runs, and ships each one in plain, unmarked
            packaging.
          </p>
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
