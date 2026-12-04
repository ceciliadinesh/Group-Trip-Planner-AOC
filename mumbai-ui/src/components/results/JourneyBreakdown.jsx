import { Clock, Route as RouteIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

const short = (s) => (s ? s.split(",")[0] : "");

export default function JourneyBreakdown({ legs }) {
  if (!legs?.length) return null;
  return (
    <Card className="rounded-2xl border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
          <RouteIcon className="h-4 w-4" />
        </span>
        <div>
          <h3 className="font-serif text-lg font-bold text-gray-900">Journey breakdown</h3>
          <p className="text-xs text-gray-500">Distance and time between stops.</p>
        </div>
      </div>

      <ul className="mt-4 max-h-[440px] divide-y divide-gray-100 overflow-y-auto rounded-xl border border-gray-200">
        {legs.map((leg, i) => (
          <li key={i} className="flex items-center gap-3 px-3 py-2.5 text-sm">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-50 text-xs font-bold text-orange-600">
              {i + 1}
            </span>
            <span
              className="min-w-0 flex-1 truncate font-medium text-gray-900"
              title={`${leg.from} → ${leg.to}`}
            >
              {short(leg.from)} <span className="text-gray-400">→</span> {short(leg.to)}
            </span>
            <span className="shrink-0 text-right text-xs text-gray-500">
              <span className="font-semibold text-gray-800">{leg.distance_km} km</span>
              <span className="mx-1">·</span>
              <Clock className="mr-0.5 inline h-3 w-3" />
              {leg.duration_minutes} min
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}