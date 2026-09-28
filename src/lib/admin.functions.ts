import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const SHOP_DOMAIN = "remix-of-jewelry-store-website-template-lq9p3-qgbdrzew.myshopify.com";
const ADMIN_API_VERSION = "2025-07";

type MinimalClient = {
  rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }>;
};

/** Every admin handler calls this first — signed in is not enough. */
async function assertAdmin(context: { supabase: unknown; userId: string }) {
  const client = context.supabase as MinimalClient;
  const { data } = await client.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (data !== true) throw new Error("Forbidden");
}

async function shopifyAdmin<T>(
  path: string,
  init?: { method?: string; body?: unknown },
): Promise<T> {
  const token = process.env["SHOPIFY_ACCESS_TOKEN"];
  if (!token) throw new Error("Store credentials are not configured.");

  const res = await fetch(
    `https://${SHOP_DOMAIN}/admin/api/${ADMIN_API_VERSION}/${path}`,
    {
      method: init?.method ?? "GET",
      headers: {
        "X-Shopify-Access-Token": token,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      ...(init?.body ? { body: JSON.stringify(init.body) } : {}),
    },
  );

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error(
        "The store connection has expired. Reconnect the store, then try again.",
      );
    }
    const detail = await res.text();
    throw new Error(`Store request failed (${res.status}): ${detail.slice(0, 300)}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export type AdminVariant = {
  id: number;
  title: string;
  price: string;
  sku: string | null;
  inventoryQuantity: number | null;
};

export type AdminImage = { id: number; src: string; position: number };

export type AdminProduct = {
  id: number;
  title: string;
  handle: string;
  status: string;
  productType: string;
  image: string | null;
  images: AdminImage[];
  variants: AdminVariant[];
};

type RawProduct = {
  id: number;
  title: string;
  handle: string;
  status: string;
  product_type: string;
  image?: { src: string } | null;
  images?: Array<{ id: number; src: string; position: number }>;
  variants: Array<{
    id: number;
    title: string;
    price: string;
    sku: string | null;
    inventory_quantity: number | null;
  }>;
};

/** Grants the admin role to a signed-in account whose email is allow-listed. */
export const ensureAdminAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const email = (context.claims as { email?: string } | null)?.email?.toLowerCase();
    if (!email) return { isAdmin: false };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: existing } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (existing) return { isAdmin: true };

    const { data: allowed } = await supabaseAdmin
      .from("admin_allowlist")
      .select("email")
      .eq("email", email)
      .maybeSingle();
    if (!allowed) return { isAdmin: false };

    await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: context.userId, role: "admin" });
    return { isAdmin: true };
  });

export const listAdminProducts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminProduct[]> => {
    await assertAdmin(context);
    const data = await shopifyAdmin<{ products: RawProduct[] }>(
      "products.json?limit=100",
    );
    return data.products.map((p) => ({
      id: p.id,
      title: p.title,
      handle: p.handle,
      status: p.status,
      productType: p.product_type,
      image: p.image?.src ?? null,
      images: (p.images ?? []).map((i) => ({
        id: i.id,
        src: i.src,
        position: i.position,
      })),
      variants: p.variants.map((v) => ({
        id: v.id,
        title: v.title,
        price: v.price,
        sku: v.sku,
        inventoryQuantity: v.inventory_quantity,
      })),
    }));
  });

/** Sets the same price across every size of one product. */
export const updateProductPrice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { productId: number; price: string }) => {
    const price = Number(input.price);
    if (!Number.isFinite(price) || price <= 0) throw new Error("Enter a valid price.");
    return { productId: input.productId, price: price.toFixed(2) };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const current = await shopifyAdmin<{ product: RawProduct }>(
      `products/${data.productId}.json`,
    );
    await shopifyAdmin(`products/${data.productId}.json`, {
      method: "PUT",
      body: {
        product: {
          id: data.productId,
          variants: current.product.variants.map((v) => ({
            id: v.id,
            price: data.price,
          })),
        },
      },
    });
    return { ok: true };
  });

export const updateVariantPrice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { variantId: number; price: string }) => {
    const price = Number(input.price);
    if (!Number.isFinite(price) || price <= 0) throw new Error("Enter a valid price.");
    return { variantId: input.variantId, price: price.toFixed(2) };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    await shopifyAdmin(`variants/${data.variantId}.json`, {
      method: "PUT",
      body: { variant: { id: data.variantId, price: data.price } },
    });
    return { ok: true };
  });

/** Collections are driven by product type, so moving a product is one field. */
export const updateProductCollection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { productId: number; collection: string }) => {
    const allowed = ["Signature", "Archive"];
    if (!allowed.includes(input.collection)) throw new Error("Unknown collection.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    await shopifyAdmin(`products/${data.productId}.json`, {
      method: "PUT",
      body: {
        product: {
          id: data.productId,
          product_type: data.collection,
          tags: data.collection.toLowerCase(),
        },
      },
    });
    return { ok: true };
  });

/** Adds a photo and makes it the product's first image. */
export const updateProductPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    (input: { productId: number; src?: string; attachment?: string; filename?: string }) => {
      if (!input.src && !input.attachment) throw new Error("Choose a photo first.");
      return input;
    },
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const image: Record<string, unknown> = { position: 1 };
    if (data.attachment) {
      image["attachment"] = data.attachment;
      image["filename"] = data.filename ?? "photo.jpg";
    } else {
      image["src"] = data.src;
    }
    const created = await shopifyAdmin<{ image: { src: string } }>(
      `products/${data.productId}/images.json`,
      { method: "POST", body: { image } },
    );
    return { src: created.image.src };
  });

/** Promotes an existing photo to the main (first) image. */
export const setMainProductImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { productId: number; imageId: number }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    await shopifyAdmin(`products/${data.productId}/images/${data.imageId}.json`, {
      method: "PUT",
      body: { image: { id: data.imageId, position: 1 } },
    });
    return { ok: true };
  });

/** Removes a photo from a product. */
export const deleteProductImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: { productId: number; imageId: number }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    await shopifyAdmin(`products/${data.productId}/images/${data.imageId}.json`, {
      method: "DELETE",
    });
    return { ok: true };
  });
