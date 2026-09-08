import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { imageSrcSet, imageUrl, money, type ShopifyProduct } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { useUiStore } from "@/stores/uiStore";

export function ProductCard({
  product,
  priority = false,
}: {
  product: ShopifyProduct;
  priority?: boolean;
}) {
  const p = product.node;
  const image = p.images.edges[0]?.node;
  const variants = p.variants.edges.map((v) => v.node);
  const available = variants.find((v) => v.availableForSale);
  const addItem = useCartStore((s) => s.addItem);
  const openBag = useUiStore((s) => s.openBag);
  const [adding, setAdding] = useState(false);

  async function quickAdd() {
    if (!available) return;
    setAdding(true);
    try {
      await addItem({
        product,
        variantId: available.id,
        variantTitle: available.title,
        price: available.price,
        quantity: 1,
        selectedOptions: available.selectedOptions,
      });
      openBag();
    } catch {
      toast.error("Couldn't add that to your bag. Please try again.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <article className="group flex flex-col">
      <Link
        to="/product/$handle"
        params={{ handle: p.handle }}
        className="relative block overflow-hidden bg-bone/5"
      >
        <div className="aspect-[3/4] w-full">
          {image ? (
            <img
              src={imageUrl(image.url, 640)}
              srcSet={imageSrcSet(image.url)}
              sizes="(min-width: 1024px) 25vw, 50vw"
              alt={image.altText ?? p.title}
              loading={priority ? "eager" : "lazy"}
              className="h-full w-full object-cover transition-transform duration-700 ease-boutique group-hover:scale-[1.04]"
            />
          ) : (
            <div className="grid h-full w-full place-items-center font-mono text-[10px] uppercase tracking-widest text-silver/40">
              No image
            </div>
          )}
        </div>
        {!available && (
          <span className="absolute left-0 top-0 bg-ink/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-silver">
            Sold out
          </span>
        )}
      </Link>

      <div className="mt-4 flex flex-1 flex-col gap-1">
        <h3 className="text-sm leading-snug">
          <Link to="/product/$handle" params={{ handle: p.handle }} className="hover:text-accent-gold">
            {p.title}
          </Link>
        </h3>
        <p className="font-mono text-xs text-accent-gold">
          {money(
            p.priceRange.minVariantPrice.amount,
            p.priceRange.minVariantPrice.currencyCode,
          )}
        </p>
      </div>

      <button
        type="button"
        onClick={quickAdd}
        disabled={!available || adding}
        className="mt-3 min-h-11 w-full border border-bone/20 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-silver transition-colors hover:border-accent-gold hover:text-accent-gold disabled:opacity-40 disabled:hover:border-bone/20 disabled:hover:text-silver"
      >
        {!available ? "Sold out" : adding ? "Adding…" : "Quick add"}
      </button>
    </article>
  );
}

export function EmptyProducts({ message }: { message?: string }) {
  return (
    <div className="col-span-full border border-bone/10 px-6 py-16 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-silver">
        Nothing here yet
      </p>
      {message && (
        <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-silver/60">
          {message}
        </p>
      )}
    </div>
  );
}
