import { X } from "lucide-react";
import { useEffect, useRef } from "react";

import { CartCheckout, CartLineItems } from "@/components/CartContents";
import { useCartStore } from "@/stores/cartStore";
import { useUiStore } from "@/stores/uiStore";

export function CartDrawer() {
  const isOpen = useUiStore((state) => state.isBagOpen);
  const closeBag = useUiStore((state) => state.closeBag);
  const items = useCartStore((state) => state.items);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeBag();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input, select, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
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
  const count = items.reduce((total, item) => total + item.quantity, 0);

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
          <CartLineItems />
        </div>
        {items.length > 0 && (
          <div className="border-t border-bone/10 px-5 py-5 sm:px-6">
            <CartCheckout onCheckout={closeBag} />
          </div>
        )}
      </div>
    </div>
  );
}
