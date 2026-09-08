import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Container } from "@/components/Container";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductGrid } from "@/components/ProductGrid";
import {
  defaultSelection,
  findVariant,
  VariantSelector,
} from "@/components/VariantSelector";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { productQuery, productsQuery } from "@/lib/queries";
import { COLLECTIONS, money } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { useUiStore } from "@/stores/uiStore";

export const Route = createFileRoute("/product/$handle")({
  head: ({ params }) => {
    const readable = params.handle.replace(/-/g, " ");
    const title = `${readable} | SnowGlo`;
    const description = `${readable} — a curated SnowGlo piece with fit guidance, discreet delivery and secure checkout.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProductPage,
  errorComponent: () => (
    <Container className="py-28 text-center">
      <h1 className="font-display text-4xl italic">This page didn't load</h1>
      <p className="mt-4 text-sm text-silver/60">Please refresh and try again.</p>
    </Container>
  ),
});

function ProductPage() {
  const { handle } = Route.useParams();
  const { data, isLoading, isError } = useQuery(productQuery(handle));

  const [selection, setSelection] = useState<Record<string, string> | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const busy = useCartStore((s) => s.isLoading);
  const openBag = useUiStore((s) => s.openBag);

  const p = data?.node;
  const variants = useMemo(
    () => p?.variants.edges.map((v) => v.node) ?? [],
    [p],
  );
  const activeSelection = selection ?? defaultSelection(variants);
  const selected = findVariant(variants, activeSelection) ?? variants[0];

  const collection = useMemo(() => {
    if (!p) return undefined;
    const type = p.productType?.toLowerCase() ?? "";
    return COLLECTIONS.find(
      (c) => c.handle === type || p.tags.some((t) => t.toLowerCase() === c.handle),
    );
  }, [p]);

  const related = useQuery({
    ...productsQuery(collection?.handle ?? "all", collection?.query),
    enabled: Boolean(p),
  });

  if (isLoading) {
    return (
      <Container className="py-12">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="aspect-[3/4] w-full animate-pulse bg-bone/5" />
          <div className="flex flex-col gap-4">
            <div className="h-8 w-2/3 animate-pulse bg-bone/5" />
            <div className="h-4 w-1/4 animate-pulse bg-bone/5" />
            <div className="h-24 w-full animate-pulse bg-bone/5" />
          </div>
        </div>
      </Container>
    );
  }

  if (isError || !p) {
    return (
      <Container className="py-28 text-center">
        <h1 className="font-display text-4xl italic">Piece not found</h1>
        <p className="mt-4 text-sm text-silver/60">
          This piece may have sold out or moved.
        </p>
        <Link
          to="/shop"
          className="mt-8 inline-block min-h-11 border border-bone/20 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.25em] text-accent-gold"
        >
          Browse the shop
        </Link>
      </Container>
    );
  }

  const price = selected?.price ?? p.priceRange.minVariantPrice;
  const soldOut = !selected?.availableForSale;

  async function addToBag() {
    if (!selected || !data) return;
    try {
      await addItem({
        product: data,
        variantId: selected.id,
        variantTitle: selected.title,
        price: selected.price,
        quantity,
        selectedOptions: selected.selectedOptions,
      });
      setAdded(true);
      openBag();
    } catch {
      toast.error("Couldn't add that to your bag. Please try again.");
    }
  }

  const relatedProducts = (related.data ?? [])
    .filter((r) => r.node.handle !== p.handle)
    .slice(0, 4);

  return (
    <Container className="py-8 pb-28 sm:py-12 md:pb-16">
      <nav aria-label="Breadcrumb" className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/50">
        <Link to="/shop" className="hover:text-accent-gold">
          Shop
        </Link>
        {collection && (
          <>
            <span className="px-2">/</span>
            <Link
              to="/collections/$handle"
              params={{ handle: collection.handle }}
              className="hover:text-accent-gold"
            >
              {collection.name}
            </Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-14">
        <ProductGallery
          images={p.images.edges.map((i) => i.node)}
          title={p.title}
        />

        <div className="md:sticky md:top-28 md:self-start">
          <h1 className="font-display text-3xl italic leading-tight sm:text-4xl lg:text-5xl">
            {p.title}
          </h1>
          <p className="mt-3 font-mono text-base text-accent-gold">
            {money(price.amount, price.currencyCode)}
          </p>

          {p.description && (
            <p className="mt-6 whitespace-pre-line text-[0.95rem] leading-relaxed text-silver/75">
              {p.description}
            </p>
          )}

          <VariantSelector
            options={p.options}
            variants={variants}
            selection={activeSelection}
            onChange={(name, value) => {
              setSelection({ ...activeSelection, [name]: value });
              setAdded(false);
            }}
          />

          <div className="mt-8 flex items-center gap-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-silver">
              Qty
            </span>
            <div className="flex items-center border border-bone/20">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="h-11 w-11 text-silver"
              >
                −
              </button>
              <span className="min-w-8 text-center font-mono text-sm">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="h-11 w-11 text-silver"
              >
                +
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={addToBag}
            disabled={busy || soldOut}
            className="mt-8 hidden min-h-12 w-full bg-bone py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-transform active:scale-[0.99] disabled:opacity-40 md:block"
          >
            {soldOut ? "Sold out" : busy ? "Adding…" : added ? "Added to bag" : "Add to bag"}
          </button>

          <Accordion type="single" collapsible className="mt-10 border-t border-bone/10">
            <AccordionItem value="ship" className="border-bone/10">
              <AccordionTrigger className="font-mono text-[11px] uppercase tracking-[0.2em] hover:no-underline">
                Shipping &amp; discreet delivery
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-silver/70">
                Orders placed before 2pm ship the same business day in plain, unmarked
                packaging with a neutral sender name. Standard delivery takes 3–5 business
                days, express 1–2.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="returns" className="border-bone/10">
              <AccordionTrigger className="font-mono text-[11px] uppercase tracking-[0.2em] hover:no-underline">
                Returns
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-silver/70">
                Unworn items with hygiene liners and tags intact can be returned within 14
                days. For hygiene reasons, hosiery and bodysuits worn without the liner
                cannot be returned.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="care" className="border-bone/10">
              <AccordionTrigger className="font-mono text-[11px] uppercase tracking-[0.2em] hover:no-underline">
                Fit &amp; care
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-silver/70">
                Between sizes? Size down in stretch styles, up in structured pieces. Hand
                wash cool with a gentle detergent and lay flat to dry.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-bone/10 pt-14">
          <h2 className="mb-8 font-display text-2xl italic sm:text-3xl">
            You may also like
          </h2>
          <ProductGrid products={relatedProducts} />
        </section>
      )}

      {/* Mobile sticky add-to-bag */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-bone/10 bg-ink/95 px-5 py-3 backdrop-blur md:hidden">
        <button
          type="button"
          onClick={addToBag}
          disabled={busy || soldOut}
          className="min-h-12 w-full bg-bone py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink disabled:opacity-40"
        >
          {soldOut
            ? "Sold out"
            : busy
              ? "Adding…"
              : added
                ? "Added to bag"
                : `Add to bag — ${money(price.amount, price.currencyCode)}`}
        </button>
      </div>
    </Container>
  );
}
