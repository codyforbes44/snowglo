import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";

import { imageUrl, money } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";

export function CartLineItems({ emptyAction }: { emptyAction?: ReactNode }) {
  const items = useCartStore((state) => state.items);
  const isLoading = useCartStore((state) => state.isLoading);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  if (items.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-silver/60">Your bag is empty.</p>
        {emptyAction && <div className="mt-6">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-6">
      {items.map((item) => {
        const image = item.product.node.images.edges[0]?.node;
        return (
          <li key={item.variantId} className="flex gap-4">
            <div className="h-28 w-20 shrink-0 overflow-hidden bg-bone/5">
              {image && (
                <img
                  src={imageUrl(image.url, 240)}
                  alt={image.altText ?? item.product.node.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm">{item.product.node.title}</p>
                {item.variantTitle && item.variantTitle !== "Default Title" && (
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-silver/50">
                    {item.variantTitle}
                  </p>
                )}
                <p className="mt-1 font-mono text-xs text-accent-gold">
                  {money(item.price.amount, item.price.currencyCode)}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center border border-bone/15">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.product.node.title}`}
                    disabled={isLoading}
                    onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                    className="grid h-10 w-10 place-items-center text-silver disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="min-w-8 text-center font-mono text-xs">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.product.node.title}`}
                    disabled={isLoading}
                    onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                    className="grid h-10 w-10 place-items-center text-silver disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.variantId)}
                  disabled={isLoading}
                  className="font-mono text-[11px] uppercase tracking-widest text-silver/50 hover:text-bone disabled:opacity-40"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function CartCheckout({ onCheckout }: { onCheckout?: () => void }) {
  const items = useCartStore((state) => state.items);
  const isLoading = useCartStore((state) => state.isLoading);
  const checkoutUrl = useCartStore((state) => state.checkoutUrl);
  const markCheckoutStarted = useCartStore((state) => state.markCheckoutStarted);

  if (items.length === 0) return null;

  const currency = items[0]?.price.currencyCode ?? "USD";
  const subtotal = items.reduce(
    (sum, item) => sum + parseFloat(item.price.amount) * item.quantity,
    0,
  );

  return (
    <div className="border-t border-bone/10 pt-5">
      <div className="mb-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.25em]">
        <span className="text-silver">Subtotal</span>
        <span>{money(subtotal, currency)}</span>
      </div>
      <p className="mb-4 text-[11px] text-silver/50">
        Shipping and taxes calculated at checkout. Ships in unmarked packaging.
      </p>
      {checkoutUrl ? (
        <button
          type="button"
          disabled={isLoading}
          onClick={() => {
            markCheckoutStarted();
            const checkoutWindow = window.open(checkoutUrl, "_blank", "noopener,noreferrer");
            if (!checkoutWindow) window.location.href = checkoutUrl;
            onCheckout?.();
          }}
          className="min-h-12 w-full bg-bone py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-transform active:scale-[0.99] disabled:opacity-40"
        >
          {isLoading ? "Updating…" : "Checkout"}
        </button>
      ) : (
        <div
          role="status"
          className="border border-bone/15 px-4 py-4 text-[12px] leading-relaxed text-silver/70"
        >
          Checkout is briefly unavailable. Your bag is saved — try again in a moment, or{" "}
          <a href="/contact" className="text-accent-gold underline-offset-4 hover:underline">
            message us
          </a>{" "}
          and we'll take the order by hand.
        </div>
      )}
    </div>
  );
}
