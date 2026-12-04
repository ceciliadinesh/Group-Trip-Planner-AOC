
import { useEffect, useRef, useState } from "react";

import {
  Train,
  Landmark,
  Wallet,
  MapPin,
  Route,
  Navigation2,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Label } from "@/components/ui/input";

import { TRANSPORT, TRANSPORT_STRATEGIES } from "@/lib/constants";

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

// Decorative floating icons
function FloatingIcon({ icon: Icon, className, tone = "orange" }) {
  const tones = {
    orange: "bg-orange-50 text-orange-600 ring-orange-100",
    blue: "bg-sky-50 text-sky-600 ring-sky-100",
    green: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    violet: "bg-violet-50 text-violet-600 ring-violet-100",
  };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute hidden h-12 w-12 items-center justify-center rounded-2xl shadow-sm ring-1 md:flex ${tones[tone]} ${className}`}
    >
      <Icon className="h-6 w-6" />
    </div>
  );
}

const HOW_IT_WORKS = [
  {
    icon: Wallet,
    title: "Set your budget",
    text: "Per person or for the whole group.",
  },
  {
    icon: Landmark,
    title: "We pick places",
    text: "Destinations that fit your budget.",
  },
  {
    icon: Route,
    title: "See your route",
    text: "Transport costs and a road map.",
  },
];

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

  // Search locations using Photon API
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
        setLocationError("");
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

  // Close dropdown when clicking outside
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

  // Select suggested location
  function chooseLocation(location) {
    onLocationSelect(location);
    setSuggestions([]);
    setDropdownOpen(false);
    setLocationError("");
  }

  // Detect current GPS location
  function handleUseCurrentLocation() {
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

            if (properties) {
              label = formatLocation(properties) || label;
            }
          }
        } catch {
          // GPS coordinates remain usable without an address.
        }

        chooseLocation({
          label,
          latitude,
          longitude,
        });

        setGpsLoading(false);
      },
      (err) => {
        const messages = {
          1: "Location permission was denied. Please allow location access in your browser.",
          2: "Your current location could not be detected.",
          3: "Location detection timed out. Please try again.",
        };

        setLocationError(
          messages[err.code] ||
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
    <section id="plan" className="bg-white">
      <div className="mx-auto grid max-w-[1300px] items-center gap-12 px-4 py-14 lg:grid-cols-2 lg:py-20">

        {/* Left Section */}
        <div className="relative">
          <FloatingIcon
            icon={Train}
            tone="orange"
            className="-top-6 right-4 rotate-6 lg:right-10"
          />

          <FloatingIcon
            icon={Landmark}
            tone="blue"
            className="-bottom-8 right-0 -rotate-6 lg:right-24"
          />

          <FloatingIcon
            icon={MapPin}
            tone="green"
            className="-top-10 left-[55%] -rotate-3"
          />

          <Badge className="bg-orange-100 text-orange-600">
            Mumbai group trip planner
          </Badge>

          <h1 className="mt-5 max-w-xl font-serif text-4xl font-bold leading-[1.1] tracking-tight text-gray-900 md:text-6xl">
            Plan your Mumbai trip around your{" "}
            <span className="text-brand">budget</span>
          </h1>

          <p className="mt-5 max-w-lg text-lg leading-relaxed text-gray-500">
            Choose your group size and how many places you want
            to visit. We select destinations, estimate transport
            costs and map your road journey.
          </p>

          <ul className="mt-8 grid max-w-lg gap-3">
            {HOW_IT_WORKS.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-3"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                  <Icon className="h-5 w-5" />
                </span>

                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {title}
                  </p>

                  <p className="text-xs text-gray-500">
                    {text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Section - Trip Planner Form */}
        <Card className="rounded-2xl border border-gray-200 bg-white shadow-lg shadow-gray-200/60">
          <CardContent className="p-6 sm:p-8">

            <div className="mb-6">
              <h2 className="font-serif text-2xl font-bold text-gray-900">
                Plan your trip
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Tell us where you start and what you can spend.
              </p>
            </div>

            <form
              onSubmit={onSubmit}
              className="grid gap-5 sm:grid-cols-2"
            >

              {/* Starting Location */}
              <div
                className="relative sm:col-span-2"
                ref={locationContainer}
              >
                <Label>Starting location</Label>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <Input
                    className="pl-9"
                    value={form.start_location}
                    onChange={(event) => {
                      set("start_location")(event);
                      setLocationError("");
                      setDropdownOpen(true);
                    }}
                    onFocus={() => {
                      if (
                        form.start_location.trim().length >= 3
                      ) {
                        setDropdownOpen(true);
                      }
                    }}
                    placeholder="Search railway station, landmark or address"
                    autoComplete="off"
                  />
                </div>

                {/* Location Suggestions */}
                {dropdownOpen && (
                  <div className="absolute z-50 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border bg-white shadow-xl">

                    {searching && (
                      <p className="px-4 py-3 text-sm text-gray-500">
                        Searching locations...
                      </p>
                    )}

                    {!searching && suggestions.length === 0 && (
                      <p className="px-4 py-3 text-sm text-gray-500">
                        No suggestions found. Try another search.
                      </p>
                    )}

                    {suggestions.map((location, index) => (
                      <button
                        key={`${location.latitude}-${location.longitude}-${index}`}
                        type="button"
                        className="flex w-full items-start gap-2 border-b px-4 py-3 text-left text-sm last:border-0 hover:bg-orange-50"
                        onClick={() => chooseLocation(location)}
                      >
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />

                        <span className="font-medium text-gray-800">
                          {location.label}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* GPS Location Button */}
                <Button
                  type="button"
                  variant="outline"
                  className="mt-3 w-full gap-2"
                  onClick={handleUseCurrentLocation}
                  disabled={gpsLoading}
                >
                  <Navigation2 className="h-4 w-4" />

                  {gpsLoading
                    ? "Detecting your location..."
                    : "Use my current location"}
                </Button>

                {locationError && (
                  <p className="mt-2 text-xs text-red-600">
                    {locationError}
                  </p>
                )}

                <p className="mt-2 text-xs text-gray-500">
                  Select a suggested location or use GPS for
                  accurate starting coordinates.
                </p>
              </div>

              <div className="sm:col-span-2 border-t border-gray-100" />

              {/* Journey Type */}
              <div className="sm:col-span-2">
                <Label>Journey type</Label>

                <Select
                  value={String(form.return_to_start)}
                  onChange={(event) =>
                    set("return_to_start")({
                      target: {
                        value: event.target.value === "true",
                      },
                    })
                  }
                >
                  <option value="true">
                    Round trip — return to starting location
                  </option>

                  <option value="false">
                    One-way — finish at the last destination
                  </option>
                </Select>

                <p className="mt-2 text-xs text-gray-500">
                  {form.return_to_start
                    ? "Your route will return to your starting location. Return transport costs are included."
                    : "Your route will end at the last destination. No return transport cost is included."}
                </p>
              </div>

              {/* Budget Type */}
              <div>
                <Label>Budget type</Label>

                <Select
                  value={form.budget_type}
                  onChange={set("budget_type")}
                >
                  <option value="per_person">
                    Per person (₹)
                  </option>

                  <option value="full_group">
                    Full group (₹)
                  </option>
                </Select>
              </div>

              {/* Budget Amount */}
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

              {/* Group Size */}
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

              {/* Maximum Destinations */}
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

              {/* Transportation Preference */}
              <div className="sm:col-span-2">
                <Label>Transportation preference</Label>

                <Select
                  value={form.transport_mode}
                  onChange={set("transport_mode")}
                >
                  {Object.entries(TRANSPORT).map(
                    ([key, option]) => (
                      <option key={key} value={key}>
                        {option.label}
                      </option>
                    )
                  )}
                </Select>
              </div>

              {/* Train + Auto Strategy */}
              {form.transport_mode === "train_auto" && (
                <div className="sm:col-span-2">
                  <Label>Train and auto strategy</Label>

                  <Select
                    value={form.transport_strategy}
                    onChange={set("transport_strategy")}
                  >
                    {Object.entries(
                      TRANSPORT_STRATEGIES
                    ).map(([key, option]) => (
                      <option key={key} value={key}>
                        {option.label}
                      </option>
                    ))}
                  </Select>

                  <div className="mt-3 rounded-xl border border-orange-100 bg-orange-50/60 p-4">
                    <p className="text-sm font-semibold text-gray-900">
                      {selectedStrategy?.label}
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-gray-600">
                      {selectedStrategy?.description}
                    </p>
                  </div>
                </div>
              )}

              {/* Direct Auto */}
              {form.transport_mode === "direct_auto" && (
                <div className="sm:col-span-2 rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <p className="text-sm font-semibold text-gray-900">
                    Direct auto-rickshaw
                  </p>

                  <p className="mt-1 text-xs text-gray-600">
                    Auto-rickshaw transport will be used for
                    every itinerary leg.
                  </p>
                </div>
              )}

              {/* Private Vehicle */}
              {form.transport_mode === "private_vehicle" && (
                <div className="sm:col-span-2 rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <p className="text-sm font-semibold text-gray-900">
                    Own car
                  </p>

                  <p className="mt-1 text-xs text-gray-600">
                    Transport costs are estimated using fuel
                    consumption and toll allowances.
                  </p>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                size="lg"
                className="sm:col-span-2"
                disabled={loading}
              >
                {loading
                  ? "Planning your journey…"
                  : "Generate journey"}
              </Button>

              {/* Error Message */}
              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 sm:col-span-2">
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
