import { useEffect, useMemo } from "react";
import { TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import { TILES, MAP_ATTRIBUTION } from "@/lib/constants";

const pin = (label, cls) =>
  L.divIcon({
    className: "",
    html: `<div class="pin ${cls}">${label}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

export default function MapView({ data, focusIdx }) {
  const map = useMap();
  const start = data.starting_coordinates;
  const dests = data.selected_destinations || [];

  const route = useMemo(
    () => (data.route_geometry?.coordinates || []).map(([lng, lat]) => [lat, lng]),
    [data]
  );

  useEffect(() => {
    // Container size can be wrong when the map mounts after a scroll/layout change.
    map.invalidateSize();

    const d = focusIdx != null ? dests[focusIdx] : null;
    if (d?.latitude != null && d?.longitude != null) {
      map.flyTo([d.latitude, d.longitude], 15);
      return;
    }

    // Fit to route + every marker so the whole trip is visible.
    const pts = [...route];
    if (start?.latitude != null) pts.push([start.latitude, start.longitude]);
    dests.forEach((x) => x.latitude != null && pts.push([x.latitude, x.longitude]));

    if (pts.length > 1) map.fitBounds(pts, { padding: [30, 30] });
    else if (pts.length === 1) map.setView(pts[0], 12);
  }, [focusIdx, data, map, route]);

  // Orange route to match the rest of the app
  const color = "#f97316";

  return (
    <>
      <TileLayer url={TILES.Light} attribution={MAP_ATTRIBUTION} />

      {route.length > 1 && (
        <>
          <Polyline positions={route} pathOptions={{ color, weight: 11, opacity: 0.18 }} />
          <Polyline positions={route} pathOptions={{ color, weight: 4, opacity: 0.95 }} />
        </>
      )}

      {start?.latitude != null && start?.longitude != null && (
        <Marker position={[start.latitude, start.longitude]} icon={pin("⌂", "start")}>
          <Popup><b>Starting location</b><br />{data.starting_location}</Popup>
        </Marker>
      )}

      {dests.map((d, i) =>
        d.latitude == null || d.longitude == null ? null : (
          <Marker key={d.osm_id || i} position={[d.latitude, d.longitude]} icon={pin(i + 1, "stop")}>
            <Popup><b>Stop {i + 1}</b><br />{d.name}</Popup>
          </Marker>
        )
      )}
    </>
  );
}