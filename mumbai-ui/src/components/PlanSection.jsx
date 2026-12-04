
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Label } from "@/components/ui/input";
import {
  TRANSPORT,
  TRANSPORT_STRATEGIES,
} from "@/lib/constants";

function formatLocation(properties) {
  const parts = [
    properties.name,
    properties.street,
    properties.district,
    properties.city,
    properties.state,
    properties.country,
  ];

  return [...new Set(parts.filter(Boolean))].join(", ");
}

export default function PlanSection({
  form,
  set,
  onLocationSelect,
  onSubmit,
  loading,
  error,
}) {
  const selectedStrategy =
    TRANSPORT_STRATEGIES[form.transport_strategy];

  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [gpsLoading, setGpsLoading] = useState(false);

  const searchTimer = useRef(null);
  const abortController = useRef(null);
  const locationContainer = useRef(null);


  // Search Photon when the user types a location.
  useEffect(() => {
    const query = form.start_location.trim();

    setSuggestions([]);

    if (query.length < 3) {
      setSearching(false);
      setDropdownOpen(false);
      return;
    }

    setSearching(true);

    clearTimeout(searchTimer.current);
    abortController.current?.abort();

    searchTimer.current = setTimeout(async () => {
      const controller = new AbortController();
      abortController.current = controller;

      try {
        const params = new URLSearchParams({
          q: query,
          limit: "8",
          lat: "19.0760",
          lon: "72.8777",
        });

        const response = await fetch(
          `https://photon.komoot.io/api/?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Location search failed");
        }

        const result = await response.json();

        const locations = (result.features || [])
          .filter(
            (feature) =>
              feature.geometry?.coordinates?.length === 2
          )
          .map((feature) => {
            const [longitude, latitude] =
              feature.geometry.coordinates;

            return {
              label: formatLocation(feature.properties),
              latitude,
              longitude,
            };
          })
          .filter((location) => location.label);

        setSuggestions(locations);
        setDropdownOpen(true);
      } catch (err) {
        if (err.name !== "AbortError") {
          setSuggestions([]);
          setLocationError(
            "Unable to load suggestions. Please try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(searchTimer.current);
      abortController.current?.abort();
    };
  }, [form.start_location]);

  // Close suggestions when clicking outside the location field.
  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        locationContainer.current &&
        !locationContainer.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  function chooseLocation(location) {
    onLocationSelect(location);
    setSuggestions([]);
    setDropdownOpen(false);
    setLocationError("");
  }

  // Get the user's current GPS coordinates.
  function useCurrentLocation() {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError(
        "Your browser does not support location detection."
      );
      return;
    }

    setGpsLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        let label = "My current location";

        // Try to get a readable address from Photon.
        try {
          const params = new URLSearchParams({
            lat: String(latitude),
            lon: String(longitude),
          });

          const response = await fetch(
            `https://photon.komoot.io/reverse?${params.toString()}`
          );

          if (response.ok) {
            const result = await response.json();
            const properties = result.features?.[0]?.properties;
            console.log("GPS coordinates:", latitude, longitude);
            console.log(
              "Photon reverse result:",
              JSON.stringify(result.features, null, 2)
            );
            if (properties) {
              label =
                formatLocation(properties) || label;
            }
          }
        } catch {
          // GPS coordinates still work without a readable address.
        }

        chooseLocation({
          label,
          latitude,
          longitude,
        });

        setGpsLoading(false);
      },
      (error) => {
        const messages = {
          1: "Location permission was denied. Please allow location access in your browser.",
          2: "Your current location could not be detected.",
          3: "Location detection timed out. Please try again.",
        };

        setLocationError(
          messages[error.code] ||
          "Unable to detect your current location."
        );

        setGpsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  }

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
              <div
                className="relative sm:col-span-2"
                ref={locationContainer}
              >
                <Label>Starting location</Label>

                <Input
                  value={form.start_location}
                  onChange={(event) => {
                    set("start_location")(event);
                    setLocationError("");
                    setDropdownOpen(true);
                  }}
                  onFocus={() => {
                    if (form.start_location.trim().length >= 3) {
                      setDropdownOpen(true);
                    }
                  }}
                  placeholder="Search railway station, landmark or address"
                  autoComplete="off"
                />

                {dropdownOpen && (
                  <div className="absolute z-50 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border bg-background shadow-lg">
                    {searching && (
                      <p className="px-4 py-3 text-sm text-muted-foreground">
                        Searching locations...
                      </p>
                    )}

                    {!searching &&
                      suggestions.length === 0 && (
                        <p className="px-4 py-3 text-sm text-muted-foreground">
                          No suggestions found. Try another search.
                        </p>
                      )}

                    {suggestions.map((location, index) => (
                      <button
                        key={`${location.latitude}-${location.longitude}-${index}`}
                        type="button"
                        className="block w-full border-b px-4 py-3 text-left text-sm last:border-0 hover:bg-orange-50"
                        onClick={() => chooseLocation(location)}
                      >
                        <span className="font-medium">
                          {location.label}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <Button
                  type="button"
                  variant="outline"
                  className="mt-2 w-full"
                  onClick={useCurrentLocation}
                  disabled={gpsLoading}
                >
                  {gpsLoading
                    ? "Detecting your location..."
                    : "Use my current location"}
                </Button>

                {locationError && (
                  <p className="mt-2 text-xs text-red-600">
                    {locationError}
                  </p>
                )}

                <p className="mt-2 text-xs text-muted-foreground">
                  Select a suggested location or use GPS for accurate
                  starting coordinates.
                </p>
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
