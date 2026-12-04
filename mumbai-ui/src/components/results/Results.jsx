
import { useState } from "react";
import {
  LayoutDashboard,
  Map,
  ListChecks,
  Calculator,
  Compass,
} from "lucide-react";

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
import SpotlightCard from "./SpotlightCard";
import { spotlightProps } from "./spotlightProps";

import "./results.css";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "map", label: "Route map", icon: Map },
  { id: "details", label: "Details", icon: ListChecks },
  { id: "algo", label: "How it works", icon: Calculator },
];

export default function Results({
  data,
  fallbackMode,
  fallbackGroupSize,
}) {
  const [tab, setTab] = useState("overview");

  const view = getBudgetView(data, fallbackMode);
  const dests = data.selected_destinations || [];
  const warnings = getFeeWarnings(data.fee_warnings);

  const current = TABS.find((t) => t.id === tab);

  return (
    <div className="rs rs-bg rounded-3xl p-3 sm:p-4">

      <div className="flex flex-col gap-4 lg:flex-row">

        {/* Sidebar */}
        <aside className="glass flex shrink-0 gap-2 overflow-x-auto rounded-2xl p-2 lg:w-56 lg:flex-col lg:overflow-visible lg:p-3">

          {/* Sidebar Branding */}
          <div className="hidden items-center gap-2.5 px-2 pb-4 pt-2 lg:flex">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0097b2] text-white">
              <Compass className="h-5 w-5" />
            </span>

            <div className="leading-tight">
              <p className="font-serif text-sm font-bold text-gray-900">
                Mumbai
              </p>
              <p className="text-xs text-gray-500">
                Journey planner
              </p>
            </div>
          </div>

          {/* Navigation */}
          <nav
            role="tablist"
            className="flex gap-1 lg:flex-col"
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
                    "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]",
                    active
                      ? "bg-[#f97316] text-white shadow-sm"
                      : "text-gray-600 hover:bg-[#0097b2]/10 hover:text-[#0097b2]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Sidebar Trip Summary */}
          <div className="mt-auto hidden rounded-xl bg-[#0097b2]/10 p-3 text-xs text-gray-600 lg:block">
            <p className="font-semibold text-[#0097b2]">
              {data.group_size ?? fallbackGroupSize} travellers
            </p>

            <p>{dests.length} stops planned</p>
          </div>

        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 space-y-4">

          {/* Page Header */}
          <SpotlightCard {...spotlightProps}>
            <header className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-3 text-left">

              <div>
                <h2 className="font-serif text-xl font-bold text-gray-900 sm:text-2xl">
                  Your Mumbai journey
                </h2>

                <p className="text-xs text-gray-500">
                  {current.label}
                </p>
              </div>

              <span className="rounded-full bg-[#f97316]/10 px-3 py-1 text-xs font-semibold text-[#f97316]">
                {data.group_size ?? fallbackGroupSize} travellers · {dests.length} stops
              </span>

            </header>
          </SpotlightCard>

          {/* Overview Tab */}
          {tab === "overview" && (
            <div className="space-y-4">

              <SummaryStrip data={data} view={view} />

              <div className="grid items-start gap-4 lg:grid-cols-5">

                <div className="lg:col-span-3">
                  <Itinerary items={data.itinerary} />
                </div>

                <div className="lg:col-span-2">
                  <BudgetBreakdown
                    data={data}
                    view={view}
                  />
                </div>

              </div>
            </div>
          )}

          {/* Route Map Tab */}
          {tab === "map" && (
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-5">

              {/* Route Map - 60% width */}
              <div className="min-w-0 lg:col-span-3">
                <TripMap data={data} />
              </div>

              {/* Journey Breakdown - 40% width */}
              <div className="min-w-0 lg:col-span-2">
                <JourneyBreakdown legs={data.route_legs} />
              </div>

            </div>
          )}

          {/* Details Tab */}
          {tab === "details" && (
            <div className="space-y-4">

              <DestinationList dests={dests} />

              <TransportCompare
                costs={data.transport_costs}
                selectedMode={view.selected}
                hybridTransport={data.hybrid_transport}
              />

              <FeeWarnings warnings={warnings} />

            </div>
          )}

          {/* How It Works Tab */}
          {tab === "algo" && (
            <Complexity />
          )}

          {/* Disclaimer */}
          <p className="glass rounded-xl px-4 py-3 text-xs leading-relaxed text-gray-500">
            Food expenses are excluded. Driving distances and times are OSRM
            estimates and do not reflect live Mumbai traffic. Auto fares are
            estimates, not meter quotes. Own-car costs estimate fuel and tolls.
            Entry fees and labels come from the supplied destination dataset;
            "No ticket expected" is budgeted at ₹0 but does not confirm free
            admission. Verify current fees and access before visiting.
          </p>

        </main>
      </div>
    </div>
  );
}
