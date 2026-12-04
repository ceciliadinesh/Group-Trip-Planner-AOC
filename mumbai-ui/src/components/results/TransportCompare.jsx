
import { Car, Train, AlertCircle, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TRANSPORT, TRANSPORT_STRATEGIES } from "@/lib/constants";
import { inr, titleCase } from "@/lib/format";

export default function TransportCompare({
  costs,
  selectedMode,
  hybridTransport,
}) {
  const strategy = hybridTransport?.transport_strategy;
  const strategyInfo = TRANSPORT_STRATEGIES[strategy];
  const legs = hybridTransport?.legs || [];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Compare transport costs</CardTitle>
        </CardHeader>

        <CardContent className="divide-y">
          {Object.entries(costs || {}).map(([mode, data]) => {
            const available =
              data?.available !== false && data?.group_cost != null;

            const Icon = TRANSPORT[mode]?.icon || Car;
            const label = TRANSPORT[mode]?.label || titleCase(mode);

            return (
              <div key={mode} className="py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <Icon className="h-4 w-4 text-primary" />
                    {label}
                  </span>

                  {mode === selectedMode && (
                    <Badge className="shrink-0">Selected</Badge>
                  )}
                </div>

                {available ? (
                  <>
                    <p className="mt-2 text-lg font-semibold">
                      {inr(data.group_cost)}
                    </p>

                    {data.per_person_cost != null && (
                      <p className="text-xs text-muted-foreground">
                        {inr(data.per_person_cost)} per person
                      </p>
                    )}

                    {data.fare_basis && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {data.fare_basis}
                      </p>
                    )}

                    {data.description && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {data.description}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="mt-2">
                    <Badge variant="outline">Not available</Badge>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {data?.description ||
                        data?.warning ||
                        "Transport option is unavailable."}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {hybridTransport && (
        <Card>
          <CardHeader>
            <CardTitle>Transport strategy and journey legs</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {strategyInfo && (
              <div className="rounded-lg border bg-orange-50/50 p-3">
                <Badge>{strategyInfo.label}</Badge>
                <p className="mt-2 text-sm text-muted-foreground">
                  {strategyInfo.description}
                </p>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">
                  Rail connection available
                </p>
                <p className="mt-1 font-semibold">
                  {hybridTransport.rail_connection_available ? "Yes" : "No"}
                </p>
              </div>

              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">
                  Rail journey used
                </p>
                <p className="mt-1 font-semibold">
                  {hybridTransport.rail_journey_used ? "Yes" : "No"}
                </p>
              </div>
            </div>

            {legs.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">
                  Individual leg decisions
                </h3>

                {legs.map((leg) => {
                  const usedTrain = leg.selected_mode === "train_auto";

                  return (
                    <div
                      key={leg.leg_number}
                      className="rounded-lg border p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Leg {leg.leg_number}
                          </p>

                          <p className="mt-1 text-sm font-medium">
                            {leg.from}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            to {leg.to}
                          </p>
                        </div>

                        <Badge variant="outline">
                          {usedTrain ? "Train + auto" : "Direct auto"}
                        </Badge>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <div className="rounded-md bg-muted/40 p-2">
                          <p className="text-xs text-muted-foreground">
                            Direct auto
                          </p>
                          <p className="text-sm font-semibold">
                            {inr(leg.direct_auto?.group_cost)}
                          </p>
                        </div>

                        <div className="rounded-md bg-muted/40 p-2">
                          <p className="text-xs text-muted-foreground">
                            Train + auto
                          </p>
                          <p className="text-sm font-semibold">
                            {leg.train_auto
                              ? inr(leg.train_auto.total_group_cost)
                              : "Not compared"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                        {usedTrain ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                        ) : (
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                        )}

                        <div>
                          <p className="font-medium text-foreground">
                            Selected cost: {inr(leg.selected_group_cost)}
                          </p>

                          {(leg.warnings || []).map((warning, index) => (
                            <p key={index} className="mt-1">
                              {warning}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {hybridTransport.warning && (
              <p className="text-xs text-muted-foreground">
                {hybridTransport.warning}
              </p>
            )}

            {hybridTransport.railway_fare_available &&
              !hybridTransport.railway_fare_verified && (
                <p className="rounded-md bg-amber-50 p-3 text-xs text-amber-800">
                  Railway fares are estimates and have not been independently
                  verified.
                </p>
              )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
