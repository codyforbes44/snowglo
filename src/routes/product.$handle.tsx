import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { fetchProductByHandle, money } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { useUiStore } from "@/stores/uiStore";

export const Route = createFileRoute("/product/$handle")({
  head: ({ params }) => {
    const title = `${params.handle.replace(/-/g, " ")} | SnowGlo`;
    return {
      meta: [
        { title },
        {
          name: "description",
          content: "A curated SnowGlo piece — details, sizing and secure checkout.",
        },
        { property: "og:title", content: title },
        {
          property: "og:description",
          content: "A curated SnowGlo piece — details, sizing and secure checkout.",
        },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProductPage,
  errorComponent: () => (
    <div className="mx-auto max-w-6xl px-6 py-32 text-center">
      <h1 className="font-display text-4xl italic">This page didn't load</h1>
    </div>
  ),
});

function ProductPage() {
  const { handle } = Route.useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["product", handle],
    queryFn: () => fetchProductByHandle(handle),
  });

  const [variantId, setVariantId] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const busy = useCartStore((s) => s.isLoading);
  const openBag = useUiStore((s) => s.openBag);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="aspect-[3/4] w-full animate-pulse bg-bone/5" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-32 text-center">
        <h1 className="font-display text-4xl italic">Piece not found</h1>
        <Link
          to="/"
          className="mt-6 inline-block font-mono text-[10px] uppercase tracking-[0.25em] text-accent-gold"
        >
          Back home
        </Link>
      </div>
    );
  }

  const p = data.node;
  const variants = p.variants.edges.map((v) => v.node);
  const selected =
    variants.find((v) => v.id === variantId) ??
    variants.find((v) => v.availableForSale) ??
    variants[0];

  async function addToBag() {
    if (!selected) return;
    await addItem({
      product: data!,
      variantId: selected.id,
      variantTitle: selected.title,
      price: selected.price,
      quantity: 1,
      selectedOptions: selected.selectedOptions,
    });
    setAdded(true);
    openBag();
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <Link
        to="/"
        className="font-mono text-[10px] uppercase tracking-[0.25em] text-silver/60 hover:text-accent-gold"
      >
        ← Back
      </Link>

      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          {p.images.edges.length > 0 ? (
            p.images.edges.map((img, i) => (
              <img
                key={img.node.url}
                src={img.node.url}
                alt={img.node.altText ?? p.title}
                loading={i === 0 ? "eager" : "lazy"}
                className="w-full bg-bone/5 object-cover"
              />
            ))
          ) : (
            <div className="flex aspect-[3/4] items-center justify-center bg-bone/5 font-mono text-[9px] uppercase tracking-widest opacity-40">
              No image
            </div>
          )}
        </div>

        <div className="md:sticky md:top-28 md:self-start">
          <h1 className="font-display text-4xl italic leading-tight">{p.title}</h1>
          <p className="mt-3 font-mono text-sm text-accent-gold">
            {selected
              ? money(selected.price.amount, selected.price.currencyCode)
              : money(
                  p.priceRange.minVariantPrice.amount,
                  p.priceRange.minVariantPrice.currencyCode,
                )}
          </p>

          {p.description && (
            <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-silver/70">
              {p.description}
            </p>
          )}

          {variants.length > 1 && (
            <div className="mt-8">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-silver">
                Options
              </p>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => {
                      setVariantId(v.id);
                      setAdded(false);
                    }}
                    disabled={!v.availableForSale}
                    className={`border px-4 py-2 font-mono text-[10px] uppercase tracking-widest transition-colors disabled:opacity-30 ${
                      selected?.id === v.id
                        ? "border-accent-gold text-accent-gold"
                        : "border-bone/20 text-silver/70 hover:border-bone/50"
                    }`}
                  >
                    {v.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={addToBag}
            disabled={busy || !selected?.availableForSale}
            className="mt-10 w-full bg-bone py-4 font-mono text-[11px] uppercase tracking-[0.2em] text-ink transition-transform active:scale-[0.98] disabled:opacity-40"
          >
            {!selected?.availableForSale
              ? "Sold out"
              : busy
                ? "Adding..."
                : added
                  ? "Added to bag"
                  : "Add to bag"}
          </button>

          <p className="mt-6 font-mono text-[9px] uppercase tracking-widest text-silver/40">
            Discreet delivery in unmarked packaging
          </p>
        </div>
      </div>
    </div>
  );
}
