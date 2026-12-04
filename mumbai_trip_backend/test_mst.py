
import pandas as pd

from app.algorithms.distance import create_distance_matrix
from app.algorithms.mst import (
    build_mst,
    get_mst_total_distance
)


# Load destination data
destinations = pd.read_csv("mumbai_destinations.csv")

# Create distance matrix
distance_matrix = create_distance_matrix(destinations)

# Build Minimum Spanning Tree
mst = build_mst(distance_matrix)

# Display MST connections
print("\nMINIMUM SPANNING TREE CONNECTIONS")

for source, target, data in mst.edges(data=True):

    print(
        f"{source} --> {target}: "
        f"{data['weight']:.2f} km"
    )

# Calculate total MST distance
total_distance = get_mst_total_distance(mst)

print("\nMST SUMMARY")

print("Number of destinations:", mst.number_of_nodes())
print("Number of connections:", mst.number_of_edges())
print("Total MST distance:", round(total_distance, 2), "km")
