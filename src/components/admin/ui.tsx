import type { ReactNode } from "react";

export const btnPrimary =
  "min-h-11 shrink-0 bg-bone px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink disabled:opacity-60";
export const btnGhost =
  "min-h-11 shrink-0 border border-bone/25 px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-silver hover:border-accent-gold hover:text-accent-gold disabled:opacity-60";
export const btnDanger =
  "min-h-11 shrink-0 border border-red-500/40 px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-red-300 hover:border-red-400 disabled:opacity-60";
export const inputBase =
  "min-h-11 w-full border border-bone/20 bg-transparent px-3 text-sm text-bone outline-none placeholder:text-silver/40 focus:border-accent-gold";
export const label =
  "font-mono text-[10px] uppercase tracking-[0.2em] text-silver/60";

export function PanelHeader({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-bone/10 pb-5">
      <div>
        <h2 className="font-display text-2xl italic">{title}</h2>
        {hint && (
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-silver/60">{hint}</p>
        )}
      </div>
      {children}
    </div>
  );
}

export function StateNote({
  loading,
  error,
  empty,
  emptyText,
}: {
  loading?: boolean;
  error?: unknown;
  empty?: boolean;
  emptyText?: string;
}) {
  if (loading)
    return (
      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60">
        Loading…
      </p>
    );
  if (error)
    return (
      <p className="mt-6 text-sm text-red-400">
        {(error as Error)?.message ?? "Something went wrong."}
      </p>
    );
  if (empty)
    return <p className="mt-6 text-sm text-silver/70">{emptyText ?? "Nothing here yet."}</p>;
  return null;
}
