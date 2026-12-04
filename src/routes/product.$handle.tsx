import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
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
import { productQuery, productsQuery, sortProducts } from "@/lib/queries";
import { imageUrl, money } from "@/lib/shopify";
import { SITE_URL, categoryForType } from "@/lib/categories";
import { cleanProductDescription, productMetaDescription } from "@/lib/seo";
import { useCartStore } from "@/stores/cartStore";
import { useUiStore } from "@/stores/uiStore";

export const Route = createFileRoute("/product/$handle")({
  validateSearch: (s: Record<string, unknown>) =>
    String(s["add"]) === "1" ? { add: "1" as const } : {},
  loader: async ({ context, params }) => {
    const product = await context.queryClient.ensureQueryData(productQuery(params.handle));
    if (!product) throw notFound();
    return product;
  },
  head: ({ params, loaderData }) => {
    const url = `${SITE_URL}/product/${params.handle}`;
    const p = loaderData?.node;
    if (!p) {
      return {
        meta: [{ title: "Piece unavailable | SnowGlo" }, { name: "robots", content: "noindex" }],
      };
    }
    const title = `${p.title} | SnowGlo`;
    const cleanedDescription = cleanProductDescription(p.description);
    const description = productMetaDescription(p);
    const img = p.images.edges[0]?.node.url;
    const cat = categoryForType(p.productType);
    const price = p.priceRange.minVariantPrice;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        ...(img
          ? [
              { property: "og:image", content: imageUrl(img, 1200) },
              { name: "twitter:image", content: imageUrl(img, 1200) },
            ]
          : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.title,
            description: cleanedDescription || `${p.title} from Jessica Snow's curated collection.`,
            image: p.images.edges.map((e) => e.node.url),
            category: cat?.label,
            brand: { "@type": "Brand", name: "SnowGlo" },
            offers: {
              "@type": "Offer",
              url,
              price: price.amount,
              priceCurrency: price.currencyCode,
              availability: p.variants.edges.some((v) => v.node.availableForSale)
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Shop", item: `${SITE_URL}/signature` },
              ...(cat
                ? [{ "@type": "ListItem", position: 2, name: cat.label, item: `${SITE_URL}/signature?type=${cat.slug}` }]
                : []),
              { "@type": "ListItem", position: cat ? 3 : 2, name: p.title, item: url },
            ],
          }),
        },
      ],
    };
  },
  component: ProductPage,
  errorComponent: () => (
    <Container className="py-28 text-center">
      <h1 className="font-display text-4xl italic">This page didn't load</h1>
      <p className="mt-4 text-sm text-silver/60">Please refresh and try again.</p>
      <Link
        to="/signature"
        className="mt-8 inline-block min-h-11 border border-bone/20 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.25em] text-accent-gold"
      >
        See the collection
      </Link>
    </Container>
  ),
  notFoundComponent: () => (
    <Container className="py-28 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold">404</p>
      <h1 className="mt-4 font-display text-4xl italic">Piece not found</h1>
      <p className="mt-4 text-sm text-silver/60">
        This piece may have sold out or moved. The full collection is still here.
      </p>
      <Link
        to="/signature"
        className="mt-8 inline-block min-h-11 border border-bone/20 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.25em] text-accent-gold"
      >
        See the collection
      </Link>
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
  const { add } = Route.useSearch();
  const navigate = useNavigate();
  const autoAdded = useRef(false);

  const p = data?.node;
  const variants = useMemo(
    () => p?.variants.edges.map((v) => v.node) ?? [],
    [p],
  );
  const activeSelection = selection ?? defaultSelection(variants);
  const selected = findVariant(variants, activeSelection) ?? variants[0];

  // Arriving from a stylist pick (?add=1) drops the piece straight into the bag.
  useEffect(() => {
    if (String(add) !== "1" || !p || !selected?.availableForSale || autoAdded.current) return;
    autoAdded.current = true;
    const variant = selected;
    const product = data!;
    addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      selectedOptions: variant.selectedOptions,
    })
      .then(() => {
        setAdded(true);
        openBag();
        toast.success("Added to your bag from your stylist picks.");
      })
      .catch(() => {
        toast.error("Couldn't add that to your bag. Please try again.");
      })
      .finally(() => {
        void navigate({ to: ".", search: {}, replace: true });
      });
  }, [add, p, selected, data, addItem, openBag, navigate]);

  const related = useQuery({
    ...productsQuery(),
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
          to="/signature"
          className="mt-8 inline-block min-h-11 border border-bone/20 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.25em] text-accent-gold"
        >
          See the collection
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

  const category = categoryForType(p.productType);
  const others = (related.data ?? []).filter((r) => r.node.handle !== p.handle);
  const relatedProducts = sortProducts([
    ...others.filter((r) => categoryForType(r.node.productType)?.slug === category?.slug),
    ...others.filter((r) => categoryForType(r.node.productType)?.slug !== category?.slug),
  ]).slice(0, 4);

  return (
    <Container className="py-8 pb-28 sm:py-12 md:pb-16">
      <nav aria-label="Breadcrumb" className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/50">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link to="/signature" className="hover:text-accent-gold">Shop</Link>
          </li>
          {category && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link to="/signature" search={{ type: category.slug }} className="hover:text-accent-gold">
                  {category.label}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="truncate text-silver/70">{p.title}</li>
        </ol>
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

          <p className="mt-3 text-center text-[11px] leading-relaxed text-silver/50 md:text-left">
            Secure checkout. Shipping calculated at checkout — every parcel leaves in
            plain, unmarked packaging.
          </p>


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
                {category?.slug === "swimwear"
                  ? "Rinse in cool fresh water after chlorine or salt, then dry flat in the shade. Between sizes? Choose the larger for full coverage."
                  : category?.slug === "costumes"
                    ? "Costumes are cut close to the body; check the measurements in our size guide. Spot clean or hand wash cool and dry flat."
                    : "Between sizes? Size down in stretch styles, up in structured pieces. Hand wash cool with a gentle detergent and lay flat to dry."}{" "}
                <Link to="/size-guide" className="underline hover:text-accent-gold">Size guide</Link>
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
