import { Card } from "@/components/ui/card";

// n = destinations in dataset, k = max destinations chosen, r = route points.
// "Frontend" rows are exact for this UI. "Backend" rows describe the usual
// approach — update them to match your FastAPI code.
const ROWS = [
  {
    input: "Starting location",
    algo: "Geocode text to coordinates (one geocoding API call)",
    time: "O(1) calls",
    space: "O(1)",
    where: "Backend",
  },
  {
    input: "Budget type + amount + travellers",
    algo: "Convert per-person to group budget (multiply), then compare against running cost",
    time: "O(1)",
    space: "O(1)",
    where: "Backend",
  },
  {
    input: "Maximum destinations",
    algo: "Filter by fee status and budget, sort by cost/distance, take the first k",
    time: "O(n log n)",
    space: "O(n)",
    where: "Backend",
  },
  {
    input: "Transport mode",
    algo: "Table lookup of fare rule, then fare = f(distance, time)",
    time: "O(1)",
    space: "O(1)",
    where: "Backend",
  },
  {
    input: "Route and stop order",
    algo: "OSRM road routing through the k stops (external call)",
    time: "O(k) legs",
    space: "O(r)",
    where: "Backend",
  },
  {
    input: "Map drawing",
    algo: "Flip [lng, lat] to [lat, lng], then fit bounds to route and markers",
    time: "O(r + k)",
    space: "O(r)",
    where: "Frontend",
  },
  {
    input: "Category filter buttons",
    algo: "Build a Set of categories, sort, and filter destinations on click",
    time: "O(k + c log c)",
    space: "O(c)",
    where: "Frontend",
  },
  {
    input: "Budget bar",
    algo: "pct = total / budget, clamped between 0 and 100",
    time: "O(1)",
    space: "O(1)",
    where: "Frontend",
  },
];

export default function Complexity() {
  return (
    <Card className="p-6">
      <h3 className="font-serif text-xl font-bold">How this was calculated</h3>
      <p className="mb-4 text-sm text-muted-foreground">
        The algorithm and its cost for each input. n = destinations in the dataset,
        k = stops chosen, r = route points, c = categories.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs text-muted-foreground">
              <th className="py-2 pr-4 font-medium">Input</th>
              <th className="py-2 pr-4 font-medium">Algorithm used</th>
              <th className="py-2 pr-4 font-medium">Time</th>
              <th className="py-2 pr-4 font-medium">Space</th>
              <th className="py-2 font-medium">Runs in</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {ROWS.map((r) => (
              <tr key={r.input} className="align-top">
                <td className="py-3 pr-4 font-medium">{r.input}</td>
                <td className="py-3 pr-4 text-muted-foreground">{r.algo}</td>
                <td className="whitespace-nowrap py-3 pr-4 font-mono text-xs">{r.time}</td>
                <td className="whitespace-nowrap py-3 pr-4 font-mono text-xs">{r.space}</td>
                <td className="py-3 text-muted-foreground">{r.where}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
