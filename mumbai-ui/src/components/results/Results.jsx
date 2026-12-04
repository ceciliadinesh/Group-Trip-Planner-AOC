import { useState } from "react";
import { LayoutDashboard, Map, ListChecks, Calculator } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getBudgetView, getFeeWarnings } from "@/lib/format";
import SummaryStrip from "./SummaryStrip";
import TripMap from "./TripMap";
import Itinerary from "./Itinerary";
import DestinationList from "./DestinationList";
import JourneyBreakdown from "./JourneyBreakdown";
import BudgetBreakdown from "./BudgetBreakdown";
import TransportCompare from "./TransportCompare";
import FeeWarnings from "./FeeWarnings";
import Complexity from "./Complexity";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "map", label: "Route map", icon: Map },
  { id: "details", label: "More details", icon: ListChecks },
  { id: "algo", label: "How it's calculated", icon: Calculator },
];

export default function Results({ data, fallbackMode, fallbackGroupSize }) {
  const [tab, setTab] = useState("overview");
  const view = getBudgetView(data, fallbackMode);
  const dests = data.selected_destinations || [];
  const warnings = getFeeWarnings(data.fee_warnings);

  return (
    <div className="space-y-8 bg-white">
      {/* Heading */}
      <div className="text-center">
        <Badge className="bg-orange-100 text-orange-600">
          {data.group_size ?? fallbackGroupSize} travellers · {dests.length} stops
        </Badge>
        <h2 className="mt-4 font-serif text-3xl font-bold tracking-tight text-gray-900 md:text-5xl">
          Your <span className="text-brand">Mumbai</span> journey
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-gray-500">
          Your itinerary, route and budget in one place.
        </p>
      </div>

      {/* Section tabs */}
      <div className="flex justify-center">
        <div
          role="tablist"
          className="flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-gray-200 bg-white p-1.5 shadow-sm"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-orange-500 text-white shadow-sm"
                    : "text-gray-600 hover:bg-orange-50 hover:text-orange-600"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab content */}
      {tab === "overview" && (
        <div className="space-y-6">
          <SummaryStrip data={data} view={view} />
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <Itinerary items={data.itinerary} />
            <BudgetBreakdown data={data} view={view} />
          </div>
        </div>
      )}

      {tab === "map" && (
        <div className="grid items-start gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <TripMap data={data} />
          </div>
          <JourneyBreakdown legs={data.route_legs} />
        </div>
      )}

      {tab === "details" && (
        <div className="space-y-6">
          <DestinationList dests={dests} />
          <TransportCompare
            costs={data.transport_costs}
            selectedMode={view.selected}
            hybridTransport={data.hybrid_transport}
          />
          <FeeWarnings warnings={warnings} />
        </div>
      )}

      {tab === "algo" && <Complexity />}

      {/* Disclaimer */}
      <p className="mx-auto max-w-4xl rounded-xl border border-gray-100 bg-gray-50 px-5 py-4 text-center text-xs leading-relaxed text-gray-500">
        Food expenses are excluded. Driving distances and times are OSRM
        estimates and do not represent live Mumbai traffic. Auto fares are
        estimates, not live meter quotes. Own-car costs estimate fuel and tolls.
        Entry-fee amounts and fee-status labels are based on the supplied
        destination dataset. Destinations marked "No ticket expected" are
        budgeted at ₹0, but this does not confirm that admission is free. Verify
        current fees and access before visiting.
      </p>
    </div>
  );
}