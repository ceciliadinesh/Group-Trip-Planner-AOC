import { Car, Scale, Route as RouteIcon, Check, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TRANSPORT, TRANSPORT_STRATEGIES } from "@/lib/constants";
import { inr, titleCase } from "@/lib/format";

const CARD = "rounded-2xl border-gray-200 bg-white shadow-sm";
const short = (s) => (s ? s.split(",")[0] : "");

function Title({ icon: Icon, children, hint }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <CardTitle className="font-serif text-lg text-gray-900">{children}</CardTitle>
        {hint && <p className="text-xs text-gray-500">{hint}</p>}
      </div>
    </div>
  );
}

function Yes({ value }) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-[11px] font-semibold",
        value ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
      )}
    >
      {value ? "Yes" : "No"}
    </span>
  );
}

export default function TransportCompare({ costs, selectedMode, hybridTransport }) {
  const strategy = hybridTransport?.transport_strategy;
  const strategyInfo = TRANSPORT_STRATEGIES[strategy];
  const legs = hybridTransport?.legs || [];

  // Same note repeats on many legs, so show each unique note once.
  const notes = [
    ...new Set([
      ...legs.flatMap((l) => l.warnings || []),
      ...(hybridTransport?.warning ? [hybridTransport.warning] : []),
    ]),
  ];

  return (
    <div className="space-y-4">
      {/* 1. Compare options */}
      <Card className={CARD}>
        <CardHeader className="pb-3">
          <Title icon={Scale} hint="Total cost for your whole group. The highlighted one is used in your plan.">
            Compare transport costs
          </Title>
        </CardHeader>

        <CardContent className="grid gap-3 sm:grid-cols-3">
          {Object.entries(costs || {}).map(([mode, data]) => {
            const available = data?.available !== false && data?.group_cost != null;
            const Icon = TRANSPORT[mode]?.icon || Car;
            const label = TRANSPORT[mode]?.label || titleCase(mode);
            const selected = mode === selectedMode;
            const note = data?.description || data?.warning || data?.fare_basis;

            return (
              <div
                key={mode}
                className={cn(
                  "rounded-xl border p-3",
                  selected
                    ? "border-orange-300 bg-orange-50/50 ring-1 ring-orange-200"
                    : "border-gray-200 bg-white",
                  !available && "bg-gray-50"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-gray-900">
                    <Icon className="h-4 w-4 shrink-0 text-orange-600" />
                    <span className="truncate">{label}</span>
                  </span>
                  {selected && (
                    <Badge className="shrink-0 bg-orange-500 px-2 py-0 text-[10px] text-white">
                      Selected
                    </Badge>
                  )}
                </div>

                {available ? (
                  <p className="mt-2 flex items-baseline gap-2">
                    <span className="text-xl font-bold text-gray-900">
                      {inr(data.group_cost)}
                    </span>
                    {data.per_person_cost != null && (
                      <span className="text-xs text-gray-500">
                        {inr(data.per_person_cost)} / person
                      </span>
                    )}
                  </p>
                ) : (
                  <Badge variant="outline" className="mt-2">Not available</Badge>
                )}

                {note && (
                  <p title={note} className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-gray-500">
                    {note}
                  </p>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* 2. Strategy + legs */}
      {hybridTransport && (
        <Card className={CARD}>
          <CardHeader className="pb-3">
            <Title icon={RouteIcon} hint="For each leg we compare the options and pick the cheaper one.">
              Journey legs
            </Title>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* summary strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-orange-100 bg-orange-50/50 px-4 py-3 text-xs text-gray-600">
              {strategyInfo && (
                <span className="flex items-center gap-2">
                  <Badge className="bg-orange-500 text-white">{strategyInfo.label}</Badge>
                  <span className="hidden md:inline">{strategyInfo.description}</span>
                </span>
              )}
              <span className="flex items-center gap-1.5">
                Rail available <Yes value={hybridTransport.rail_connection_available} />
              </span>
              <span className="flex items-center gap-1.5">
                Rail used <Yes value={hybridTransport.rail_journey_used} />
              </span>
            </div>

            {/* legs table */}
            {legs.length > 0 && (
              <div className="overflow-hidden rounded-xl border border-gray-200">
                <div className="hidden grid-cols-[2rem_1fr_5.5rem_5.5rem_6rem] gap-3 border-b border-gray-200 bg-gray-50 px-4 py-2 text-[11px] font-medium text-gray-500 sm:grid">
                  <span>#</span>
                  <span>Route</span>
                  <span className="text-right">Direct auto</span>
                  <span className="text-right">Train + auto</span>
                  <span className="text-right">You pay</span>
                </div>

                <ul className="divide-y divide-gray-100">
                  {legs.map((leg) => {
                    const usedTrain = leg.selected_mode === "train_auto";
                    return (
                      <li
                        key={leg.leg_number}
                        className="grid grid-cols-[2rem_1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-2.5 text-sm sm:grid-cols-[2rem_1fr_5.5rem_5.5rem_6rem]"
                      >
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-50 text-xs font-bold text-orange-600">
                          {leg.leg_number}
                        </span>

                        <span
                          className="min-w-0 truncate font-medium text-gray-900"
                          title={`${leg.from} → ${leg.to}`}
                        >
                          {short(leg.from)}
                          <span className="mx-1.5 text-gray-400">→</span>
                          {short(leg.to)}
                        </span>

                        <span className="hidden text-right text-gray-600 sm:block">
                          {inr(leg.direct_auto?.group_cost)}
                        </span>
                        <span className="hidden text-right text-gray-600 sm:block">
                          {leg.train_auto ? inr(leg.train_auto.total_group_cost) : "—"}
                        </span>

                        <span className="text-right">
                          <span className="font-bold text-gray-900">
                            {inr(leg.selected_group_cost)}
                          </span>
                          <span className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-gray-500">
                            <Check className="h-3 w-3 text-green-600" />
                            {usedTrain ? "Train + auto" : "Direct auto"}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* notes, collapsed */}
            {notes.length > 0 && (
              <details className="group rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs text-gray-600">
                <summary className="flex cursor-pointer list-none items-center gap-2 font-medium text-gray-700">
                  <Info className="h-4 w-4 text-orange-500" />
                  Notes ({notes.length})
                  <span className="ml-auto text-[11px] text-gray-400 group-open:hidden">Show</span>
                </summary>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {notes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </details>
            )}

            {hybridTransport.railway_fare_available &&
              !hybridTransport.railway_fare_verified && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                  Railway fares are estimates and have not been independently verified.
                </p>
              )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}