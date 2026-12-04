import { Flag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function Itinerary({ items }) {
  if (!items?.length) return null;
  return (
    <Card>
      <CardHeader><CardTitle>Your itinerary</CardTitle></CardHeader>
      <CardContent>
        <ul className="space-y-3 text-sm">
          {items.map((place, i) => (
            <li key={i} className="flex items-start gap-2">
              <Flag className={cn("mt-0.5 h-4 w-4 shrink-0", i === 0 ? "text-brand" : "text-primary")} />
              {place}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
