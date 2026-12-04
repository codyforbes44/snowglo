import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { MobileNav } from "@/components/MobileNav";
import { Button } from "@/components/ui/button";
import { NAV_CATEGORIES } from "@/lib/categories";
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
      <div className="mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 sm:gap-4 sm:px-8 sm:py-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          onClick={() => setMenuOpen(true)}
          className="-ml-2 h-11 w-11 shrink-0 rounded-none text-silver hover:bg-transparent hover:text-accent-gold focus-visible:ring-accent-gold/60 lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </Button>

        <Link
          to="/"
          aria-label="SnowGlo, home"
          className="flex min-h-11 min-w-0 items-center justify-center truncate font-mono text-[12px] uppercase tracking-[0.35em] text-bone transition-colors hover:text-accent-gold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-gold/60 lg:justify-self-start"
        >
          SnowGlo
        </Link>

        <nav
          aria-label="Main"
          className="hidden min-w-0 items-center justify-center gap-5 lg:flex xl:gap-7"
        >
          {PRIMARY_LINKS.map((l) => (
            <Link key={l.label} to={l.to} className={linkBase} activeProps={activeLink}>
              {l.label}
            </Link>
          ))}

          {mounted && (
            <Link
              to={userId ? "/member" : "/auth"}
              className={linkBase}
              activeProps={activeLink}
            >
              {userId ? "Account" : "Sign in"}
            </Link>
          )}
        </nav>

        <Button
          type="button"
          variant="ghost"
          onClick={openBag}
          aria-label={`Open bag, ${count} item${count === 1 ? "" : "s"}`}
          className="relative -mr-2 h-11 min-w-11 shrink-0 justify-end gap-2 rounded-none px-2 font-mono text-[11px] uppercase tracking-[0.2em] text-silver hover:bg-transparent hover:text-accent-gold focus-visible:ring-accent-gold/60"
        >
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          <span aria-hidden="true" className="hidden sm:inline">
            Bag · {count}
          </span>
          {count > 0 && (
            <span
              aria-hidden="true"
              className="absolute right-0 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent-gold px-1 font-mono text-[9px] leading-none text-ink sm:hidden"
            >
              {count > 9 ? "9+" : count}
            </span>
          )}
        </Button>
      </div>

      <div className="pride-rule h-px w-full" aria-hidden="true" />

      <nav
        aria-label="Shop categories"
        className="mx-auto hidden max-w-6xl items-center justify-center gap-8 px-8 lg:flex"
      >
        <Link
          to="/signature"
          className="flex min-h-10 items-center font-mono text-[10px] uppercase tracking-[0.22em] text-silver/60 transition-colors hover:text-accent-gold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-gold/60"
          activeOptions={{ exact: true }}
          activeProps={{ className: "text-accent-gold" }}
        >
          Shop all
        </Link>
        {NAV_CATEGORIES.map((category) => (
          <Link
            key={category.slug}
            to="/signature"
            search={{ type: category.slug }}
            className="flex min-h-10 items-center font-mono text-[10px] uppercase tracking-[0.22em] text-silver/60 transition-colors hover:text-accent-gold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-gold/60"
            activeOptions={{ includeSearch: true }}
            activeProps={{ className: "text-accent-gold" }}
          >
            {category.label}
          </Link>
        ))}
      </nav>

      <MobileNav open={menuOpen} onClose={closeMenu} />
    </header>
  );
}
