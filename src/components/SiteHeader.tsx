import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { MobileNav } from "@/components/MobileNav";
import { COLLECTIONS } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { useUiStore } from "@/stores/uiStore";

const linkBase =
  "font-mono text-[11px] uppercase tracking-[0.25em] text-silver/75 transition-colors hover:text-accent-gold focus-visible:text-accent-gold";

export function SiteHeader() {
  const items = useCartStore((s) => s.items);
  const openBag = useUiStore((s) => s.openBag);
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMounted(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const count = mounted ? items.reduce((n, i) => n + i.quantity, 0) : 0;

  return (
    <header className="sticky top-0 z-50 border-b border-bone/10 bg-ink/90 backdrop-blur-md">
      <div className="mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 sm:px-8">
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
          className="-ml-2 grid h-11 w-11 shrink-0 place-items-center text-silver lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <Link
          to="/"
          className="justify-self-center font-mono text-[12px] uppercase tracking-[0.35em] text-bone lg:justify-self-start"
        >
          SnowGlo
        </Link>

        <nav
          aria-label="Main"
          className="hidden min-w-0 justify-center gap-7 lg:flex"
        >
          <Link to="/shop" className={linkBase} activeProps={{ className: "text-accent-gold" }}>
            Shop
          </Link>
          {COLLECTIONS.map((c) => (
            <Link
              key={c.handle}
              to="/collections/$handle"
              params={{ handle: c.handle }}
              className={linkBase}
              activeProps={{ className: "text-accent-gold" }}
            >
              {c.name}
            </Link>
          ))}
          <Link
            to="/signature"
            className={linkBase}
            activeProps={{ className: "text-accent-gold" }}
          >
            Signature
          </Link>
          <Link to="/about" className={linkBase} activeProps={{ className: "text-accent-gold" }}>
            About
          </Link>
          <Link to="/contact" className={linkBase} activeProps={{ className: "text-accent-gold" }}>
            Contact
          </Link>
          <Link
            to="/community"
            className="pride-glow flex items-center gap-2 border border-accent-gold/60 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.25em] text-accent-gold transition-colors hover:bg-accent-gold hover:text-ink"
            activeProps={{ className: "bg-accent-gold text-ink" }}
          >
            <span className="pride-dot h-1.5 w-1.5" aria-hidden="true" />
            Cuddle House
          </Link>
        </nav>

        <button
          type="button"
          onClick={openBag}
          aria-label={`Open bag, ${count} item${count === 1 ? "" : "s"}`}
          className="-mr-2 flex h-11 min-w-11 shrink-0 items-center justify-end gap-2 px-2 font-mono text-[11px] uppercase tracking-[0.25em] text-silver transition-colors hover:text-accent-gold"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span aria-hidden="true">{String(count).padStart(2, "0")}</span>
        </button>
      </div>

      <div className="pride-rule h-px w-full" aria-hidden="true" />

      <MobileNav open={menuOpen} onClose={closeMenu} />
    </header>
  );
}
