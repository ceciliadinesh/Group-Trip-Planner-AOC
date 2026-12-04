import { Route, Clock, Wallet, PiggyBank, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { inr } from "@/lib/format";

const TONE = {
  teal: "bg-[#0097b2]/10 text-[#0097b2]",
  orange: "bg-[#f97316]/10 text-[#f97316]",
};

function Stat({ icon: Icon, label, value, sub, tone }) {
  return (
    <div className="glass flex items-center gap-3 rounded-2xl p-3.5">
      <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", TONE[tone])}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs text-gray-500">{label}</p>
        <p className="truncate text-lg font-bold leading-tight text-gray-900">{value}</p>
        {sub && <p className="truncate text-[11px] text-gray-500">{sub}</p>}
      </div>
    </div>
  );
}

export default function SummaryStrip({ data, view }) {
  const over = data.remaining_budget_group < 0;
  const pct = Math.min(view.pct, 100);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-[#0097b2]/10 px-3 py-1.5 text-xs font-semibold text-[#0097b2]">
          {data.return_to_start ? "Round trip" : "One-way journey"}
        </span>
        <span className="text-xs text-gray-500">
          {data.return_to_start
            ? "Returns to your starting location"
            : "Ends at your final destination"}
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat tone="teal" icon={Route} label="Road distance"
          value={`${Number(data.total_route_distance_km || 0).toFixed(1)} km`} />
        <Stat tone="orange" icon={Clock} label="Driving time"
          value={`${Number(data.estimated_duration_minutes || 0).toFixed(0)} min`} />
        <Stat tone="teal" icon={Wallet} label="Group cost"
          value={inr(view.total)} sub={`of ${inr(view.budget)}`} />
        <Stat tone="orange" icon={PiggyBank} label="Left per person"
          value={inr(data.remaining_budget_per_person)} />
      </div>

      <div className="glass rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="flex items-center gap-2 text-gray-600">
            <MapPin className="h-4 w-4 text-[#0097b2]" />
            Starting from <span className="font-medium text-gray-900">{data.starting_location}</span>
          </span>
          <span className={cn("font-semibold", over ? "text-red-600" : "text-[#0097b2]")}>
            {view.pct.toFixed(0)}% of budget used
          </span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/80">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${pct}%`,
              background: over ? "#ef4444" : "linear-gradient(90deg,#0097b2,#f97316)",
            }}
          />
        </div>
      </div>
    </div>
  );
}