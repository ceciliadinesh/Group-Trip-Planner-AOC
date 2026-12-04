
import pandas as pd

from app.services.geocoding import get_coordinates
from app.services.routing import (
    get_road_distance_matrix,
    get_road_route
)


# Test locations
location_names = [
    "Bandra Railway Station, Mumbai",
    "Gateway of India",
    "Bandra Fort",
    "Juhu Beach"
]

rows = []

for name in location_names:
    location = get_coordinates(name)

    rows.append({
        "name": name,
        "latitude": location["latitude"],
        "longitude": location["longitude"]
    })

destinations = pd.DataFrame(rows)

print("\nGETTING ROAD DISTANCE MATRIX...")

directed_matrix, symmetric_matrix = get_road_distance_matrix(
    destinations
)

print("\nDIRECTED ROAD DISTANCES (KM)")
print(directed_matrix.round(2))

print("\nSYMMETRIC DISTANCE MATRIX (KM)")
print(symmetric_matrix.round(2))


print("\nTESTING ROAD ROUTE...")

test_route = [
    location_names[0],
    location_names[1],
    location_names[2],
    location_names[3],
    location_names[0]
]

route_result = get_road_route(
    test_route,
    destinations
)

print("\nROAD ROUTE SUMMARY")
print("Total distance:", round(route_result["distance_km"], 2), "km")
print(
    "Total duration:",
    round(route_result["duration_minutes"], 2),
    "minutes"
)

print("\nINDIVIDUAL ROUTE LEGS")

for leg in route_result["legs"]:
    print(
        f"{leg['leg_number']}. "
        f"{leg['from']} -> {leg['to']} | "
        f"{leg['distance_km']} km | "
        f"{leg['duration_minutes']} minutes"
    )

print("\nROUTE GEOMETRY")
print("Geometry type:", route_result["geometry"]["type"])
print(
    "Number of coordinates:",
    len(route_result["geometry"]["coordinates"])
)
