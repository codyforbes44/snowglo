import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import heroImg from "@/assets/hero.jpg";
import colBodysuits from "@/assets/col-bodysuits.jpg";
import colClubwear from "@/assets/col-clubwear.jpg";
import colLingerie from "@/assets/col-lingerie.jpg";
import colCostumes from "@/assets/col-costumes.jpg";
import p1 from "@/assets/p1.jpg";
import p2 from "@/assets/p2.jpg";
import p3 from "@/assets/p3.jpg";
import p4 from "@/assets/p4.jpg";
import founder from "@/assets/jessica-snow.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SnowGlo | After-Hours Lingerie by Be Wicked" },
      {
        name: "description",
        content:
          "SnowGlo is Jessica Snow's curated boutique reselling Be Wicked lingerie, bodysuits, clubwear and costumes. Discreet delivery, expert fit guidance.",
      },
      { property: "og:title", content: "SnowGlo | After-Hours Lingerie by Be Wicked" },
      {
        property: "og:description",
        content:
          "Curated Be Wicked lingerie, bodysuits, clubwear and costumes, selected by Jessica Snow.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const collections = [
  { name: "Bodysuits", img: colBodysuits, ratio: "aspect-[3/4]" },
  { name: "Clubwear", img: colClubwear, ratio: "aspect-[3/5]" },
  { name: "Lingerie", img: colLingerie, ratio: "aspect-[3/5]" },
  { name: "Costumes", img: colCostumes, ratio: "aspect-[3/4]" },
];

const products = [
  { name: "Nocturnal Slip", price: 88, img: p1 },
  { name: "Eclipse Mesh", price: 112, img: p2 },
  { name: "Midnight Cinch", price: 145, img: p3 },
  { name: "Onyx Hosiery", price: 34, img: p4 },
];

