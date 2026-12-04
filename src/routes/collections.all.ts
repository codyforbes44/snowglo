import { createFileRoute } from "@tanstack/react-router";

import { permanentRedirect } from "@/lib/redirects";

export const Route = createFileRoute("/collections/all")({
  server: {
    handlers: {
      GET: async () => permanentRedirect("/signature"),
      HEAD: async () => permanentRedirect("/signature"),
    },
  },
});
