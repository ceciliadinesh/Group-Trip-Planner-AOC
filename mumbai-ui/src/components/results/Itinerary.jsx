import { Flag, ListOrdered } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function Itinerary({ items }) {
  if (!items?.length) return null;

  return (
    <Card className="rounded-2xl border-gray-200 bg-white shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2.5 font-serif text-xl text-gray-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            <ListOrdered className="h-5 w-5" />
          </span>
          Your itinerary
        </CardTitle>
      </CardHeader>

      <CardContent>
        <ol className="relative space-y-1">
          {items.map((place, i) => {
            const isStart = i === 0;
            const isEnd = i === items.length - 1 && items.length > 1;
            return (
              <li key={i} className="relative flex gap-4 pb-4 last:pb-0">
                {/* connector line */}
                {i !== items.length - 1 && (
                  <span className="absolute left-[15px] top-8 h-[calc(100%-1.5rem)] w-px bg-orange-200" />
                )}

                <span
                  className={cn(
                    "z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    isStart || isEnd
                      ? "bg-orange-500 text-white"
                      : "border border-orange-200 bg-orange-50 text-orange-600"
                  )}
                >
                  {isStart || isEnd ? <Flag className="h-4 w-4" /> : i}
                </span>

                <div className="pt-1 text-sm">
                  <p className="font-medium leading-snug text-gray-900">{place}</p>
                  {(isStart || isEnd) && (
                    <p className="mt-0.5 text-xs text-gray-500">
                      {isStart ? "Start" : "Return"}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}