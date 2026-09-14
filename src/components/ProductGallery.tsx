import { useRef, useState } from "react";

import { imageSrcSet, imageUrl } from "@/lib/shopify";

export function ProductGallery({
  images,
  title,
}: {
  images: Array<{ url: string; altText: string | null }>;
  title: string;
}) {
  const [active, setActive] = useState(0);
  const [slide, setSlide] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);

  const onStripScroll = () => {
    const el = stripRef.current;
    if (!el) return;
    const width = el.scrollWidth / Math.max(images.length, 1);
    setSlide(Math.round(el.scrollLeft / width));
  };

  if (images.length === 0) {
    return (
      <div className="grid aspect-[3/4] w-full place-items-center bg-bone/5 font-mono text-[11px] uppercase tracking-widest text-silver/40">
        No image
      </div>
    );
  }

  const current = images[Math.min(active, images.length - 1)]!;

  return (
    <div>
      {/* Mobile: swipeable strip */}
      <div
        ref={stripRef}
        onScroll={onStripScroll}
        className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 md:hidden"
      >
        {images.map((img, i) => (
          <img
            key={img.url}
            src={imageUrl(img.url, 800)}
            srcSet={imageSrcSet(img.url)}
            sizes="88vw"
            alt={img.altText ?? `${title} — view ${i + 1}`}
            loading={i === 0 ? "eager" : "lazy"}
            className="aspect-[3/4] w-[88%] shrink-0 snap-center bg-bone/5 object-cover"
          />
        ))}
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex justify-center gap-2 md:hidden" aria-hidden="true">
          {images.map((img, i) => (
            <span
              key={img.url}
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                i === slide ? "bg-accent-gold" : "bg-bone/25"
              }`}
            />
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {`Image ${slide + 1} of ${images.length}`}
      </p>

      {/* Desktop: thumbnails + large image */}
      <div className="hidden gap-4 md:flex">
        {images.length > 1 && (
          <div className="flex w-20 shrink-0 flex-col gap-3">
            {images.map((img, i) => (
              <button
                key={img.url}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1} of ${images.length}`}
                aria-current={i === active}
                className={`aspect-[3/4] overflow-hidden border transition-colors ${
                  i === active ? "border-accent-gold" : "border-transparent hover:border-bone/30"
                }`}
              >
                <img
                  src={imageUrl(img.url, 200)}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <img
            src={imageUrl(current.url, 1200)}
            srcSet={imageSrcSet(current.url, [640, 960, 1280])}
            sizes="(min-width: 1024px) 45vw, 60vw"
            alt={current.altText ?? title}
            className="aspect-[3/4] w-full bg-bone/5 object-cover"
          />
        </div>
      </div>
    </div>
  );
}
