import { useState } from "react";
import { MapContainer } from "react-leaflet";
import { Map as MapIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import MapView from "./MapView";

export default function TripMap({ data }) {
  const [focus, setFocus] = useState("all");
  const dests = data.selected_destinations || [];

  return (
    <Card className="overflow-hidden rounded-2xl border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <MapIcon className="h-5 w-5" />
        </span>
        <h3 className="mr-auto font-serif text-xl font-bold text-gray-900">
          Route map
        </h3>

        <Select
          className="h-9 w-full sm:w-64"
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          aria-label="Zoom to a stop"
        >
          <option value="all">Whole route</option>
          {dests.map((d, i) => (
            <option key={i} value={i}>
              {i + 1}. {d.name}
            </option>
          ))}
        </Select>
      </div>

      <MapContainer
        // New trip => fresh map, avoids stale size/centre
        key={`${data.starting_coordinates.latitude}-${data.starting_coordinates.longitude}-${dests.length}`}
        center={[
          data.starting_coordinates.latitude,
          data.starting_coordinates.longitude,
        ]}
        zoom={11}
        className="h-[520px] rounded-xl border border-gray-200"
      >
        <MapView
          data={data}
          focusIdx={focus === "all" ? null : Number(focus)}
        />
      </MapContainer>
    </Card>
  );
}