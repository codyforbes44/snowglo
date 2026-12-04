import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { Container } from "@/components/Container";
import { Button } from "@/components/ui/button";
import { recommendProducts, type StylistResult } from "@/lib/stylist.functions";
import { imageUrl, money } from "@/lib/shopify";
import { SITE_URL } from "@/lib/categories";

const DESCRIPTION =
  "Tell SnowGlo's personal stylist your style, fit and occasion and get curated picks from Jessica's full collection.";

export const Route = createFileRoute("/stylist")({
  head: () => ({
    meta: [
      { title: "Personal Stylist | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Personal Stylist | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/stylist` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/stylist` }],
  }),
  component: StylistPage,
});

const field =
  "w-full border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function StylistPage() {
  const recommend = useServerFn(recommendProducts);
  const [form, setForm] = useState({ style: "", fit: "", occasion: "", budget: "" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<StylistResult | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.style.trim().length < 3 || loading) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(await recommend({ data: form }));
    } catch {
      setResult({ ok: false, error: "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container className="py-16 md:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Personal stylist</p>
        <h1 className="mt-4 font-display text-4xl md:text-5xl">Find your pieces</h1>
        <p className="mt-4 text-muted-foreground">
          Describe your style, how you like things to fit, and the occasion. We'll pick from Jessica's collection for you.
        </p>
      </div>

      <form onSubmit={onSubmit} className="mx-auto mt-12 grid max-w-2xl gap-5">
        <label className="grid gap-2 text-sm">
          Your style *
          <textarea required minLength={3} maxLength={600} rows={3} className={field} value={form.style} onChange={set("style")}
            placeholder="Romantic and soft, lots of lace, blush and black tones…" />
        </label>
        <label className="grid gap-2 text-sm">
          Fit preferences
          <input maxLength={400} className={field} value={form.fit} onChange={set("fit")}
            placeholder="Size M, supportive bra, high-waist bottoms…" />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm">
            Occasion
            <input maxLength={300} className={field} value={form.occasion} onChange={set("occasion")}
              placeholder="Anniversary, honeymoon, beach trip…" />
          </label>
          <label className="grid gap-2 text-sm">
            Budget
            <input maxLength={40} className={field} value={form.budget} onChange={set("budget")} placeholder="Under $60" />
          </label>
        </div>
        <Button type="submit" size="lg" disabled={loading} className="min-h-11 rounded-none">
          {loading ? "Styling your picks…" : "Get my recommendations"}
        </Button>
      </form>

      <div aria-live="polite" className="mx-auto mt-14 max-w-5xl">
        {result && !result.ok && <p className="text-center text-destructive">{result.error}</p>}
        {result?.ok && (
          <>
            <p className="text-center font-display text-xl">{result.intro}</p>
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {result.picks.map((p) => (
                <li key={p.handle}>
                  <Link to="/product/$handle" params={{ handle: p.handle }} search={{ add: "1" }} className="group block">
                    <div className="aspect-[3/4] overflow-hidden bg-muted">
                      {p.image && (
                        <img src={imageUrl(p.image, 640)} alt={p.title} loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      )}
                    </div>
                    <p className="mt-4 text-xs uppercase tracking-widest text-muted-foreground">{p.productType}</p>
                    <h2 className="mt-1 font-display text-lg group-hover:underline">{p.title}</h2>
                    <p className="text-sm">{money(p.price, p.currency)}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{p.reason}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Container>
  );
}
