import { useId } from "react";

import { SORT_OPTIONS, type SortKey } from "@/lib/queries";

/** Shared sort control used by every product listing. */
export function SortSelect({
  value,
  onChange,
}: {
  value: SortKey;
  onChange: (v: SortKey) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-3">
      <label
        htmlFor={id}
        className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/70"
      >
        Sort by
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as SortKey)}
        className="min-h-11 border border-bone/20 bg-ink px-3 font-mono text-[11px] uppercase tracking-[0.15em] text-silver focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-gold"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
