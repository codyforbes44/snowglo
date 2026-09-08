import { money } from "@/lib/shopify";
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

  const currency = items[0]?.price.currencyCode ?? "USD";
  const subtotal = items.reduce(
    (sum, i) => sum + parseFloat(i.price.amount) * i.quantity,
    0,
  );

  return (
    <>
      <div
        onClick={closeBag}
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-[60] bg-ink/70 backdrop-blur-sm transition-opacity ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        aria-label="Shopping bag"
        className={`fixed right-0 top-0 z-[61] flex h-full w-full max-w-sm flex-col border-l border-bone/10 bg-ink text-bone transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-bone/10 px-6 py-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-silver">
            Your Bag
          </span>
          <button
            onClick={closeBag}
            className="font-mono text-[10px] uppercase tracking-[0.25em] text-silver hover:text-accent-gold"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <p className="mt-10 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-silver/50">
              Your bag is empty
            </p>
          ) : (
            <ul className="flex flex-col gap-6">
              {items.map((item) => {
                const image = item.product.node.images.edges[0]?.node;
                return (
                  <li key={item.variantId} className="flex gap-4">
                    <div className="h-24 w-20 shrink-0 overflow-hidden bg-bone/5">
                      {image && (
                        <img
                          src={image.url}
                          alt={image.altText ?? item.product.node.title}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <p className="text-xs uppercase leading-tight">
                          {item.product.node.title}
                        </p>
                        {item.variantTitle && item.variantTitle !== "Default Title" && (
                          <p className="mt-1 font-mono text-[9px] uppercase tracking-widest text-silver/50">
                            {item.variantTitle}
                          </p>
                        )}
                        <p className="mt-1 font-mono text-[10px] text-accent-gold">
                          {money(item.price.amount, item.price.currencyCode)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 border border-bone/15 px-2 py-1">
                          <button
                            aria-label="Decrease quantity"
                            disabled={isLoading}
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity - 1)
                            }
                            className="font-mono text-xs text-silver disabled:opacity-40"
                          >
                            −
                          </button>
                          <span className="font-mono text-[10px]">{item.quantity}</span>
                          <button
                            aria-label="Increase quantity"
                            disabled={isLoading}
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity + 1)
                            }
                            className="font-mono text-xs text-silver disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.variantId)}
                          disabled={isLoading}
                          className="font-mono text-[9px] uppercase tracking-widest text-silver/40 hover:text-bone disabled:opacity-40"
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
          <div className="border-t border-bone/10 px-6 py-6">
            <div className="mb-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.25em]">
              <span className="text-silver">Subtotal</span>
              <span>{money(subtotal, currency)}</span>
            </div>
            <p className="mb-4 font-mono text-[9px] uppercase tracking-widest text-silver/40">
              Shipping and taxes calculated at checkout
            </p>
            <button
              disabled={!checkoutUrl || isLoading}
              onClick={() => {
                if (checkoutUrl) window.open(checkoutUrl, "_blank");
              }}
              className="w-full bg-bone py-4 font-mono text-[11px] uppercase tracking-[0.2em] text-ink transition-transform active:scale-[0.98] disabled:opacity-40"
            >
              Checkout
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
