import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  { id: "overview", label: "Overview" },
  { id: "map", label: "Route map" },
  { id: "details", label: "More details" },
  { id: "algo", label: "How it's calculated" },
];

export default function Results({ data, fallbackMode, fallbackGroupSize }) {
  const [tab, setTab] = useState("overview");
  const view = getBudgetView(data, fallbackMode);
  const dests = data.selected_destinations || [];
  const warnings = getFeeWarnings(data.fee_warnings);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-serif text-3xl font-bold md:text-4xl">
          Your <span className="text-brand">Mumbai</span> journey
        </h2>
        <Badge className="mt-3">
          {data.group_size ?? fallbackGroupSize} travellers · {dests.length} stops
        </Badge>
      </div>

      {/* SECTION BUTTONS */}
      <div className="flex flex-wrap justify-center gap-3">
        {TABS.map((t) => (
          <Button
            key={t.id}
            variant={tab === t.id ? "default" : "outline"}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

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
          <div className="lg:col-span-2"><TripMap data={data} /></div>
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
          />          <FeeWarnings warnings={warnings} />
        </div>
      )}

      {tab === "algo" && <Complexity />}

      <p className="text-center text-xs text-muted-foreground">
        Food expenses are excluded. Driving distances and times are OSRM estimates and do not
        represent live Mumbai traffic. Auto fares are estimates, not live meter quotes. Own-car
        costs estimate fuel and tolls. Entry-fee amounts and fee-status labels are based on the
        supplied destination dataset. Destinations marked "No ticket expected" are budgeted at ₹0,
        but this does not confirm that admission is free. Verify current fees and access before visiting.
      </p>
    </div>
  );
}
