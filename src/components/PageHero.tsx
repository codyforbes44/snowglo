import { Container } from "@/components/Container";

/** Full-bleed editorial banner used at the top of the shop and info pages. */
export function PageHero({
  image,
  eyebrow,
  title,
  intro,
  align = "left",
}: {
  image: string;
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "left" | "right";
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-bone/10">
      <img
        src={image}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/35"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/40"
        aria-hidden="true"
      />
      <Container className="relative py-20 sm:py-28 lg:py-32">
        <div className={align === "right" ? "ml-auto max-w-xl text-right" : "max-w-xl"}>
          {eyebrow && (
            <div
              className={`flex items-center gap-3 ${align === "right" ? "justify-end" : ""}`}
            >
              <span className="pride-rule h-px w-8 shrink-0" aria-hidden="true" />
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold">
                {eyebrow}
              </p>
            </div>
          )}
          <h1 className="mt-4 font-display text-[2.5rem] italic leading-[1.05] sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {intro && (
            <p className="mt-5 text-[0.95rem] leading-relaxed text-silver/80">{intro}</p>
          )}
        </div>
      </Container>
    </section>
  );
}
