import { Link } from "@tanstack/react-router";

import { money, type ShopifyProduct } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { useUiStore } from "@/stores/uiStore";

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const p = product.node;
  const image = p.images.edges[0]?.node;
  const variant = p.variants.edges.find((v) => v.node.availableForSale)?.node;
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const openBag = useUiStore((s) => s.openBag);

  async function quickAdd(e: React.MouseEvent) {
    e.preventDefault();
    if (!variant) return;
    await addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      selectedOptions: variant.selectedOptions,
    });
    openBag();
  }

  return (
    <div className="animate-reveal">
      <Link
        to="/product/$handle"
        params={{ handle: p.handle }}
        className="group relative mb-4 block aspect-[3/4] overflow-hidden bg-ink/5"
      >
        {image ? (
          <img
            src={image.url}
            alt={image.altText ?? p.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-mono text-[9px] uppercase tracking-widest opacity-40">
            No image
          </div>
        )}
        {variant && (
          <button
            onClick={quickAdd}
            disabled={isLoading}
            className="absolute bottom-0 w-full bg-ink py-3 font-mono text-[9px] uppercase tracking-widest text-bone opacity-0 transition-opacity group-hover:opacity-100 disabled:opacity-40"
          >
            Quick Add +
          </button>
        )}
      </Link>
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            to="/product/$handle"
            params={{ handle: p.handle }}
            className="text-xs font-medium uppercase leading-tight hover:underline"
          >
            {p.title}
          </Link>
          <p className="mt-1 text-[10px] opacity-50">
            {variant ? "In stock" : "Sold out"}
          </p>
        </div>
        <span className="whitespace-nowrap font-mono text-[10px]">
          {money(
            p.priceRange.minVariantPrice.amount,
            p.priceRange.minVariantPrice.currencyCode,
          )}
        </span>
      </div>
    </div>
  );
}

export function EmptyProducts({ message }: { message?: string }) {
  return (
    <div className="col-span-full border border-current/10 py-20 text-center">
      <p className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-60">
        No products found
      </p>
      {message && <p className="mt-3 text-[11px] opacity-40">{message}</p>}
    </div>
  );
}
