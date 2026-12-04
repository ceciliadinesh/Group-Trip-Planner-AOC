import { useState } from "react";
import { MapContainer } from "react-leaflet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import MapView from "./MapView";

export default function TripMap({ data }) {
  const [mapStyle, setMapStyle] = useState("Light");
  const [focus, setFocus] = useState("all");
  const dests = data.selected_destinations || [];

  return (
    <Card className="overflow-hidden p-4">
      <div className="mb-3 flex gap-2">
        {["Light", "Dark"].map((s) => (
          <Button key={s} size="sm" variant={mapStyle === s ? "default" : "outline"} onClick={() => setMapStyle(s)}>
            {s}
          </Button>
        ))}
        <Select className="h-9 flex-1" value={focus} onChange={(e) => setFocus(e.target.value)} aria-label="Zoom to a stop">
          <option value="all">Whole route</option>
          {dests.map((d, i) => (
            <option key={i} value={i}>{i + 1}. {d.name}</option>
          ))}
        </Select>
      </div>

      <MapContainer
        // New trip => fresh map, avoids stale size/centre
        key={`${data.starting_coordinates.latitude}-${data.starting_coordinates.longitude}-${dests.length}`}
        center={[data.starting_coordinates.latitude, data.starting_coordinates.longitude]}
        zoom={11}
        className="h-[460px] rounded-lg"
      >
        <MapView data={data} dark={mapStyle === "Dark"} focusIdx={focus === "all" ? null : Number(focus)} />
      </MapContainer>
    </Card>
  );
}
