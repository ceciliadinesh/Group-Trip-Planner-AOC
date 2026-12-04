
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Label } from "@/components/ui/input";
import {
  TRANSPORT,
  TRANSPORT_STRATEGIES,
} from "@/lib/constants";

export default function PlanSection({
  form,
  set,
  onSubmit,
  loading,
  error,
}) {
  const selectedStrategy =
    TRANSPORT_STRATEGIES[form.transport_strategy];

  return (
    <section
      id="plan"
      className="bg-gradient-to-b from-orange-50/60 to-background"
    >
      <div className="mx-auto grid max-w-[1300px] items-center gap-10 px-4 py-14 lg:grid-cols-2 lg:py-20">
        <div>
          <Badge className="bg-orange-100 text-orange-600">
            Mumbai group trip planner
          </Badge>

          <h1 className="mt-5 font-serif text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Plan your Mumbai trip around your{" "}
            <span className="text-brand">budget</span>
          </h1>

          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            Choose your group size and how many places you want to visit.
            We select destinations, estimate transport costs and map your
            road journey.
          </p>
        </div>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="font-serif text-2xl">
              Plan your trip
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form
              onSubmit={onSubmit}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="sm:col-span-2">
                <Label>Starting location</Label>
                <Input
                  value={form.start_location}
                  onChange={set("start_location")}
                  placeholder="Enter your starting location"
                />
              </div>

              <div>
                <Label>Budget type</Label>
                <Select
                  value={form.budget_type}
                  onChange={set("budget_type")}
                >
                  <option value="per_person">Per person (₹)</option>
                  <option value="full_group">Full group (₹)</option>
                </Select>
              </div>

              <div>
                <Label>Budget amount (₹)</Label>
                <Input
                  type="number"
                  min="100"
                  step="100"
                  value={form.budget_amount}
                  onChange={set("budget_amount")}
                />
              </div>

              <div>
                <Label>Travellers</Label>
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={form.group_size}
                  onChange={set("group_size")}
                />
              </div>

              <div>
                <Label>Maximum destinations</Label>
                <Input
                  type="number"
                  min="1"
                  max="20"
                  value={form.max_destinations}
                  onChange={set("max_destinations")}
                />
              </div>

              <div className="sm:col-span-2">
                <Label>Transportation preference</Label>

                <Select
                  value={form.transport_mode}
                  onChange={set("transport_mode")}
                >
                  {Object.entries(TRANSPORT).map(([key, option]) => (
                    <option key={key} value={key}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>

              {form.transport_mode === "train_auto" && (
                <div className="sm:col-span-2">
                  <Label>Train and auto strategy</Label>

                  <Select
                    value={form.transport_strategy}
                    onChange={set("transport_strategy")}
                  >
                    {Object.entries(TRANSPORT_STRATEGIES).map(
                      ([key, option]) => (
                        <option key={key} value={key}>
                          {option.label}
                        </option>
                      )
                    )}
                  </Select>

                  <div className="mt-2 rounded-lg border bg-orange-50/50 p-3">
                    <p className="text-sm font-medium text-foreground">
                      {selectedStrategy?.label}
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {selectedStrategy?.description}
                    </p>
                  </div>
                </div>
              )}

              {form.transport_mode === "direct_auto" && (
                <div className="sm:col-span-2 rounded-lg border bg-muted/40 p-3">
                  <p className="text-sm font-medium">
                    Direct auto-rickshaw
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Auto-rickshaw transport will be used for every itinerary leg.
                  </p>
                </div>
              )}

              {form.transport_mode === "private_vehicle" && (
                <div className="sm:col-span-2 rounded-lg border bg-muted/40 p-3">
                  <p className="text-sm font-medium">
                    Own car
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Transport costs are estimated using fuel consumption and
                    toll allowances.
                  </p>
                </div>
              )}

              <Button
                type="submit"
                className="sm:col-span-2"
                disabled={loading}
              >
                {loading
                  ? "Planning your journey…"
                  : "Generate journey"}
              </Button>

              {error && (
                <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600 sm:col-span-2">
                  {error}
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
