import type { ReactNode } from "react";

/** Editorial body copy block used by the story and policy pages. */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="mt-12 max-w-2xl space-y-10 text-[0.95rem] leading-relaxed text-silver/75">
      {children}
    </div>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span aria-hidden="true" className="text-accent-gold">
            —
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
