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
/* Small local stand-in for the shadcn Badge, so only Card is needed */
const cx = (...c) => c.filter(Boolean).join(" ");

function Badge({ variant, className, children }) {
  return (
    <span
      className={cx(
        "inline-flex items-center whitespace-nowrap",
        variant === "outline" && "border",
        className
      )}
    >
      {children}
    </span>
  );
}

/* Soft tinted pills, same idea as the +11.01% / -9.05% chips in TailAdmin.
   Full class names are written out so Tailwind can see them. */
const pill = {
  sky: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400",
  violet: "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400",
  emerald: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  pink: "bg-pink-50 text-pink-700 dark:bg-pink-500/10 dark:text-pink-400",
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

/* Neutral icon tile, like the grey squares behind Customers / Orders */
function IconTile({ Icon }) {
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground/80">
      <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}

function AlgorithmCard({ item }) {
  return (
    <Card className="rounded-2xl shadow-none">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <IconTile Icon={item.Icon} />
          <Badge
            variant="secondary"
            className={`rounded-full border-0 px-2.5 py-0.5 text-xs font-medium ${pill[item.tone]}`}
          >
            {item.label}
          </Badge>
        </div>

        <p className="mt-5 text-sm text-muted-foreground">{item.title}</p>
        <p className="mt-1 break-words font-mono text-2xl font-semibold tracking-tight">
          {item.complexity}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t pt-4">
          <span className="text-xs text-muted-foreground">Space</span>
          <span className="font-mono text-sm font-medium">{item.space}</span>
        </div>

        <p className="mt-4 text-sm font-medium">{item.subtitle}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {item.description}
        </p>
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight">
            How your journey is calculated
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            The algorithms that turn your travel preferences into a
            budget-aware Mumbai group journey.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border bg-card px-4 py-2.5">
          <Settings2 className="h-4 w-4 text-[#465fff]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium leading-none">Algorithm engine</p>
            <p className="mt-1 text-xs text-muted-foreground">Backend and frontend</p>
          </div>
        </div>
      </div>

      {/* Workflow */}
      <Card className="rounded-2xl shadow-none">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Journey planning workflow
          </CardTitle>
          <CardDescription>
            Five stages from your inputs to your final mapped itinerary.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {stages.map(({ title, description, Icon }, i) => (
              <li key={title} className="rounded-xl border p-4">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#465fff]/10 text-[#465fff]">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    Step {i + 1}
                  </span>
                </div>
                <h5 className="mt-4 text-sm font-semibold">{title}</h5>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {/* Core algorithms */}
      <div>
        <h4 className="text-base font-semibold">Core algorithms</h4>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">
          The main computational techniques powering your trip.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {algorithms.map((item) => (
            <AlgorithmCard key={item.title} item={item} />
          ))}
        </div>
      </div>

      {/* Supporting calculations */}
      <div>
        <h4 className="text-base font-semibold">Supporting calculations</h4>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">
          Other operations that keep the trip within your requirements.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {supporting.map(({ Icon, title, complexity, description, tone }) => (
            <Card key={title} className="rounded-2xl shadow-none">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <IconTile Icon={Icon} />
                  <Badge
                    variant="secondary"
                    className={`rounded-full border-0 px-2.5 py-0.5 font-mono text-xs font-medium ${pill[tone]}`}
                  >
                    {complexity}
                  </Badge>
                </div>
                <p className="mt-5 text-sm font-semibold">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Growth chart */}
      <Card className="rounded-2xl shadow-none">
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="text-base font-semibold">
              How the work grows
            </CardTitle>
            <CardDescription>
              Illustrative operation count as more destinations are selected.
            </CardDescription>
          </div>

          <div
            role="tablist"
            aria-label="Algorithm"
            className="flex gap-1 rounded-xl bg-muted p-1"
          >
            {Object.entries(series).map(([key, item]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={metric === key}
                onClick={() => setMetric(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#465fff] ${
                  metric === key
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          <div className="mb-4 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tracking-tight">
              {active.formula}
            </span>
            <span className="text-xs text-muted-foreground">time complexity</span>
          </div>

          <div
            role="img"
            aria-label={`Bar chart of ${active.label} work for 1 to 12 selected destinations`}
            className="flex h-56 items-end gap-2 border-b sm:gap-3"
          >
            {ks.map((k, i) => (
              <div
                key={k}
                className="flex h-full flex-1 flex-col items-center justify-end"
              >
                <span className="mb-1 text-[10px] text-muted-foreground sm:text-[11px]">
                  {values[i].toLocaleString()}
                </span>
                <div
                  className="w-full max-w-9 rounded-t-md bg-[#465fff]"
                  style={{ height: `${Math.max(2, (values[i] / max) * 80)}%` }}
                />
              </div>
            ))}
          </div>

          <div className="mt-2 flex gap-2 sm:gap-3">
            {ks.map((k) => (
              <span
                key={k}
                className="flex-1 text-center text-[11px] text-muted-foreground"
              >
                {k}
              </span>
            ))}
          </div>
          <p className="mt-1 text-center text-[11px] text-muted-foreground">
            Destinations selected (k)
          </p>

          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Assumes n = {N_AVAILABLE} available destinations and V = k + 1 route
            nodes. Values are relative operation counts from the formulas, not
            measured running times.
          </p>
        </CardContent>
      </Card>

      {/* Technical notes */}
      <Card className="rounded-2xl bg-muted/40 shadow-none">
        <CardContent className="flex gap-3 p-5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#465fff]" aria-hidden="true" />
          <div>
            <h5 className="text-sm font-semibold">Technical notes</h5>
            <p className="mt-1 max-w-4xl text-xs leading-relaxed text-muted-foreground">
              OSRM and Nominatim execution times depend on external services and
              network conditions. The MST-preorder TSP approximation guarantee
              assumes symmetric metric distances satisfying the triangle
              inequality; the application's road-distance symmetrisation does
              not itself guarantee these assumptions. Greedy Knapsack selection
              does not guarantee a globally optimal destination selection.
              Railway complexity excludes external road-routing calls and
              network latency. Budget corrections can trigger repeated route and
              transport calculations, so total planning work can exceed the cost
              of a single route build.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}