
import { useRef, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PlanSection from "@/components/PlanSection";
import Results from "@/components/results/Results";
import { TRANSPORT } from "@/lib/constants";

const SUPPORTED_MODES = Object.keys(TRANSPORT);
const SUPPORTED_STRATEGIES = ["cheapest", "prefer_train", "direct_auto"];

export default function App() {
  const [form, setForm] = useState({
    start_location: "Bandra Railway Station, Mumbai",
    start_latitude: null,
    start_longitude: null,
    budget_type: "per_person",
    budget_amount: 700,
    group_size: 2,
    max_destinations: 5,
    transport_mode: "train_auto",
    transport_strategy: "cheapest",
    last_mile_mode: "auto",
    return_to_start: true,
  });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const results = useRef(null);

  // Update ordinary form fields.
  const set = (key) => (e) => {
    const value = e.target.value;

    setForm((previous) => ({
      ...previous,
      [key]: value,

      // Clear old coordinates when the user edits the location.
      ...(key === "start_location"
        ? {
          start_latitude: null,
          start_longitude: null,
        }
        : {}),
    }));
  };

  // Save a location selected from autocomplete or GPS.
  function selectStartingLocation(location) {
    setForm((previous) => ({
      ...previous,
      start_location: location.label,
      start_latitude: location.latitude,
      start_longitude: location.longitude,
    }));

    setError("");
  }

  async function submit(e) {
    e.preventDefault();

    if (!form.start_location.trim()) {
      return setError("Enter a starting location to continue.");
    }

    if (!SUPPORTED_MODES.includes(form.transport_mode)) {
      return setError("Please select a supported transport option.");
    }

    if (!SUPPORTED_STRATEGIES.includes(form.transport_strategy)) {
      return setError("Please select a supported transport strategy.");
    }

    setLoading(true);
    setError("");
    setData(null);

    try {
      const requestBody = {
        start_location: form.start_location.trim(),
        budget_amount: Number(form.budget_amount),
        budget_type: form.budget_type,
        group_size: Number(form.group_size),
        max_destinations: Number(form.max_destinations),
        transport_mode: form.transport_mode,
        transport_strategy: form.transport_strategy,
        last_mile_mode: form.last_mile_mode,
        return_to_start: form.return_to_start,
      };

      // Send exact coordinates when a suggestion or GPS location was selected.
      if (
        form.start_latitude !== null &&
        form.start_longitude !== null
      ) {
        requestBody.start_latitude = form.start_latitude;
        requestBody.start_longitude = form.start_longitude;
      }

      const res = await fetch("/plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);

        throw new Error(
          body?.detail ||
          "Unable to generate your trip. Please try again."
        );
      }

      const result = await res.json();

      if (!result.starting_coordinates) {
        throw new Error(
          "The backend response is missing starting coordinates."
        );
      }

      setData(result);

      setTimeout(() => {
        results.current?.scrollIntoView({
          behavior: "smooth",
        });
      }, 100);

    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Cannot connect to the backend. Start FastAPI and try again."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Header />

      <PlanSection
        form={form}
        set={set}
        onLocationSelect={selectStartingLocation}
        onSubmit={submit}
        loading={loading}
        error={error}
      />

      <section
        id="results"
        ref={results}
        className="mx-auto max-w-[1300px] scroll-mt-16 px-4 pb-16"
      >
        {!data ? (
          <div className="rounded-xl border-2 border-dashed bg-card p-8 text-center text-muted-foreground">
            <b className="text-foreground">No journey yet.</b>{" "}
            Fill in the form above and press Generate journey. Your
            route, destinations and costs will appear here.
          </div>
        ) : (
          <Results
            data={data}
            fallbackMode={form.transport_mode}
            fallbackGroupSize={form.group_size}
          />
        )}
      </section>

      <Footer />
    </div>
  );
}
