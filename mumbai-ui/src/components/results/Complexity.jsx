
import { Card } from "@/components/ui/card";

const stages = [
  {
    number: "01",
    title: "User inputs",
    description: "Location, budget, travellers and transport preference",
    icon: "📍",
    color: "border-sky-500/40 bg-sky-500/5",
  },
  {
    number: "02",
    title: "Destination selection",
    description: "Fee validation, scoring and greedy Knapsack selection",
    icon: "🎯",
    color: "border-violet-500/40 bg-violet-500/5",
  },
  {
    number: "03",
    title: "Route optimisation",
    description: "Road distance matrix, Kruskal MST and DFS preorder",
    icon: "🗺️",
    color: "border-emerald-500/40 bg-emerald-500/5",
  },
  {
    number: "04",
    title: "Transport planning",
    description: "Compare road and railway options with fare estimates",
    icon: "🚆",
    color: "border-amber-500/40 bg-amber-500/5",
  },
  {
    number: "05",
    title: "Final journey",
    description: "Route geometry, map markers and budget summary",
    icon: "✨",
    color: "border-pink-500/40 bg-pink-500/5",
  },
];

const algorithms = [
  {
    icon: "🎯",
    title: "Destination selection",
    subtitle: "Greedy Knapsack heuristic",
    complexity: "O(n × s²)",
    space: "O(n + k)",
    description:
      "Scores destinations and repeatedly selects candidates using budget, proximity and category-diversity considerations.",
    color: "text-violet-600",
    bar: "w-3/4",
    label: "Selection",
  },
  {
    icon: "🌐",
    title: "Route optimisation",
    subtitle: "Kruskal Minimum Spanning Tree",
    complexity: "O(V² log V)",
    space: "O(V²)",
    description:
      "Builds a complete weighted graph from road distances and calculates a minimum spanning tree.",
    color: "text-emerald-600",
    bar: "w-full",
    label: "Graph algorithm",
  },
  {
    icon: "🚆",
    title: "Railway planning",
    subtitle: "Dijkstra shortest-time path",
    complexity: "O(AB(S + E) log E)",
    space: "O(S + E)",
    description:
      "Finds nearby stations and evaluates candidate station pairs to identify railway connections.",
    color: "text-amber-600",
    bar: "w-4/5",
    label: "Shortest path",
  },
  {
    icon: "📍",
    title: "Map rendering",
    subtitle: "Coordinate processing",
    complexity: "O(R + k)",
    space: "O(R + k)",
    description:
      "Converts route coordinates, displays destination markers and fits the map to the complete journey.",
    color: "text-sky-600",
    bar: "w-1/2",
    label: "Frontend",
  },
];