function Index() {
  const [bag, setBag] = useState(0);

  return (
    <div className="min-h-screen overflow-x-hidden bg-ink text-bone selection:bg-accent-gold/30">
      <nav className="sticky top-0 z-50 flex items-center justify-between border-b border-bone/5 bg-ink/90 px-6 py-4 backdrop-blur-md">
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-silver">
          SnowGlo
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-silver">
          Bag ({String(bag).padStart(2, "0")})
        </span>
      </nav>

      <section className="relative flex h-[85vh] flex-col justify-end overflow-hidden p-8">
        <img
          src={heroImg}
          alt="Be Wicked lace bodysuit photographed in low light"
          width={780}
          height={1248}
          className="absolute inset-0 z-0 h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 z-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="animate-reveal relative z-10 max-w-[340px]">
          <h1 className="mb-6 text-balance font-display text-5xl italic leading-[0.9] tracking-tight">
            The After-Hours <span className="text-accent-gold">Edit</span>
          </h1>
          <p className="mb-8 text-sm leading-relaxed text-silver/80">
            Reselling curated silhouettes by Be Wicked. Designed for the confident, the
            sensual, and the bold.
          </p>
          <a
            href="#shop"
            className="block w-full bg-bone py-4 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-ink transition-transform active:scale-[0.98]"
          >
            Shop Collection
          </a>
        </div>
      </section>

      <section className="bg-ink px-6 py-20">
        <h2 className="mb-10 font-mono text-[10px] uppercase tracking-[0.3em] text-silver">
          Collections (04)
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-4">
            {collections.slice(0, 2).map((c) => (
              <CollectionTile key={c.name} {...c} />
            ))}
          </div>
          <div className="space-y-4 pt-12">
            {collections.slice(2).map((c) => (
              <CollectionTile key={c.name} {...c} />
            ))}
          </div>
        </div>
      </section>

      <section id="shop" className="bg-bone px-6 py-20 text-ink">
        <div className="mb-12">
          <h3 className="mb-2 font-display text-4xl italic">Featured Pieces</h3>
          <p className="font-mono text-[9px] uppercase tracking-widest text-ink/40">
            Select stock by Be Wicked
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-12">
          {products.map((p) => (
            <div key={p.name} className="animate-reveal">
              <div className="group relative mb-4 aspect-[3/4] cursor-pointer overflow-hidden bg-ink/5">
                <img
                  src={p.img}
                  alt={p.name}
                  loading="lazy"
                  width={600}
                  height={800}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <button
                  onClick={() => setBag((n) => n + 1)}
                  className="absolute bottom-0 w-full bg-ink py-3 font-mono text-[9px] uppercase tracking-widest text-bone opacity-0 transition-opacity group-hover:opacity-100"
                >
                  Quick Add +
                </button>
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-xs font-medium uppercase leading-tight">{p.name}</h4>
                  <p className="mt-1 text-[10px] text-ink/50">Be Wicked</p>
                </div>
                <span className="font-mono text-[10px]">${p.price}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ink px-8 py-24">
        <div className="flex flex-col gap-12">
          <div className="animate-reveal aspect-[4/5] w-full overflow-hidden border border-bone/5 bg-bone/5">
            <img
              src={founder.url}
              alt="Jessica Snow, founder of SnowGlo"
              loading="lazy"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="animate-reveal">
            <h3 className="mb-6 font-mono text-[10px] uppercase tracking-[0.3em] text-accent-gold">
              The Vision
            </h3>
            <p className="mb-8 font-display text-2xl italic leading-snug">
              "SnowGlo was born from a desire to bring the most exquisite silhouettes from
              Be Wicked to a curated audience. We believe in the power of intimacy through
              design."
            </p>
            <p className="font-mono text-sm tracking-tight text-silver/60">
              Jessica Snow — Founder &amp; Creative Director
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-bone/10 px-6 py-12">
        <div className="flex flex-col gap-8">
          {[
            {
              n: "01",
              t: "Size & Fit Guide",
              d: "Every body is a masterpiece. Find your precision fit.",
            },
            {
              n: "02",
              t: "Discreet Delivery",
              d: "Luxury service, arriving in unmarked premium packaging.",
            },
          ].map((i) => (
            <div key={i.n} className="flex items-start gap-4">
              <div className="font-mono text-xs text-accent-gold">{i.n}</div>
              <div>
                <h5 className="mb-1 text-[11px] uppercase tracking-widest">{i.t}</h5>
                <p className="text-[10px] text-silver/50">{i.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-ink px-8 py-20">
        <div className="mb-16">
          <h4 className="mb-6 font-mono text-[10px] uppercase tracking-[0.3em] text-silver">
            Newsletter
          </h4>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex border-b border-bone/20 pb-4"
          >
            <input
              type="email"
              placeholder="EMAIL ADDRESS"
              className="w-full bg-transparent font-mono text-[10px] uppercase tracking-widest outline-none placeholder:text-silver/40"
            />
            <button className="font-mono text-[10px] text-accent-gold">JOIN</button>
          </form>
        </div>

        <div className="flex flex-col gap-12">
          <div className="font-display text-4xl italic">SnowGlo</div>
          <div className="grid grid-cols-2 gap-8 font-mono text-[10px] tracking-widest opacity-60">
            <div className="flex flex-col gap-4">
              <a href="#shop">SHOP ALL</a>
              <a href="#shop">NEW ARRIVALS</a>
              <a href="#shop">ARCHIVE</a>
            </div>
            <div className="flex flex-col gap-4">
              <a href="https://bewicked.com" target="_blank" rel="noreferrer">
                BE WICKED
              </a>
              <a href="mailto:hello@snowglo.com">CONTACT</a>
              <a href="#shop">SHIPPING</a>
            </div>
          </div>
          <div className="border-t border-bone/5 pt-12">
            <p className="font-mono text-[8px] opacity-30">
              COPYRIGHT © SNOWGLO. AN INDEPENDENT RESELLER OF BE WICKED.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function CollectionTile({
  name,
  img,
  ratio,
}: {
  name: string;
  img: string;
  ratio: string;
}) {
  return (
    <div className="animate-reveal group overflow-hidden border border-bone/5 bg-bone/5">
      <div className={`${ratio} overflow-hidden`}>
        <img
          src={img}
          alt={`${name} collection`}
          loading="lazy"
          className="h-full w-full object-cover opacity-80 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
        />
      </div>
      <div className="p-3">
        <p className="font-mono text-[10px] uppercase tracking-widest">{name}</p>
      </div>
    </div>
  );
}
