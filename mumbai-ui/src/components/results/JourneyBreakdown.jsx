import { Card } from "@/components/ui/card";

export default function JourneyBreakdown({ legs }) {
  if (!legs?.length) return null;
  return (
    <Card className="p-6">
      <h3 className="font-serif text-xl font-bold">Journey breakdown</h3>
      <p className="mb-4 text-sm text-muted-foreground">Distance and driving time between each stop.</p>
      <div className="space-y-2">
        {legs.map((leg, i) => (
          <div key={i} className="rounded-lg border-l-4 border-l-brand bg-muted/40 px-4 py-3 text-sm">
            <p className="font-medium">{leg.from} → {leg.to}</p>
            <p className="mt-1 text-muted-foreground">{leg.distance_km} km · {leg.duration_minutes} min</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
