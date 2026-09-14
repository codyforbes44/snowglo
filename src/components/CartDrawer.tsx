import { Minus, Plus, X } from "lucide-react";
import { useEffect, useRef } from "react";

import { imageUrl, money } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { useUiStore } from "@/stores/uiStore";

export function CartDrawer() {
  const isOpen = useUiStore((s) => s.isBagOpen);
  const closeBag = useUiStore((s) => s.closeBag);
  const items = useCartStore((s) => s.items);
  const isLoading = useCartStore((s) => s.isLoading);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const checkoutUrl = useCartStore((s) => s.checkoutUrl);
  const markCheckoutStarted = useCartStore((s) => s.markCheckoutStarted);

  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeBag();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input, select, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previouslyFocused?.focus?.();
    };
  }, [isOpen, closeBag]);

  if (!isOpen) return null;

  const currency = items[0]?.price.currencyCode ?? "USD";
  const subtotal = items.reduce(
    (sum, i) => sum + parseFloat(i.price.amount) * i.quantity,
    0,
  );
  const count = items.reduce((n, i) => n + i.quantity, 0);

  return (
    <div className="fixed inset-0 z-[80]">
      <div
        className="absolute inset-0 bg-ink/80 backdrop-blur-sm"
        onClick={closeBag}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-bone/10 bg-ink text-bone"
      >
        <div className="flex items-center justify-between border-b border-bone/10 px-5 py-4 sm:px-6">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.3em] text-silver">
            Your bag ({count})
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={closeBag}
            aria-label="Close bag"
            className="grid h-11 w-11 place-items-center text-silver hover:text-accent-gold"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          {items.length === 0 ? (
            <p className="mt-12 text-center text-sm text-silver/60">
              Your bag is empty.
            </p>
          ) : (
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
                          <span className="min-w-8 text-center font-mono text-xs">
                            {item.quantity}
                          </span>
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
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-bone/10 px-5 py-5 sm:px-6">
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
                  const w = window.open(checkoutUrl, "_blank", "noopener,noreferrer");
                  if (!w) window.location.href = checkoutUrl;
                  closeBag();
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
                Checkout is briefly unavailable. Your bag is saved — try again in a
                moment, or{" "}
                <a
                  href="/contact"
                  className="text-accent-gold underline-offset-4 hover:underline"
                >
                  message us
                </a>{" "}
                and we'll take the order by hand.
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
