import { Flag, ListOrdered } from "lucide-react";
import { cn } from "@/lib/utils";
import SpotlightCard from "./SpotlightCard";
import { spotlightProps } from "./spotlightProps";

export default function Itinerary({ items, returnToStart }) {
  if (!items?.length) return null;

  return (
    <SpotlightCard {...spotlightProps}>
      <section className="w-full p-4 text-left">
        <h3 className="mb-3 flex items-center gap-2.5 font-serif text-lg font-bold text-gray-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0097b2]/10 text-[#0097b2]">
            <ListOrdered className="h-4 w-4" />
          </span>
          Your itinerary
        </h3>

        <ol className="max-h-[400px] space-y-1.5 overflow-y-auto pr-1">
          {items.map((place, i) => {
            const edge = i === 0 || (i === items.length - 1 && items.length > 1);
            return (
              <li key={i} className="flex items-center gap-3 rounded-xl bg-[#0097b2]/5 px-3 py-2">
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    edge ? "bg-[#f97316] text-white" : "bg-[#0097b2]/10 text-[#0097b2]"
                  )}
                >
                  {edge ? <Flag className="h-3.5 w-3.5" /> : i}
                </span>
                <p className="min-w-0 flex-1 truncate text-sm font-medium text-gray-900" title={place}>
                  {place}
                </p>
                {edge && (
                  <span className="shrink-0 text-[11px] text-gray-500">
                    {i === 0
                      ? "Start"
                      : returnToStart
                        ? "Return"
                        : "Final destination"}                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </SpotlightCard>
  );
}