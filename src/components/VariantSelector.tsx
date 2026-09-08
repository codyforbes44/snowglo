import type { ShopifyProduct } from "@/lib/shopify";

type Variant = ShopifyProduct["node"]["variants"]["edges"][number]["node"];

export function findVariant(variants: Variant[], selection: Record<string, string>) {
  return variants.find((v) =>
    v.selectedOptions.every((o) => selection[o.name] === o.value),
  );
}

export function defaultSelection(variants: Variant[]): Record<string, string> {
  const base = variants.find((v) => v.availableForSale) ?? variants[0];
  const selection: Record<string, string> = {};
  base?.selectedOptions.forEach((o) => {
    selection[o.name] = o.value;
  });
  return selection;
}

export function VariantSelector({
  options,
  variants,
  selection,
  onChange,
}: {
  options: ShopifyProduct["node"]["options"];
  variants: Variant[];
  selection: Record<string, string>;
  onChange: (name: string, value: string) => void;
}) {
  const real = options.filter(
    (o) => !(o.values.length === 1 && o.values[0] === "Default Title"),
  );
  if (real.length === 0) return null;

  return (
    <div className="mt-8 flex flex-col gap-6">
      {real.map((option) => (
        <fieldset key={option.name}>
          <legend className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-silver">
            {option.name}
          </legend>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const candidate = { ...selection, [option.name]: value };
              const match = findVariant(variants, candidate);
              const soldOut = !match || !match.availableForSale;
              const selected = selection[option.name] === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => onChange(option.name, value)}
                  aria-pressed={selected}
                  className={`min-h-11 border px-4 py-2 font-mono text-[11px] uppercase tracking-widest transition-colors ${
                    selected
                      ? "border-accent-gold text-accent-gold"
                      : "border-bone/20 text-silver/75 hover:border-bone/50"
                  } ${soldOut ? "line-through opacity-40" : ""}`}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
