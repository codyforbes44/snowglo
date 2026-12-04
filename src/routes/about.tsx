import { SITE_URL } from "@/lib/categories";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import heroImage from "@/assets/hero-about.jpg";
import { Bullets, Prose, Section } from "@/components/Prose";
import founderPortrait from "@/assets/jessica-snow.jpg.asset.json";

const DESCRIPTION =
  "The story behind SnowGlo — founder Jessica Snow, our mission, and the values behind every discreetly delivered piece.";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our Story | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Our Story | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/about` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/about` }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <PageHero
        image={heroImage}
      eyebrow="About"
      title="Made for the woman who dresses for herself"
      intro="SnowGlo is a small, independent boutique founded by Jessica Snow. Every piece is chosen by hand, photographed honestly, and sent out in plain packaging."
      />
      <Container className="py-12 sm:py-16">

      <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
        <figure className="lg:sticky lg:top-28">
          <img
            src={founderPortrait.url}
            alt="Jessica Snow, founder of SnowGlo"
            loading="lazy"
            className="w-full object-cover"
          />
          <figcaption className="mt-4 font-mono text-[11px] uppercase tracking-[0.25em] text-silver/50">
            Jessica Snow — Founder
          </figcaption>
        </figure>

        <Prose>
          <Section title="Our story">
            <p>
              SnowGlo started in Dallas, Texas, the way most good things do — out
              of frustration. Jessica spent years shopping for lingerie that
              either treated her like a costume or like an afterthought: harsh
              lighting, unrealistic photography, sizing that meant nothing, and
              packaging that told the whole street what was inside.
            </p>
            <p>
              So she built the shop she wanted to buy from. Honest notes on how
              a piece actually fits. Plain, unmarked delivery as standard, never
              an upsell. And a real person on the other end of the contact form.
            </p>
            <p>
              Then something we didn't plan for happened: people started talking
              to each other. What began as a small boutique now has a community
              wall where anyone can post a photo, a video or a few words, and
              others can reply. That conversation is as much a part of SnowGlo
              as anything on the rails.
            </p>
            <p>
              Today the shop carries a curated edit of lingerie, bras, panties,
              swimwear and costumes. Jessica doesn't stock everything — she
              chooses the pieces she'd wear herself and leaves the rest.
            </p>
          </Section>

          <Section title="How Jessica chooses each piece">
            <p>
              Every piece starts with a question: would she wear it? Jessica
              looks at how a style is cut, what it's made from and who it's
              actually for — not just how it photographs.
            </p>
            <p>
              Pieces that make the edit get honest descriptions, clear sizing and
              fit notes by category, so you can order with confidence. Anything
              that feels scratchy, cheap or impossible to size doesn't go live.
            </p>
            <Bullets
              items={[
                "Chosen, not stocked — every piece is picked by Jessica.",
                "Five focused categories: lingerie, bras, panties, swimwear and costumes.",
                "Honest photography and plain-English fit guidance.",
                "Plain, unmarked packaging on every order.",
                "A real person answers every message within one business day.",
              ]}
            />
          </Section>

          <Section title="Our mission">
            <p>
              To make buying lingerie feel confident, private and unhurried —
              with clear information, discreet delivery and pieces worth keeping
              well past the first wear — and to give the people who wear it a
              place to be seen on their own terms.
            </p>
          </Section>


          <Section title="The community wall">
            <p>
              The wall is open to everyone, no account needed. Post a look, a
              question or a moment; reply to someone else's. First-time posts
              get a quick human review before they appear, so the space stays
              warm and free of spam. Jessica reads all of it.
            </p>
          </Section>

          <Section title="What we stand for">
            <Bullets
              items={[
                "Privacy first. Plain packaging, a neutral name on your statement, and nothing shared with anyone.",
                "Honest fit. Real measurements and plain notes on cut, stretch and coverage — no guessing.",
                "Edited, not endless. A small collection chosen by hand, so nothing on the site is filler.",
                "Quality over volume. Fabrics and finishing that survive more than one night out.",
                "Zero judgement. Whatever you're buying it for, it's yours. We just pack it and send it.",
                "A real reply. Questions go to a person, usually answered within one business day.",
                "Community over broadcast. The wall belongs to the people posting on it, not to marketing.",
              ]}
            />
          </Section>

          <Section title="Everyone is welcome">
            <p>
              SnowGlo is a proudly LGBTQ+-friendly shop. Jessica built it as a
              place where anyone — whatever their gender, body or who they love
              — can shop without side-eye, without explaining themselves, and
              without being told what they should want. If you're here, you
              belong here.
            </p>
          </Section>

          <Section title="Where to next">
            <p className="flex flex-wrap gap-4">
              <Link
                to="/signature"
                className="inline-flex min-h-12 items-center bg-bone px-6 font-mono pride-glow text-[12px] uppercase tracking-[0.2em] text-ink"
              >
                See the collection
              </Link>

              <Link
                to="/community"
                className="inline-flex min-h-12 items-center border border-bone/25 px-6 font-mono text-[12px] uppercase tracking-[0.2em] text-bone hover:border-accent-gold hover:text-accent-gold"
              >
                Visit the wall
              </Link>
              <Link
                to="/contact"
                className="inline-flex min-h-12 items-center border border-bone/25 px-6 font-mono text-[12px] uppercase tracking-[0.2em] text-bone hover:border-accent-gold hover:text-accent-gold"
              >
                Ask us anything
              </Link>
            </p>
          </Section>
        </Prose>
      </div>
      </Container>
    </>
  );
}
