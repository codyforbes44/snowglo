import { Link } from "@tanstack/react-router";

import { COLLECTIONS } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { useUiStore } from "@/stores/uiStore";

export function SiteHeader() {
  const items = useCartStore((s) => s.items);
  const openBag = useUiStore((s) => s.openBag);
  const count = items.reduce((n, i) => n + i.quantity, 0);

  return (
    <header className="sticky top-0 z-50 border-b border-bone/5 bg-ink/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          to="/"
          className="font-mono text-[10px] uppercase tracking-[0.3em] text-silver hover:text-bone"
        >
          SnowGlo
        </Link>

        <nav className="hidden gap-6 md:flex">
          {COLLECTIONS.map((c) => (
            <Link
              key={c.handle}
              to="/collections/$handle"
              params={{ handle: c.handle }}
              className="font-mono text-[10px] uppercase tracking-[0.25em] text-silver/70 transition-colors hover:text-accent-gold"
              activeProps={{ className: "text-accent-gold" }}
            >
              {c.name}
            </Link>
          ))}
          <Link
            to="/contact"
            className="font-mono text-[10px] uppercase tracking-[0.25em] text-silver/70 transition-colors hover:text-accent-gold"
            activeProps={{ className: "text-accent-gold" }}
          >
            Contact
          </Link>

        </nav>

        <button
          onClick={openBag}
          className="font-mono text-[10px] uppercase tracking-[0.3em] text-silver transition-colors hover:text-accent-gold"
        >
          Bag ({String(count).padStart(2, "0")})
        </button>
      </div>

      <nav className="flex gap-5 overflow-x-auto border-t border-bone/5 px-6 py-3 md:hidden">
        {COLLECTIONS.map((c) => (
          <Link
            key={c.handle}
            to="/collections/$handle"
            params={{ handle: c.handle }}
            className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.25em] text-silver/70"
            activeProps={{ className: "text-accent-gold" }}
          >
            {c.name}
          </Link>
        ))}
        <Link
          to="/contact"
          className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.25em] text-silver/70"
          activeProps={{ className: "text-accent-gold" }}
        >
          Contact
        </Link>
      </nav>

    </header>
  );
}
