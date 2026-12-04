import { useState } from "react";
import { MapPinned } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { titleCase, inr, getFeeLabel, getDestinationCost } from "@/lib/format";

export default function DestinationList({ dests }) {
  const [cats, setCats] = useState([]);
  const categories = [
    ...new Set(dests.map((d) => titleCase(d.category || "Destination"))),
  ].sort();

  const toggle = (c) =>
    setCats((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));

  const chip = (active) =>
    cn(
      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
      active
        ? "border-orange-500 bg-orange-500 text-white"
        : "border-gray-200 bg-white text-gray-600 hover:border-orange-300 hover:text-orange-600"
    );

  return (
    <Card className="rounded-2xl border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
          <MapPinned className="h-4 w-4" />
        </span>
        <div>
          <h3 className="font-serif text-lg font-bold text-gray-900">Selected destinations</h3>
          <p className="text-xs text-gray-500">Entry costs are per person.</p>
        </div>
      </div>

      {dests.length === 0 ? (
        <p className="mt-4 rounded-xl bg-gray-50 p-3 text-sm text-gray-600">
          No destinations fit this budget. Try a higher budget or fewer travellers.
        </p>
      ) : (
        <>
          <div className="my-4 flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setCats([])} className={chip(cats.length === 0)}>
              All
            </button>
            {categories.map((c) => (
              <button key={c} type="button" onClick={() => toggle(c)} className={chip(cats.includes(c))}>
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
                <div
                  key={d.osm_id || i}
                  className="flex gap-3 rounded-xl border border-gray-200 bg-white p-3 transition-colors hover:border-orange-300"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-50 text-xs font-bold text-orange-600">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900" title={d.name}>
                      {d.name}
                    </p>
                    <p className="text-[11px] text-gray-500">{category}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-orange-600">
                        {fee === null ? "Fee unavailable" : inr(fee)}
                      </span>
                      <span className="truncate text-[11px] text-gray-500" title={getFeeLabel(d.fee_status)}>
                        {getFeeLabel(d.fee_status)}
                      </span>
                    </div>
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