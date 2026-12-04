export function permanentRedirect(location: string): Response {
  return new Response(null, {
    status: 301,
    headers: {
      Location: location,
      "Cache-Control": "public, max-age=3600",
    },
  });
}

export function requestSearch(request: Request): string {
  return new URL(request.url).search;
}
