import { useState } from "react";
import {
  MapPin,
  Network,
  GitBranch,
  TrainFront,
  Flag,
  Map as MapIcon,
  Settings2,
  Wallet,
  ListFilter,
  Info,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const CARD = "rounded-2xl border-gray-200 bg-white shadow-sm";

/* Soft tinted pills. Full class names so Tailwind can see them. */
const pill = {
  sky: "bg-sky-50 text-sky-700",
  violet: "bg-violet-50 text-violet-700",
  emerald: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  orange: "bg-orange-50 text-orange-700",
};

const stages = [
  { title: "User inputs", description: "Location, budget, travellers and transport preference.", Icon: MapPin },
  { title: "Destination selection", description: "Fee validation, scoring and greedy Knapsack selection.", Icon: Network },
  { title: "Route optimisation", description: "Road distance matrix, Kruskal MST and DFS preorder.", Icon: GitBranch },
  { title: "Transport planning", description: "Compare road and railway options with fare estimates.", Icon: TrainFront },
  { title: "Final journey", description: "Route geometry, map markers and budget summary.", Icon: Flag },
];

const algorithms = [
  {
    Icon: Network,
    title: "Destination selection",
    subtitle: "Greedy Knapsack heuristic",
    complexity: "O(n × s²)",
    space: "O(n + k)",
    description:
      "Scores destinations and repeatedly selects candidates using budget, proximity and category-diversity considerations.",
    tone: "violet",
    label: "Selection",
  },
  {
    Icon: GitBranch,
    title: "Route optimisation",
    subtitle: "Kruskal Minimum Spanning Tree",
    complexity: "O(V² log V)",
    space: "O(V²)",
    description:
      "Builds a complete weighted graph from road distances and calculates a minimum spanning tree.",
    tone: "emerald",
    label: "Graph",
  },
  {
    Icon: TrainFront,
    title: "Railway planning",
    subtitle: "Dijkstra shortest-time path",
    complexity: "O(AB(S + E) log E)",
    space: "O(S + E)",
    description:
      "Finds nearby stations and evaluates candidate station pairs to identify railway connections.",
    tone: "amber",
    label: "Shortest path",
  },
  {
    Icon: MapIcon,
    title: "Map rendering",
    subtitle: "Coordinate processing",
    complexity: "O(R + k)",
    space: "O(R + k)",
    description:
      "Converts route coordinates, displays destination markers and fits the map to the complete journey.",
    tone: "sky",
    label: "Frontend",
  },
];

const supporting = [
  { Icon: Wallet, title: "Budget validation", complexity: "O(1)", description: "Fixed arithmetic and cost comparisons per check.", tone: "emerald" },
  { Icon: TrainFront, title: "Station discovery", complexity: "O(S log S)", description: "Calculate proximity and sort nearby railway stations.", tone: "amber" },
  { Icon: ListFilter, title: "Category filtering", complexity: "O(kc)", description: "Check each destination against selected categories.", tone: "sky" },
];

/* Illustrative work counts for the growth chart.
   n is fixed at 30 available destinations; k is the number of selected destinations.
   Route optimisation works on V = k + 1 nodes (selected stops plus the start). */
const N_AVAILABLE = 30;
const ks = Array.from({ length: 12 }, (_, i) => i + 1);
const series = {
  selection: {
    label: "Destination selection",
    formula: "O(n × s²)",
    work: (k) => N_AVAILABLE * k * k,
  },
  route: {
    label: "Route optimisation",
    formula: "O(V² log V)",
    work: (k) => Math.round((k + 1) ** 2 * Math.log2(k + 1)),
  },
};

function IconTile({ Icon, size = "md" }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center bg-orange-50 text-orange-600",
        size === "md" ? "h-10 w-10 rounded-xl" : "h-8 w-8 rounded-lg"
      )}
    >
      <Icon className={size === "md" ? "h-5 w-5" : "h-4 w-4"} strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}

function Pill({ tone, mono, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium",
        mono && "font-mono",
        pill[tone]
      )}
    >
      {children}
    </span>
  );
}

function SectionHead({ title, text }) {
  return (
    <div className="mb-3">
      <h4 className="font-serif text-lg font-bold text-gray-900">{title}</h4>
      <p className="text-sm text-gray-500">{text}</p>
    </div>
  );
}

function AlgorithmCard({ item }) {
  return (
    <Card className={CARD}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <IconTile Icon={item.Icon} />
          <Pill tone={item.tone}>{item.label}</Pill>
        </div>

        <p className="mt-4 text-sm text-gray-500">{item.title}</p>
        <p className="mt-1 break-words font-mono text-xl font-bold tracking-tight text-gray-900">
          {item.complexity}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
          <span className="text-xs text-gray-500">Space</span>
          <span className="font-mono text-sm font-medium text-gray-900">{item.space}</span>
        </div>

        <p className="mt-3 text-sm font-semibold text-gray-900">{item.subtitle}</p>
        <p className="mt-1 text-xs leading-relaxed text-gray-500">{item.description}</p>
      </CardContent>
    </Card>
  );
}

