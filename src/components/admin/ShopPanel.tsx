import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PanelHeader, StateNote } from "@/components/admin/ui";
import {
  deleteProductImage,
  listAdminProducts,
  setMainProductImage,
  updateProductCollection,
  updateProductPhoto,
  updateProductPrice,
  updateVariantPrice,
  type AdminProduct,
} from "@/lib/admin.functions";

const COLLECTION_OPTIONS = ["Signature", "Archive"];

const label =
  "font-mono text-[10px] uppercase tracking-[0.2em] text-silver/60";
const field =
  "min-h-11 w-full border border-bone/20 bg-transparent px-3 text-sm text-bone outline-none focus:border-accent-gold";
const action =
  "min-h-11 shrink-0 bg-bone px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink disabled:opacity-60";

export function ShopPanel() {
  const loadProducts = useServerFn(listAdminProducts);

  const products = useQuery({
    queryKey: ["admin-products"],
    queryFn: () => loadProducts({ data: undefined }),
    retry: false,
  });

  return (
    <div className="space-y-8">
      <PanelHeader
        title="Shop"
        hint="Set prices per size, swap photos and move pieces — the Signature and Cuddle House pages pick the change up straight away."
      />
      <StateNote
        loading={products.isLoading}
        error={products.isError ? products.error : undefined}
        empty={!products.isLoading && (products.data?.length ?? 0) === 0}
        emptyText="No products in the store yet."
      />
      <div className="space-y-6">
        {products.data?.map((product) => (
          <ProductRow key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

function ProductRow({ product }: { product: AdminProduct }) {
  const queryClient = useQueryClient();
  const savePrice = useServerFn(updateProductPrice);
  const saveVariant = useServerFn(updateVariantPrice);
  const saveCollection = useServerFn(updateProductCollection);
  const savePhoto = useServerFn(updateProductPhoto);
  const makeMain = useServerFn(setMainProductImage);
  const removeImage = useServerFn(deleteProductImage);

  const [price, setPrice] = useState(product.variants[0]?.price ?? "");
  const [collection, setCollection] = useState(product.productType);
  const [photoUrl, setPhotoUrl] = useState("");
  const [sizePrices, setSizePrices] = useState<Record<number, string>>(() =>
    Object.fromEntries(product.variants.map((v) => [v.id, v.price])),
  );

  useEffect(() => {
    setPrice(product.variants[0]?.price ?? "");
    setCollection(product.productType);
    setSizePrices(Object.fromEntries(product.variants.map((v) => [v.id, v.price])));
  }, [product]);

  // Refresh the admin list and every storefront query, so the Signature
  // collection and the Cuddle House strip show the edit immediately.
  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-products"] }),
      queryClient.invalidateQueries({ queryKey: ["products"] }),
      queryClient.invalidateQueries({ queryKey: ["product"] }),
    ]);
  };

  const done = (message: string) => {
    toast.success(message);
    void refresh();
  };
  const failed = (e: Error) => toast.error(e.message);

  const priceMutation = useMutation({
    mutationFn: () => savePrice({ data: { productId: product.id, price } }),
    onSuccess: () => done(`Price updated for ${product.title}`),
    onError: failed,
  });

  const sizeMutation = useMutation({
    mutationFn: (v: { variantId: number; price: string }) => saveVariant({ data: v }),
    onSuccess: () => done("Size price updated"),
    onError: failed,
  });

  const collectionMutation = useMutation({
    mutationFn: () => saveCollection({ data: { productId: product.id, collection } }),
    onSuccess: () => done(`${product.title} moved to ${collection}`),
    onError: failed,
  });

  const photoMutation = useMutation({
    mutationFn: (payload: { src?: string; attachment?: string; filename?: string }) =>
      savePhoto({ data: { productId: product.id, ...payload } }),
    onSuccess: () => {
      setPhotoUrl("");
      done(`Photo added to ${product.title}`);
    },
    onError: failed,
  });

  const mainMutation = useMutation({
    mutationFn: (imageId: number) => makeMain({ data: { productId: product.id, imageId } }),
    onSuccess: () => done("Main photo updated"),
    onError: failed,
  });

  const deleteMutation = useMutation({
    mutationFn: (imageId: number) => removeImage({ data: { productId: product.id, imageId } }),
    onSuccess: () => done("Photo removed"),
    onError: failed,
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
    priceMutation.isPending ||
    sizeMutation.isPending ||
    collectionMutation.isPending ||
    photoMutation.isPending ||
    mainMutation.isPending ||
    deleteMutation.isPending;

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

      <div className="min-w-0 space-y-6">
        <div>
          <h2 className="font-display text-xl italic">{product.title}</h2>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/50">
            {product.status} · {product.variants.length} sizes
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Price (all sizes)</span>
            <div className="mt-2 flex gap-2">
              <input
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={field}
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => priceMutation.mutate()}
                className={action}
              >
                Save
              </button>
            </div>
          </label>

          <label className="block">
            <span className={label}>Collection</span>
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
                {!COLLECTION_OPTIONS.includes(collection) && (
                  <option value={collection}>{collection}</option>
                )}
              </select>
              <button
                type="button"
                disabled={busy}
                onClick={() => collectionMutation.mutate()}
                className={action}
              >
                Move
              </button>
            </div>
          </label>
        </div>

        <section>
          <h3 className={label}>Sizes</h3>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {product.variants.map((variant) => (
              <li key={variant.id} className="flex items-center gap-2">
                <span className="w-14 shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/60">
                  {variant.title}
                </span>
                <input
                  inputMode="decimal"
                  aria-label={`Price for size ${variant.title}`}
                  value={sizePrices[variant.id] ?? ""}
                  onChange={(e) =>
                    setSizePrices((prev) => ({ ...prev, [variant.id]: e.target.value }))
                  }
                  className={field}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    sizeMutation.mutate({
                      variantId: variant.id,
                      price: sizePrices[variant.id] ?? variant.price,
                    })
                  }
                  className={action}
                >
                  Save
                </button>
              </li>
            ))}
          </ul>
        </section>

        {product.images.length > 0 && (
          <section>
            <h3 className={label}>Photos</h3>
            <ul className="mt-2 flex flex-wrap gap-3">
              {product.images.map((image) => (
                <li key={image.id} className="w-24">
                  <img
                    src={image.src}
                    alt=""
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover"
                  />
                  <div className="mt-1 flex gap-1">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => mainMutation.mutate(image.id)}
                      className="min-h-9 flex-1 border border-bone/20 font-mono text-[9px] uppercase tracking-[0.15em] text-silver/70 disabled:opacity-60"
                    >
                      Main
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => deleteMutation.mutate(image.id)}
                      className="min-h-9 flex-1 border border-bone/20 font-mono text-[9px] uppercase tracking-[0.15em] text-silver/70 disabled:opacity-60"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Upload a new photo</span>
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
            <span className={label}>…or paste a photo link</span>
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
                className={action}
              >
                Add
              </button>
            </div>
          </label>
        </div>
      </div>
    </article>
  );
}
