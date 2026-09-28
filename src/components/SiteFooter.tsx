import { Link } from "@tanstack/react-router";

import { Container } from "@/components/Container";
import { NewsletterForm } from "@/components/NewsletterForm";
import { CATEGORIES } from "@/lib/categories";
import botifyLogo from "@/assets/botify-logo.png.asset.json";


export function SiteFooter() {
  return (
    <footer className="border-t border-bone/10 bg-ink">
      <div className="border-b border-bone/10">
        <Container className="flex justify-center py-6">
          <img
            src={botifyLogo.url}
            alt="Botify"
            className="h-8 w-auto sm:h-10"
            loading="lazy"
          />
        </Container>
      </div>
      <Container className="py-16 sm:py-20">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="max-w-md">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.3em] text-silver">
              Newsletter
            </h2>
            <p className="mb-6 mt-3 text-sm leading-relaxed text-silver/70">
              New arrivals and private restocks, sent occasionally. Nothing else.
            </p>
            <NewsletterForm />
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-8 gap-y-10 font-mono text-[11px] uppercase tracking-[0.2em] text-silver/70 sm:grid-cols-4 sm:gap-x-10"
          >
            <div className="flex flex-col gap-4">
              <span className="text-silver/40">Shop</span>
              <Link to="/signature" className="pride-underline hover:text-accent-gold">Shop all</Link>
              {CATEGORIES.map((c) => (
                <Link key={c.slug} to="/signature" search={{ type: c.slug }} className="pride-underline hover:text-accent-gold">
                  {c.label}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-4">
              <span className="text-silver/40">Customer care</span>
              <Link to="/size-guide" className="pride-underline hover:text-accent-gold">Size &amp; fit</Link>
              <Link to="/shipping" className="pride-underline hover:text-accent-gold">Discreet delivery</Link>
              <Link to="/returns" className="pride-underline hover:text-accent-gold">Returns</Link>
              <Link to="/contact" className="pride-underline hover:text-accent-gold">Contact</Link>
            </div>
            <div className="flex flex-col gap-4">
              <span className="text-silver/40">Account</span>
              <Link to="/orders" className="pride-underline hover:text-accent-gold">My orders</Link>
              <Link to="/member" className="pride-underline hover:text-accent-gold">My account</Link>
            </div>
            <div className="flex flex-col gap-4">
              <span className="text-silver/40">SnowGlo</span>
              <Link to="/about" className="pride-underline hover:text-accent-gold">Our story</Link>
              <Link to="/community" className="pride-underline hover:text-accent-gold">Cuddle House</Link>
              <Link to="/privacy" className="pride-underline hover:text-accent-gold">Privacy</Link>
              <Link to="/terms" className="pride-underline hover:text-accent-gold">Terms</Link>
            </div>
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-bone/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.35em] text-silver">
             SNOWGLO - DALLAS, TX
          </span>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/50">
            © {new Date().getFullYear()} SnowGlo. All rights reserved.
          </p>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <span className="pride-rule h-px w-10 shrink-0" aria-hidden="true" />
          <p className="text-[0.8rem] leading-relaxed text-silver/55">
            SnowGlo stands with the LGBTQ+ community. Everyone is welcome here.
          </p>
        </div>
      </Container>
    </footer>
  );
}
