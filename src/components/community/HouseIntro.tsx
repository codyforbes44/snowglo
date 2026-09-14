import badge from "@/assets/cuddle-house-badge.png.asset.json";

const AMENITIES = [
  "House",
  "Beach",
  "Garden",
  "Patio",
  "Pool",
  "Sauna",
  "Clinic",
  "Cinema",
  "Dance parties",
  "Dating",
  "Dressing room",
  "Pole dance",
  "Free group gifts",
];

export function HouseIntro() {
  return (
    <>
      <div className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start sm:gap-8">
        <img
          src={badge.url}
          alt="Cuddle House emblem: two women embracing"
          width={128}
          height={128}
          className="h-20 w-20 shrink-0 bg-bone p-3 sm:h-32 sm:w-32"
        />
        <div className="min-w-0">
          <p className="text-[0.95rem] leading-relaxed text-silver/80">
            CUDDLE HOUSE is a safe &amp; friendly LADIES ONLY group &amp; hangout you can
            set as 'home' and live rent-free. Make friends. House beach garden patio pool
            sauna clinic cinema dance parties dating dressing room pole dance &amp; FREE
            group gifts. Women only. NO Men &amp; NO Drama.
          </p>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-silver/80">
            If you are a girl, homeless &amp; nice, come and visit us.
          </p>
        </div>
      </div>

      <section aria-labelledby="house-amenities" className="mt-12">
        <h2
          id="house-amenities"
          className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
        >
          What's in the house
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {AMENITIES.map((item) => (
            <li
              key={item}
              className="flex min-w-0 items-center gap-2 border border-bone/10 px-3 py-3 text-sm text-silver/75 sm:px-4"
            >
              <span className="pride-dot h-1.5 w-1.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="house-rules"
        className="pride-edge mt-12 border border-bone/10 p-5 sm:p-7"
      >
        <h2
          id="house-rules"
          className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
        >
          House rules
        </h2>
        <ul className="mt-4 space-y-2 text-sm leading-relaxed text-silver/80">
          <li>Women only.</li>
          <li>NO Men.</li>
          <li>NO Drama.</li>
        </ul>
      </section>

      <section aria-labelledby="house-video" className="mt-12">
        <h2
          id="house-video"
          className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold"
        >
          Welcome to Cuddle House
        </h2>
        <a
          href="https://www.youtube.com/watch?v=eAI7JD4Flmk"
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-5 block aspect-video w-full max-w-3xl overflow-hidden border border-bone/10 bg-bone/5"
        >
          <span className="relative block h-full w-full">
            <img
              src="https://i.ytimg.com/vi/eAI7JD4Flmk/hqdefault.jpg"
              alt="Welcome to Cuddle House video"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-opacity group-hover:opacity-80"
            />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="border border-bone/60 bg-ink/70 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-bone">
                Watch on YouTube
              </span>
            </span>
          </span>
        </a>
        <p className="mt-3 max-w-3xl text-xs leading-relaxed text-silver/50">
          The video opens on YouTube in a new tab.
        </p>
      </section>
    </>
  );
}
