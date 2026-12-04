import { Route, Clock, Wallet, PiggyBank, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { inr } from "@/lib/format";

function Stat({ icon: Icon, label, value, sub }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-500">{label}</p>
        <p className="mt-0.5 text-2xl font-bold leading-tight text-gray-900">
          {value}
        </p>
        {sub && <p className="mt-0.5 text-xs text-gray-500">{sub}</p>}
      </div>
    </div>
  );
}

// The most important numbers, shown first.
export default function SummaryStrip({ data, view }) {
  const over = data.remaining_budget_group < 0;
  const pct = Math.min(view.pct, 100);

  return (
    <Card className="rounded-2xl border-gray-200 bg-white p-6 shadow-sm">
      <p className="mb-5 flex items-start gap-2 text-sm text-gray-600">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
        <span>
          Starting from{" "}
          <span className="font-medium text-gray-900">
            {data.starting_location}
          </span>
        </span>
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={Route}
          label="Road distance"
          value={`${Number(data.total_route_distance_km || 0).toFixed(1)} km`}
        />
        <Stat
          icon={Clock}
          label="Driving time"
          value={`${Number(data.estimated_duration_minutes || 0).toFixed(0)} min`}
        />
        <Stat
          icon={Wallet}
          label="Total group cost"
          value={inr(view.total)}
          sub={`of ${inr(view.budget)} budget`}
        />
        <Stat
          icon={PiggyBank}
          label="Remaining per person"
          value={inr(data.remaining_budget_per_person)}
        />
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-gray-700">Budget used</span>
          <span className={cn("font-semibold", over ? "text-red-600" : "text-orange-600")}>
            {view.pct.toFixed(0)}% of {inr(view.budget)}
          </span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              over ? "bg-red-500" : "bg-orange-500"
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </Card>
  );
}