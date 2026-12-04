import { SITE_URL } from "@/lib/categories";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import heroImage from "@/assets/hero-shop.jpg";
import { Bullets, Prose, Section } from "@/components/Prose";

const DESCRIPTION =
  "SnowGlo size and fit guide: measurements for S to XL, how to measure yourself, and how each style is cut.";

const SIZES = [
  { size: "S", bust: "32–34\"", waist: "24–26\"", hip: "34–36\"", dress: "US 2–4" },
  { size: "M", bust: "34–36\"", waist: "26–28\"", hip: "36–38\"", dress: "US 6–8" },
  { size: "L", bust: "36–38\"", waist: "28–31\"", hip: "38–41\"", dress: "US 10–12" },
  { size: "XL", bust: "38–41\"", waist: "31–34\"", hip: "41–44\"", dress: "US 14–16" },
];

export const Route = createFileRoute("/size-guide")({
  head: () => ({
    meta: [
      { title: "Size & Fit Guide | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Size & Fit Guide | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/size-guide` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/size-guide` }],
  }),
  component: SizeGuidePage,
});

function SizeGuidePage() {
  return (
    <>
      <PageHero
        image={heroImage}
      eyebrow="Size & fit"
      title="Find your size before you order"
      intro="Measure yourself in your usual bra, keep the tape snug but not tight, and go by the measurements rather than the letter."
      />
      <Container className="py-12 sm:py-16">

      <div className="mt-12 overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
          <caption className="sr-only">SnowGlo size chart in inches</caption>
          <thead>
            <tr className="border-b border-bone/20">
              {["Size", "Bust", "Waist", "Hip", "Approx. dress"].map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="py-3 pr-4 font-mono text-[11px] uppercase tracking-[0.2em] text-accent-gold"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-silver/75">
            {SIZES.map((row) => (
              <tr key={row.size} className="border-b border-bone/10">
                <th scope="row" className="py-4 pr-4 font-mono text-bone">
                  {row.size}
                </th>
                <td className="py-4 pr-4">{row.bust}</td>
                <td className="py-4 pr-4">{row.waist}</td>
                <td className="py-4 pr-4">{row.hip}</td>
                <td className="py-4 pr-4">{row.dress}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Prose>
        <Section title="How to measure">
          <Bullets
            items={[
              "Bust — around the fullest part, tape level all the way round.",
              "Waist — the narrowest point, usually just above the navel.",
              "Hip — around the fullest part of your hips and seat.",
              "Torso (for bodysuits) — from the top of your shoulder, down between your legs and back up.",
            ]}
          />
        </Section>

        <Section title="Fit by category">
          <Bullets
            items={[
              "Lingerie & bodysuits — close to the body with stretch lace or mesh. Between sizes, size up if you have a long torso.",
              "Bras — go by underband first, then cup. The band should sit level and snug on the loosest hook.",
              "Panties — match your hip measurement. Between sizes, size up in lace, down in high-stretch fabrics.",
              "Swimwear — cut to stay put in water; if you're between sizes, choose the larger for full coverage.",
              "Costumes — often a closer, one-size-style fit. Check the product's own size chart before ordering.",
              "Sizes vary by maker, so always check the size details on each product page too.",
            ]}
          />
        </Section>


        <Section title="Still unsure?">
          <p>
            Send us your measurements and the piece you're eyeing and we'll tell
            you honestly which size to take — or if the cut won't work for you.
          </p>
          <p>
            <Link
              to="/contact"
              className="inline-flex min-h-12 items-center bg-bone px-6 font-mono pride-glow text-[12px] uppercase tracking-[0.2em] text-ink"
            >
              Ask about fit
            </Link>
          </p>
        </Section>
      </Prose>
      </Container>
    </>
  );
}
