import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";

import { COLLECTIONS } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { useUiStore } from "@/stores/uiStore";

const linkBase =
  "font-mono text-[11px] uppercase tracking-[0.25em] text-silver/75 transition-colors hover:text-accent-gold focus-visible:text-accent-gold";

const mobileLink =
  "border-b border-bone/5 py-4 font-mono text-[12px] uppercase tracking-[0.25em] text-silver hover:text-accent-gold";


export function SiteHeader() {
  const items = useCartStore((s) => s.items);
  const openBag = useUiStore((s) => s.openBag);
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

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
          <Link to="/about" className={linkBase} activeProps={{ className: "text-accent-gold" }}>
            About
          </Link>
          <Link to="/contact" className={linkBase} activeProps={{ className: "text-accent-gold" }}>
            Contact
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

      {menuOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div
            className="absolute inset-0 bg-ink/80 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
          <nav
            aria-label="Mobile"
            className="absolute inset-y-0 left-0 flex w-[82%] max-w-xs flex-col gap-2 border-r border-bone/10 bg-ink px-6 py-6"
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="font-mono text-[12px] uppercase tracking-[0.35em]">
                SnowGlo
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className="grid h-11 w-11 place-items-center text-silver"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <Link
              to="/shop"
              onClick={() => setMenuOpen(false)}
              className={mobileLink}
              activeProps={{ className: "text-accent-gold" }}
            >
              Shop all
            </Link>
            {COLLECTIONS.map((c) => (
              <Link
                key={c.handle}
                to="/collections/$handle"
                params={{ handle: c.handle }}
                onClick={() => setMenuOpen(false)}
                className={mobileLink}
                activeProps={{ className: "text-accent-gold" }}
              >
                {c.name}
              </Link>
            ))}
            <Link
              to="/about"
              onClick={() => setMenuOpen(false)}
              className={mobileLink}
              activeProps={{ className: "text-accent-gold" }}
            >
              Our story
            </Link>
            <Link
              to="/size-guide"
              onClick={() => setMenuOpen(false)}
              className={mobileLink}
              activeProps={{ className: "text-accent-gold" }}
            >
              Size &amp; fit
            </Link>
            <Link
              to="/shipping"
              onClick={() => setMenuOpen(false)}
              className={mobileLink}
              activeProps={{ className: "text-accent-gold" }}
            >
              Discreet delivery
            </Link>
            <Link
              to="/contact"
              onClick={() => setMenuOpen(false)}
              className={mobileLink}
              activeProps={{ className: "text-accent-gold" }}
            >
              Contact &amp; FAQ
            </Link>


          </nav>
        </div>
      )}
    </header>
  );
}
