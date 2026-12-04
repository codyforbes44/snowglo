import { createFileRoute } from "@tanstack/react-router";

import { permanentRedirect, requestSearch } from "@/lib/redirects";

export const Route = createFileRoute("/products/$handle")({
  server: {
    handlers: {
      GET: async ({ request, params }) =>
        permanentRedirect(
          `/product/${encodeURIComponent(params.handle)}${requestSearch(request)}`,
        ),
      HEAD: async ({ request, params }) =>
        permanentRedirect(
          `/product/${encodeURIComponent(params.handle)}${requestSearch(request)}`,
        ),
    },
  },
});
