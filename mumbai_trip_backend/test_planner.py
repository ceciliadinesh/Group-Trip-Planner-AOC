
import pandas as pd

from app.planner import generate_trip_plan


# Load local test dataset
destinations = pd.read_csv("mumbai_destinations.csv")


# User trip preferences
budget = 100
group_size = 5
starting_location = "Gateway of India"


# Generate complete trip plan
plan = generate_trip_plan(

    destinations=destinations,

    budget_per_person=budget,

    group_size=group_size,

    start_location=starting_location,

    start_latitude=18.9220,

    start_longitude=72.8347,

    max_destinations=4
)


# Display selected destinations
print("\n========== SELECTED DESTINATIONS ==========")

print(
    plan["selected_destinations"][
        ["name", "category", "cost_per_person", "value_score"]
    ].to_string(index=False)
)


# Display itinerary
print("\n========== FINAL ITINERARY ==========")

for index, destination in enumerate(plan["round_trip"], start=1):

    print(f"{index}. {destination}")


# Display trip summary
print("\n========== TRIP SUMMARY ==========")

print("Group size:", plan["group_size"])

print("Budget per person: Rs.", plan["budget_per_person"])

print("Entry cost per person: Rs.", plan["cost_per_person"])

print("Total group entry cost: Rs.", plan["group_entry_cost"])

print(
    "Remaining budget per person: Rs.",
    plan["remaining_budget_per_person"]
)

print("MST distance:", round(plan["mst_distance_km"], 2), "km")

print("Total round-trip distance:", round(plan["total_distance_km"], 2), "km")
