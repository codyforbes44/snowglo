import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { useMember } from "@/lib/member";
import { HELP_LINKS, MEMBER_LINKS, SNOWGLO_LINKS } from "@/lib/nav";
import { NAV_CATEGORIES } from "@/lib/categories";

const itemClass =
  "flex min-h-12 items-center justify-between border-b border-bone/5 py-3 font-mono text-[12px] uppercase tracking-[0.25em] text-silver transition-colors hover:text-accent-gold focus-visible:text-accent-gold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-gold/60";

const groupLabel =
  "mb-1 mt-7 font-mono text-[10px] uppercase tracking-[0.35em] text-silver/35";

export function MobileNav({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const { userId } = useMember();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>("button, a")?.focus();
    }, 60);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(t);
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  const overlay = (
    <div
      className={`fixed inset-0 z-[70] lg:hidden ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-ink/85 backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        ref={panelRef}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className={`absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col border-r border-bone/10 bg-ink shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="flex items-center justify-between border-b border-bone/10 px-6 py-4">
          <span className="font-mono text-[12px] uppercase tracking-[0.35em] text-bone">
            SnowGlo
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close menu"
            onClick={onClose}
            className="-mr-2 h-11 w-11 rounded-none text-silver hover:bg-transparent hover:text-accent-gold focus-visible:ring-accent-gold/60"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
        <div className="pride-rule h-px w-full" aria-hidden="true" />

        <nav
          aria-label="Mobile"
          className="flex-1 overflow-y-auto overscroll-contain px-6 pb-8"
        >
          <p className={`${groupLabel} mt-5`}>Shop</p>
          <Link
            to="/signature"
            onClick={onClose}
            className="flex min-h-12 items-center justify-between border border-accent-gold/60 px-4 font-mono text-[12px] uppercase tracking-[0.25em] text-accent-gold"
            activeOptions={{ exact: true }}
            activeProps={{ className: "bg-accent-gold text-ink" }}
          >
            Shop all
            <span aria-hidden="true">→</span>
          </Link>
          {NAV_CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              to="/signature"
              search={{ type: c.slug }}
              onClick={onClose}
              className={itemClass}
            >
              {c.label}
            </Link>
          ))}
          <Link
            to="/stylist"
            onClick={onClose}
            className={itemClass}
            activeProps={{ className: "text-accent-gold" }}
          >
            Personal stylist
          </Link>

          <p className={groupLabel}>Account</p>
          {mounted && userId ? (
            MEMBER_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={onClose}
                className={itemClass}
                activeProps={{ className: "text-accent-gold" }}
              >
                {l.label}
              </Link>
            ))
          ) : (
            <Link
              to="/auth"
              onClick={onClose}
              className={itemClass}
              activeProps={{ className: "text-accent-gold" }}
            >
              Sign in or join
            </Link>
          )}

          <p className={groupLabel}>Help</p>
          {HELP_LINKS.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              onClick={onClose}
              className={itemClass}
              activeProps={{ className: "text-accent-gold" }}
            >
              {l.label}
            </Link>
          ))}

          <p className={groupLabel}>SnowGlo</p>
          {SNOWGLO_LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={onClose}
              className={itemClass}
              activeProps={{ className: "text-accent-gold" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-bone/10 px-6 py-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-silver/40">
            SNOWGLO — Los Angeles, CA
          </p>
          <p className="mt-2 text-[11px] leading-relaxed text-silver/40">
            Everyone is welcome here.
          </p>
        </div>
      </div>
    </div>
  );

  if (!mounted || typeof document === "undefined") return null;
  return createPortal(overlay, document.body);
}
