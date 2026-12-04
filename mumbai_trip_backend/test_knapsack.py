
import pandas as pd

from app.algorithms.scoring import score_destinations
from app.algorithms.knapsack import greedy_knapsack


# Load local destination data
destinations = pd.read_csv("mumbai_destinations.csv")

# Calculate destination scores
destinations = score_destinations(destinations)

# Set travel budget per person
budget = 100

# Run Greedy Knapsack
selected = greedy_knapsack(
    destinations,
    budget=budget,
    max_destinations=4
)

# Display selected destinations
print("\nSELECTED DESTINATIONS")

print(
    selected[
        [
            "name",
            "category",
            "cost_per_person",
            "value_score",
            "value_per_cost"
        ]
    ].to_string(index=False)
)

print("\nBudget per person: Rs.", budget)
print("Total selected cost: Rs.", selected["cost_per_person"].sum())
print("Remaining budget: Rs.", budget - selected["cost_per_person"].sum())
print("Number of destinations:", len(selected))
