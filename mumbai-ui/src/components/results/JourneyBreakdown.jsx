
import { Clock, Route as RouteIcon } from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import { spotlightProps } from "./spotlightProps";

export default function JourneyBreakdown({ legs }) {
  if (!legs?.length) return null;

  return (
    <SpotlightCard {...spotlightProps}>
      <div className="w-full p-4 text-left">

        {/* Header */}
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0097b2]/10 text-[#0097b2]">
            <RouteIcon className="h-4 w-4" />
          </span>

          <div>
            <h3 className="font-serif text-lg font-bold text-gray-900">
              Journey breakdown
            </h3>
            <p className="text-xs text-gray-500">
              Distance and time between stops.
            </p>
          </div>
        </div>

        {/* Journey legs */}
        <ul className="mt-4 max-h-[440px] space-y-2 overflow-y-auto pr-1">

          {legs.map((leg, i) => (
            <li
              key={i}
              className="rounded-xl bg-[#0097b2]/5 px-3 py-3"
            >
              {/* Destination - First line */}
              <div className="flex items-start gap-2.5">

                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0097b2]/10 text-xs font-bold text-[#0097b2]">
                  {i + 1}
                </span>

                <p
                  className="min-w-0 flex-1 whitespace-normal break-words text-sm font-semibold leading-5 text-gray-900"
                  title={`${leg.from} → ${leg.to}`}
                >
                  {leg.from}
                  <span className="mx-1 text-gray-400">→</span>
                  {leg.to}
                </p>

              </div>

              {/* Distance and time - Second line */}
              <div className="ml-[34px] mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">

                <span className="font-semibold text-gray-800">
                  {leg.distance_km} km
                </span>

                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {leg.duration_minutes} min
                </span>

              </div>

            </li>
          ))}

        </ul>
      </div>
    </SpotlightCard>
  );
}