const rows = [
  {
    group: "User inputs",
    input: "Starting location",
    algo: "Query expansion, Nominatim geocoding, candidate word matching and importance scoring.",
    time: "O(Q × l + G × l), excluding API time",
    space: "O(G × l)",
    where: "Backend",
  },
  {
    group: "User inputs",
    input: "Budget type",
    algo: "Convert per-person budget into group budget using multiplication when required.",
    time: "O(1)",
    space: "O(1)",
    where: "Backend",
  },
  {
    group: "User inputs",
    input: "Budget amount",
    algo: "Compare budget against entry fees and estimated transport costs.",
    time: "O(1) per comparison",
    space: "O(1)",
    where: "Backend",
  },
  {
    group: "User inputs",
    input: "Number of travellers",
    algo: "Calculate group fares, per-person costs and required vehicles using ceiling division.",
    time: "O(1)",
    space: "O(1)",
    where: "Backend",
  },
  {
    group: "Destination selection",
    input: "Maximum destinations",
    algo: "Greedy Knapsack heuristic with repeated candidate scans, proximity bonuses and category-diversity bonuses.",
    time: "O(n × s²), s = min(n, k)",
    space: "O(n + k)",
    where: "Backend",
  },
  {
    group: "Destination selection",
    input: "Destination fee status",
    algo: "Classify verified, provisional, no-ticket-expected, closed and unknown fees; exclude unusable entries.",
    time: "O(n)",
    space: "O(n)",
    where: "Backend",
  },
  {
    group: "Destination selection",
    input: "Destination categories",
    algo: "Assign category scores and website bonus; calculate category counts and removal priorities.",
    time: "O(n) scoring; O(k) removal priority",
    space: "O(n + k)",
    where: "Backend",
  },
  {
    group: "Transport planning",
    input: "Transport mode",
    algo: "Direct auto and private vehicle use fixed fare formulas; train + auto invokes railway searches.",
    time: "O(1) direct formulas; graph-dependent for train",
    space: "O(1) direct formulas; O(S + E) railway graph",
    where: "Backend",
  },
  {
    group: "Transport planning",
    input: "Railway connection",
    algo: "Find nearby stations using Haversine distance and evaluate station pairs using Dijkstra shortest-time paths. A and B are each capped at 10.",
    time: "O(S log S + AB(S + E) log E), excluding external road calls",
    space: "O(S + E)",
    where: "Backend",
  },
  {
    group: "Transport planning",
    input: "Train fare",
    algo: "Scan the fixed fare table for the applicable distance slab and calculate passenger and journey costs.",
    time: "O(F)",
    space: "O(1)",
    where: "Backend",
  },
  {
    group: "Route optimisation",
    input: "Road distance matrix",
    algo: "Request pairwise road distances from OSRM and process the returned V × V matrix.",
    time: "O(V²) local processing, excluding API time",
    space: "O(V²)",
    where: "Backend",
  },
  {
    group: "Route optimisation",
    input: "Route connections",
    algo: "Construct a complete weighted graph and calculate its Minimum Spanning Tree using Kruskal's algorithm.",
    time: "O(V² log V)",
    space: "O(V²)",
    where: "Backend",
  },
  {
    group: "Route optimisation",
    input: "Stop order",
    algo: "DFS preorder traversal of the MST produces the MST-preorder TSP approximation visit order.",
    time: "O(V)",
    space: "O(V)",
    where: "Backend",
  },
  {
    group: "Route optimisation",
    input: "Round trip",
    algo: "Append the starting location to the visit order and sum consecutive distances.",
    time: "O(V)",
    space: "O(V) construction; O(1) extra for summation",
    where: "Backend",
  },
  {
    group: "Route optimisation",
    input: "Final road route",
    algo: "Send ordered stops to OSRM Route API to obtain road geometry, legs, distance and duration.",
    time: "O(V + R) local processing, excluding API time",
    space: "O(V + R)",
    where: "Backend",
  },
  {
    group: "Destination selection",
    input: "Budget exceeded",
    algo: "Calculate retention priorities, remove the lowest-priority destination and rebuild the route.",
    time: "O(k) per removal, plus route and transport recalculation",
    space: "O(k), excluding route data",
    where: "Backend",
  },
  {
    group: "Transport planning",
    input: "Hybrid transport",
    algo: "Evaluate road and railway options per route leg, compare costs and reuse cached road-access routes.",
    time: "O(D + L) local work, plus railway searches and external calls",
    space: "O(D + L + Qc + S + E)",
    where: "Backend",
  },
  {
    group: "Frontend",
    input: "Map drawing",
    algo: "Convert route coordinates, render geometry and destination markers, and calculate map bounds.",
    time: "O(R + k)",
    space: "O(R + k)",
    where: "Frontend",
  },
  {
    group: "Frontend",
    input: "Category generation",
    algo: "Collect unique categories using Set and sort them alphabetically.",
    time: "O(k + c log c)",
    space: "O(c)",
    where: "Frontend",
  },
  {
    group: "Frontend",
    input: "Category filtering",
    algo: "Scan destinations and check whether each category is included in the selected category array.",
    time: "O(kc) worst case",
    space: "O(k) rendered output",
    where: "Frontend",
  },
  {
    group: "Frontend",
    input: "Category toggle",
    algo: "Check selection and create an updated category array using includes and filter.",
    time: "O(c)",
    space: "O(c)",
    where: "Frontend",
  },
  {
    group: "Frontend",
    input: "Budget bar",
    algo: "Calculate spending percentage and clamp the displayed value between 0 and 100.",
    time: "O(1)",
    space: "O(1)",
    where: "Frontend",
  },
];

const groups = [
  "User inputs",
  "Destination selection",
  "Route optimisation",
  "Transport planning",
  "Frontend",
];

function MetricCard({ item }) {
  return (
    <div className="rounded-xl border bg-card p-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-2xl">{item.icon}</span>
        <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {item.label}
        </span>
      </div>

      <h4 className="font-semibold">{item.title}</h4>
      <p className="mt-1 text-xs text-muted-foreground">{item.subtitle}</p>

      <div className="mt-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Time complexity
        </p>
        <p className={`mt-1 break-words font-mono text-lg font-bold ${item.color}`}>
          {item.complexity}
        </p>
      </div>

      <div className="mt-3 border-t pt-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Space complexity
        </p>
        <p className="mt-1 font-mono text-sm font-semibold">{item.space}</p>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        {item.description}
      </p>
    </div>
  );
}

