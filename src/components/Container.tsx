import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Container({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "header" | "footer" | "main";
}) {
  return (
    <Tag className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)}>
      {children}
    </Tag>
  );
}

export function PageHeading({
  eyebrow,
  title,
  intro,
  className,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow && (
        <div className="flex items-center gap-3">
          <span className="pride-rule h-px w-8 shrink-0" aria-hidden="true" />
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-silver/80">
            {eyebrow}
          </p>
        </div>
      )}
      <h1 className="mt-4 font-display text-[2.5rem] italic leading-[1.05] sm:text-5xl lg:text-6xl">
        {title}
      </h1>
      {intro && (
        <p className="mt-5 text-[0.95rem] leading-relaxed text-silver/75">{intro}</p>
      )}
    </div>
  );
}
