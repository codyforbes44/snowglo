import { createFileRoute } from "@tanstack/react-router";

import { categorySlugForCollectionHandle } from "@/lib/categories";
import { permanentRedirect } from "@/lib/redirects";

export const Route = createFileRoute("/collections/$handle")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const slug = categorySlugForCollectionHandle(params.handle);
        return permanentRedirect(slug ? `/signature?type=${encodeURIComponent(slug)}` : "/signature");
      },
      HEAD: async ({ params }) => {
        const slug = categorySlugForCollectionHandle(params.handle);
        return permanentRedirect(slug ? `/signature?type=${encodeURIComponent(slug)}` : "/signature");
      },
    },
  },
});