export default function Complexity() {
  const [metric, setMetric] = useState("selection");
  const active = series[metric];
  const values = ks.map((k) => active.work(k));
  const max = Math.max(...values);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-serif text-2xl font-bold tracking-tight text-gray-900">
            How your journey is calculated
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            The algorithms that turn your travel preferences into a budget-aware
            Mumbai group journey.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-2.5">
          <IconTile Icon={Settings2} size="sm" />
          <div>
            <p className="text-sm font-semibold leading-none text-gray-900">Algorithm engine</p>
            <p className="mt-1 text-xs text-gray-500">Backend and frontend</p>
          </div>
        </div>
      </div>

      {/* Workflow */}
      <Card className={CARD}>
        <CardHeader className="pb-3">
          <CardTitle className="font-serif text-lg text-gray-900">
            Journey planning workflow
          </CardTitle>
          <CardDescription>
            Five stages from your inputs to your final mapped itinerary.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {stages.map(({ title, description, Icon }, i) => (
              <li key={title} className="rounded-xl border border-gray-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <IconTile Icon={Icon} size="sm" />
                  <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-600">
                    Step {i + 1}
                  </span>
                </div>
                <h5 className="mt-3 text-sm font-semibold text-gray-900">{title}</h5>
                <p className="mt-1 text-xs leading-relaxed text-gray-500">{description}</p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {/* Core algorithms */}
      <section>
        <SectionHead
          title="Core algorithms"
          text="The main computational techniques powering your trip."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {algorithms.map((item) => (
            <AlgorithmCard key={item.title} item={item} />
          ))}
        </div>
      </section>

      {/* Supporting calculations */}
      <section>
        <SectionHead
          title="Supporting calculations"
          text="Other operations that keep the trip within your requirements."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {supporting.map(({ Icon, title, complexity, description, tone }) => (
            <Card key={title} className={CARD}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <IconTile Icon={Icon} />
                  <Pill tone={tone} mono>{complexity}</Pill>
                </div>
                <p className="mt-4 text-sm font-semibold text-gray-900">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-gray-500">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Growth chart */}
      <Card className={CARD}>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0 pb-3">
          <div>
            <CardTitle className="font-serif text-lg text-gray-900">
              How the work grows
            </CardTitle>
            <CardDescription>
              Illustrative operation count as more destinations are selected.
            </CardDescription>
          </div>

          <div
            role="tablist"
            aria-label="Algorithm"
            className="flex gap-1 rounded-xl border border-gray-200 bg-white p-1"
          >
            {Object.entries(series).map(([key, item]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={metric === key}
                onClick={() => setMetric(key)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400",
                  metric === key
                    ? "bg-orange-500 text-white"
                    : "text-gray-600 hover:bg-orange-50 hover:text-orange-600"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          <div className="mb-4 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tracking-tight text-gray-900">
              {active.formula}
            </span>
            <span className="text-xs text-gray-500">time complexity</span>
          </div>

          <div
            role="img"
            aria-label={`Bar chart of ${active.label} work for 1 to 12 selected destinations`}
            className="flex h-56 items-end gap-2 border-b border-gray-200 sm:gap-3"
          >
            {ks.map((k, i) => (
              <div key={k} className="flex h-full flex-1 flex-col items-center justify-end">
                <span className="mb-1 text-[10px] text-gray-500 sm:text-[11px]">
                  {values[i].toLocaleString()}
                </span>
                <div
                  className="w-full max-w-9 rounded-t-md bg-orange-500"
                  style={{ height: `${Math.max(2, (values[i] / max) * 80)}%` }}
                />
              </div>
            ))}
          </div>

          <div className="mt-2 flex gap-2 sm:gap-3">
            {ks.map((k) => (
              <span key={k} className="flex-1 text-center text-[11px] text-gray-500">
                {k}
              </span>
            ))}
          </div>
          <p className="mt-1 text-center text-[11px] text-gray-500">
            Destinations selected (k)
          </p>

          <p className="mt-4 text-xs leading-relaxed text-gray-500">
            Assumes n = {N_AVAILABLE} available destinations and V = k + 1 route
            nodes. Values are relative operation counts from the formulas, not
            measured running times.
          </p>
        </CardContent>
      </Card>

      {/* Technical notes */}
      <div className="flex gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-5">
        <IconTile Icon={Info} size="sm" />
        <div>
          <h5 className="text-sm font-semibold text-gray-900">Technical notes</h5>
          <p className="mt-1 max-w-4xl text-xs leading-relaxed text-gray-500">
            OSRM and Nominatim execution times depend on external services and
            network conditions. The MST-preorder TSP approximation guarantee
            assumes symmetric metric distances satisfying the triangle
            inequality; the application's road-distance symmetrisation does not
            itself guarantee these assumptions. Greedy Knapsack selection does
            not guarantee a globally optimal destination selection. Railway
            complexity excludes external road-routing calls and network latency.
            Budget corrections can trigger repeated route and transport
            calculations, so total planning work can exceed the cost of a single
            route build.
          </p>
        </div>
      </div>
    </div>
  );
}