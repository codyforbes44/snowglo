import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { MobileNav } from "@/components/MobileNav";
import { useMember } from "@/lib/member";
import { PRIMARY_LINKS } from "@/lib/nav";

import { useCartStore } from "@/stores/cartStore";
import { useUiStore } from "@/stores/uiStore";

const linkBase =
  "relative flex min-h-11 items-center font-mono text-[11px] uppercase tracking-[0.25em] text-silver/75 transition-colors hover:text-accent-gold focus-visible:text-accent-gold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-gold/60";

const activeLink = { className: "text-accent-gold" };

export function SiteHeader() {
  const { userId } = useMember();
  const items = useCartStore((s) => s.items);
  const openBag = useUiStore((s) => s.openBag);
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setMounted(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const count = mounted ? items.reduce((n, i) => n + i.quantity, 0) : 0;

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-ink/90 backdrop-blur-md transition-[border-color,box-shadow,background-color] duration-300 motion-reduce:transition-none ${
        scrolled
          ? "border-bone/15 bg-ink/95 shadow-[0_12px_30px_-24px_rgba(0,0,0,0.9)]"
          : "border-bone/10"
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:border focus:border-accent-gold focus:bg-ink focus:px-3 focus:py-2 focus:font-mono focus:text-[11px] focus:uppercase focus:tracking-[0.25em] focus:text-accent-gold"
      >
        Skip to content
      </a>

      <div className="mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:gap-4 sm:px-8 sm:py-4">
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          onClick={() => setMenuOpen(true)}
          className="-ml-2 grid h-11 w-11 shrink-0 place-items-center text-silver transition-colors hover:text-accent-gold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-gold/60 lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <Link
          to="/"
          aria-label="SnowGlo, home"
          className="flex min-h-11 min-w-0 items-center justify-center truncate font-mono text-[12px] uppercase tracking-[0.35em] text-bone transition-colors hover:text-accent-gold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-gold/60 lg:justify-self-start"
        >
          SnowGlo
        </Link>

        <nav
          aria-label="Main"
          className="hidden min-w-0 items-center justify-center gap-6 lg:flex xl:gap-7"
        >
          {PRIMARY_LINKS.map((l) => (
            <Link key={l.label} to={l.to} className={linkBase} activeProps={activeLink}>
              {l.label}
            </Link>
          ))}

          <Link
            to="/community"
            className="pride-glow flex min-h-11 items-center gap-2 border border-accent-gold/60 px-3 font-mono text-[11px] uppercase tracking-[0.25em] text-accent-gold transition-colors hover:bg-accent-gold hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-gold"
            activeProps={{ className: "bg-accent-gold text-ink" }}
          >
            <span className="pride-dot h-1.5 w-1.5" aria-hidden="true" />
            Cuddle House
          </Link>

          {mounted && (
            <Link
              to={userId ? "/member" : "/auth"}
              className={linkBase}
              activeProps={activeLink}
            >
              {userId ? "My profile" : "Join"}
            </Link>
          )}
        </nav>

        <button
          type="button"
          onClick={openBag}
          aria-label={`Open bag, ${count} item${count === 1 ? "" : "s"}`}
          className="relative -mr-2 flex h-11 min-w-11 shrink-0 items-center justify-end gap-2 px-2 font-mono text-[11px] uppercase tracking-[0.25em] text-silver transition-colors hover:text-accent-gold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-gold/60"
        >
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          <span aria-hidden="true" className="hidden sm:inline">
            {String(count).padStart(2, "0")}
          </span>
          {count > 0 && (
            <span
              aria-hidden="true"
              className="absolute right-0 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent-gold px-1 font-mono text-[9px] leading-none text-ink sm:hidden"
            >
              {count > 9 ? "9+" : count}
            </span>
          )}
        </button>
      </div>

      <div className="pride-rule h-px w-full" aria-hidden="true" />

      <MobileNav open={menuOpen} onClose={closeMenu} />
    </header>
  );
}
