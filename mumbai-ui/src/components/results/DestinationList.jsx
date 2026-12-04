import { useState } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { titleCase, inr, getFeeLabel, getDestinationCost } from "@/lib/format";

export default function DestinationList({ dests }) {
  const [cats, setCats] = useState([]);
  const categories = [...new Set(dests.map((d) => titleCase(d.category || "Destination")))].sort();

  const toggle = (c) =>
    setCats((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));

  return (
    <Card className="p-6">
      <h3 className="font-serif text-xl font-bold">Selected destinations</h3>
      <p className="mb-4 text-sm text-muted-foreground">Entry costs are per person.</p>

      {dests.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No destinations fit this budget. Try a higher budget or fewer travellers.
        </p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => toggle(c)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs transition-colors",
                  cats.includes(c) ? "border-primary bg-primary/10 text-primary" : "bg-muted/50 hover:bg-muted"
                )}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dests.map((d, i) => {
              const category = titleCase(d.category || "Destination");
              if (cats.length && !cats.includes(category)) return null;
              const fee = getDestinationCost(d);
              return (
                <div key={d.osm_id || i} className="flex gap-3 rounded-lg border p-4 transition-shadow hover:shadow-md">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {i + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium leading-snug">{d.name}</div>
                    <div className="text-xs text-muted-foreground">{category}</div>
                    <div className="mt-2 font-semibold text-brand">
                      {fee === null ? "Fee unavailable" : inr(fee)}
                      <span className="text-xs font-normal text-muted-foreground"> per person</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{getFeeLabel(d.fee_status)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </Card>
  );
}
