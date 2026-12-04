
import pandas as pd

from app.algorithms.distance import (
    haversine_distance,
    create_distance_matrix
)


# Test 1: Distance between two Mumbai destinations

gateway_lat = 18.9220
gateway_lon = 72.8347

bandra_lat = 19.0421
bandra_lon = 72.8186

distance = haversine_distance(
    gateway_lat,
    gateway_lon,
    bandra_lat,
    bandra_lon
)

print("\nDISTANCE BETWEEN TWO DESTINATIONS")

print("Gateway of India to Bandra Fort:")
print(round(distance, 2), "km")


# Test 2: Create a distance matrix

destinations = pd.read_csv("mumbai_destinations.csv")

matrix = create_distance_matrix(destinations)

print("\nDISTANCE MATRIX (KM)")

print(matrix.round(2).to_string())
