import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Container, PageHeading } from "@/components/Container";
import { supabase } from "@/integrations/supabase/client";
import {
  ensureAdminAccess,
  listAdminProducts,
  updateProductCollection,
  updateProductPhoto,
  updateProductPrice,
  type AdminProduct,
} from "@/lib/admin.functions";

const COLLECTION_OPTIONS = ["Bodysuits", "Clubwear", "Lingerie", "Costumes"];

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Shop Admin | SnowGlo" },
      { name: "description", content: "Private SnowGlo shop management." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Shop Admin | SnowGlo" },
      { property: "og:description", content: "Private SnowGlo shop management." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const ensureAccess = useServerFn(ensureAdminAccess);
  const loadProducts = useServerFn(listAdminProducts);

  const access = useQuery({
    queryKey: ["admin-access"],
    queryFn: () => ensureAccess({ data: undefined }),
    retry: false,
  });

  const isAdmin = access.data?.isAdmin === true;

  const products = useQuery({
    queryKey: ["admin-products"],
    queryFn: () => loadProducts({ data: undefined }),
    enabled: isAdmin,
    retry: false,
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <Container className="py-12 sm:py-16">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <PageHeading
          eyebrow="Admin"
          title="Manage the shop"
          intro="Change prices, photos and collections here — the storefront updates on its own."
        />
        <button
          type="button"
          onClick={signOut}
          className="min-h-11 border border-bone/25 px-5 font-mono text-[11px] uppercase tracking-[0.2em] text-silver hover:border-accent-gold hover:text-accent-gold"
        >
          Sign out
        </button>
      </div>

      {access.isLoading && (
        <p className="mt-12 font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60">
          Checking access…
        </p>
      )}

      {!access.isLoading && !isAdmin && (
        <p className="mt-12 max-w-lg text-sm leading-relaxed text-silver/75">
          This account isn't on the staff list. Sign in with jessica@snowglo.me,
          or ask for your address to be added.
        </p>
      )}

      {isAdmin && (
        <div className="mt-12 space-y-6">
          {products.isLoading && (
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60">
              Loading products…
            </p>
          )}
          {products.isError && (
            <p className="text-sm text-red-400">
              {(products.error as Error)?.message ?? "Couldn't load products."}
            </p>
          )}
          {products.data?.map((product) => (
            <ProductRow key={product.id} product={product} />
          ))}
          {products.data?.length === 0 && (
            <p className="text-sm text-silver/70">No products in the store yet.</p>
          )}
        </div>
      )}
    </Container>
  );
}

function ProductRow({ product }: { product: AdminProduct }) {
  const queryClient = useQueryClient();
  const savePrice = useServerFn(updateProductPrice);
  const saveCollection = useServerFn(updateProductCollection);
  const savePhoto = useServerFn(updateProductPhoto);

  const [price, setPrice] = useState(product.variants[0]?.price ?? "");
  const [collection, setCollection] = useState(product.productType);
  const [photoUrl, setPhotoUrl] = useState("");

  useEffect(() => {
    setPrice(product.variants[0]?.price ?? "");
    setCollection(product.productType);
  }, [product]);

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["admin-products"] });

  const priceMutation = useMutation({
    mutationFn: () => savePrice({ data: { productId: product.id, price } }),
    onSuccess: () => {
      toast.success(`Price updated for ${product.title}`);
      void refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const collectionMutation = useMutation({
    mutationFn: () => saveCollection({ data: { productId: product.id, collection } }),
    onSuccess: () => {
      toast.success(`${product.title} moved to ${collection}`);
      void refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const photoMutation = useMutation({
    mutationFn: (payload: { src?: string; attachment?: string; filename?: string }) =>
      savePhoto({ data: { productId: product.id, ...payload } }),
    onSuccess: () => {
      toast.success(`Photo updated for ${product.title}`);
      setPhotoUrl("");
      void refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function onFile(file: File) {
    const buffer = await file.arrayBuffer();
    let binary = "";
    new Uint8Array(buffer).forEach((b) => {
      binary += String.fromCharCode(b);
    });
    photoMutation.mutate({ attachment: btoa(binary), filename: file.name });
  }

  const busy =
    priceMutation.isPending || collectionMutation.isPending || photoMutation.isPending;

  return (
    <article className="grid gap-6 border border-bone/10 p-5 sm:grid-cols-[7rem_minmax(0,1fr)] sm:p-6">
      <div>
        {product.image ? (
          <img
            src={product.image}
            alt=""
            loading="lazy"
            className="aspect-[3/4] w-full object-cover"
          />
        ) : (
          <div className="grid aspect-[3/4] w-full place-items-center border border-bone/10 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
            No photo
          </div>
        )}
      </div>

      <div className="min-w-0 space-y-5">
        <div>
          <h2 className="font-display text-xl italic">{product.title}</h2>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/50">
            {product.status} · {product.variants.length} sizes
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/60">
              Price (all sizes)
            </span>
            <div className="mt-2 flex gap-2">
              <input
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="min-h-11 w-full border border-bone/20 bg-transparent px-3 text-sm text-bone outline-none focus:border-accent-gold"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => priceMutation.mutate()}
                className="min-h-11 shrink-0 bg-bone px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink disabled:opacity-60"
              >
                Save
              </button>
            </div>
          </label>

          <label className="block">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/60">
              Collection
            </span>
            <div className="mt-2 flex gap-2">
              <select
                value={collection}
                onChange={(e) => setCollection(e.target.value)}
                className="min-h-11 w-full border border-bone/20 bg-ink px-3 text-sm text-bone outline-none focus:border-accent-gold"
              >
                {COLLECTION_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={busy}
                onClick={() => collectionMutation.mutate()}
                className="min-h-11 shrink-0 bg-bone px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink disabled:opacity-60"
              >
                Move
              </button>
            </div>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/60">
              Upload a new main photo
            </span>
            <input
              type="file"
              accept="image/*"
              disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void onFile(file);
                e.target.value = "";
              }}
              className="mt-2 block w-full text-xs text-silver/70 file:mr-3 file:min-h-11 file:border-0 file:bg-bone file:px-4 file:font-mono file:text-[10px] file:uppercase file:tracking-[0.2em] file:text-ink"
            />
          </label>

          <label className="block">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/60">
              …or paste a photo link
            </span>
            <div className="mt-2 flex gap-2">
              <input
                type="url"
                value={photoUrl}
                placeholder="https://…"
                onChange={(e) => setPhotoUrl(e.target.value)}
                className="min-h-11 w-full border border-bone/20 bg-transparent px-3 text-sm text-bone outline-none placeholder:text-silver/40 focus:border-accent-gold"
              />
              <button
                type="button"
                disabled={busy || !photoUrl}
                onClick={() => photoMutation.mutate({ src: photoUrl })}
                className="min-h-11 shrink-0 bg-bone px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink disabled:opacity-60"
              >
                Set
              </button>
            </div>
          </label>
        </div>
      </div>
    </article>
  );
}
