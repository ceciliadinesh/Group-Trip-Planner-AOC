import { Route, Clock, Wallet, PiggyBank } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { inr } from "@/lib/format";

function Stat({ icon: Icon, label, value, sub }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl font-semibold leading-tight">{value}</p>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}

// The most important numbers, shown first.
export default function SummaryStrip({ data, view }) {
  const over = data.remaining_budget_group < 0;
  return (
    <Card className="p-6">
      <p className="mb-4 text-sm text-muted-foreground">
        Starting from {data.starting_location}
      </p>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Route} label="Road distance" value={`${Number(data.total_route_distance_km || 0).toFixed(1)} km`} />
        <Stat icon={Clock} label="Driving time" value={`${Number(data.estimated_duration_minutes || 0).toFixed(0)} min`} />
        <Stat icon={Wallet} label="Total group cost" value={inr(view.total)} sub={`of ${inr(view.budget)} budget`} />
        <Stat icon={PiggyBank} label="Remaining per person" value={inr(data.remaining_budget_per_person)} />
      </div>

      <div className="mt-5">
        <div className="h-3 overflow-hidden rounded-full bg-muted">
          <div
            className={cn("h-full", over ? "bg-red-500" : "bg-primary")}
            style={{ width: `${view.pct}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Budget used: {view.pct.toFixed(0)}% of {inr(view.budget)}
        </p>
      </div>
    </Card>
  );
}