export default function Complexity() {
  return (
    <Card className="overflow-hidden">
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary">
                Behind the planner
              </span>
            </div>
            <h3 className="font-serif text-2xl font-bold sm:text-3xl">
              How your journey is calculated
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Explore the algorithms that turn your travel preferences
              into a budget-aware Mumbai group journey.
            </p>
          </div>

          <div className="rounded-xl bg-primary/5 px-4 py-3 text-center">
            <div className="text-2xl">⚙️</div>
            <p className="mt-1 text-xs font-semibold">Algorithm engine</p>
            <p className="text-[10px] text-muted-foreground">Backend + frontend</p>
          </div>
        </div>

        {/* Planning workflow */}
        <section className="mt-8">
          <div className="mb-4">
            <h4 className="font-semibold">The journey planning workflow</h4>
            <p className="mt-1 text-xs text-muted-foreground">
              Five stages from your inputs to your final mapped itinerary.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {stages.map((stage, index) => (
              <div key={stage.number} className="relative">
                <div className={`h-full rounded-xl border p-4 ${stage.color}`}>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-2xl">{stage.icon}</span>
                    <span className="font-mono text-xs font-bold text-muted-foreground">
                      {stage.number}
                    </span>
                  </div>
                  <h5 className="text-sm font-bold">{stage.title}</h5>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {stage.description}
                  </p>
                </div>

                {index !== stages.length - 1 && (
                  <div className="hidden lg:flex absolute -right-3 top-1/2 z-10 -translate-y-1/2 items-center justify-center">
                    <span className="text-lg text-muted-foreground">›</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Main algorithm cards */}
        <section className="mt-9">
          <div className="mb-4">
            <h4 className="font-semibold">Core algorithms</h4>
            <p className="mt-1 text-xs text-muted-foreground">
              The main computational techniques powering your trip.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {algorithms.map((item) => (
              <MetricCard key={item.title} item={item} />
            ))}
          </div>
        </section>

        {/* Supporting calculations */}
        <section className="mt-9">
          <h4 className="font-semibold">Supporting calculations</h4>
          <p className="mt-1 text-xs text-muted-foreground">
            Other operations that help keep the trip within your requirements.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border bg-muted/20 p-4">
              <div className="text-xl">💰</div>
              <h5 className="mt-2 text-sm font-semibold">Budget validation</h5>
              <p className="mt-1 font-mono text-lg font-bold text-emerald-600">
                O(1)
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Fixed arithmetic and cost comparisons per check.
              </p>
            </div>

            <div className="rounded-xl border bg-muted/20 p-4">
              <div className="text-xl">🚉</div>
              <h5 className="mt-2 text-sm font-semibold">Station discovery</h5>
              <p className="mt-1 font-mono text-lg font-bold text-amber-600">
                O(S log S)
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Calculate proximity and sort nearby railway stations.
              </p>
            </div>

            <div className="rounded-xl border bg-muted/20 p-4">
              <div className="text-xl">📊</div>
              <h5 className="mt-2 text-sm font-semibold">Category filtering</h5>
              <p className="mt-1 font-mono text-lg font-bold text-sky-600">
                O(kc)
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Check each destination against selected categories.
              </p>
            </div>
          </div>
        </section>

        {/* Technical reference */}
        <section className="mt-9">
          <details className="group rounded-xl border">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4">
              <div>
                <h4 className="font-semibold">
                  Complete algorithm complexity reference
                </h4>
                <p className="mt-1 text-xs text-muted-foreground">
                  Detailed time and space complexity for every input.
                </p>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-lg transition-transform group-open:rotate-180">
                ⌄
              </span>
            </summary>

            <div className="border-t p-4">
              <div className="mb-4 flex flex-wrap gap-2 text-[11px]">
                {[
                  "n = available destinations",
                  "k = maximum selected destinations",
                  "s = min(n, k)",
                  "V = route nodes",
                  "E = graph edges",
                  "S = railway stations",
                  "R = route points",
                  "c = categories",
                  "F = fare slabs",
                  "L = route legs",
                  "D = coordinate records",
                  "Qc = cached coordinate pairs",
                ].map((item) => (
                  <span key={item} className="rounded-md bg-muted px-2 py-1">
                    {item}
                  </span>
                ))}
              </div>

              <div className="space-y-5">
                {groups.map((group) => {
                  const groupRows = rows.filter((row) => row.group === group);

                  return (
                    <div key={group}>
                      <h5 className="mb-2 text-sm font-bold">{group}</h5>

                      <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full min-w-[760px] text-left text-xs">
                          <thead className="bg-muted/50">
                            <tr>
                              <th className="p-3 font-semibold">Input</th>
                              <th className="p-3 font-semibold">Calculation</th>
                              <th className="p-3 font-semibold">Time</th>
                              <th className="p-3 font-semibold">Space</th>
                              <th className="p-3 font-semibold">Runs in</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            {groupRows.map((row) => (
                              <tr key={row.input} className="align-top">
                                <td className="p-3 font-semibold">{row.input}</td>
                                <td className="max-w-sm p-3 leading-relaxed text-muted-foreground">
                                  {row.algo}
                                </td>
                                <td className="whitespace-nowrap p-3 font-mono">
                                  {row.time}
                                </td>
                                <td className="p-3 font-mono">{row.space}</td>
                                <td className="p-3 text-muted-foreground">
                                  {row.where}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </details>
        </section>

        {/* Technical assumptions */}
        <div className="mt-5 rounded-xl bg-muted/40 p-4">
          <div className="flex items-start gap-3">
            <span className="text-lg">ℹ️</span>
            <div>
              <h5 className="text-sm font-semibold">Technical notes</h5>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                OSRM and Nominatim execution times depend on external services
                and network conditions. The MST-preorder TSP approximation
                guarantee assumes symmetric metric distances satisfying the
                triangle inequality; the application's road-distance
                symmetrisation does not itself guarantee these assumptions.
                Greedy Knapsack selection does not guarantee a globally optimal
                destination selection. Railway complexity excludes external
                road-routing calls and network latency. Budget corrections can
                trigger repeated route and transport calculations, so total
                planning work can exceed the cost of a single route build.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
