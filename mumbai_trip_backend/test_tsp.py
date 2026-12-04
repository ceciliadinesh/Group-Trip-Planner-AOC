
import pandas as pd

from app.algorithms.distance import create_distance_matrix

from app.algorithms.mst import build_mst

from app.algorithms.tsp import (
    tsp_2_approximation,
    create_round_trip,
    calculate_route_distance
)


# Load destinations
destinations = pd.read_csv("mumbai_destinations.csv")

# Create distance matrix
distance_matrix = create_distance_matrix(destinations)

# Build MST
mst = build_mst(distance_matrix)

# Choose starting destination
start_node = "Gateway of India"

# Generate TSP route
visit_order = tsp_2_approximation(
    mst,
    start_node
)

# Create round trip
round_trip = create_round_trip(visit_order)

# Calculate total route distance
total_distance = calculate_route_distance(
    round_trip,
    distance_matrix
)


print("\nTSP 2-APPROXIMATION ROUTE")

for index, destination in enumerate(round_trip):

    print(f"{index + 1}. {destination}")

print("\nROUTE SUMMARY")

print("Starting point:", start_node)

print("Destinations visited:", len(visit_order))

print("Round-trip stops:", len(round_trip))

print("Total route distance:", round(total_distance, 2), "km")
