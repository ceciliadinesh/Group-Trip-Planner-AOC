
import os
import pandas as pd

from app.services.osm import fetch_mumbai_destinations
from app.algorithms.scoring import score_destinations


DATA_FILE = "mumbai_destinations.csv"


# Reuse previously fetched data if available
if os.path.exists(DATA_FILE):

    print("Loading destinations from local CSV...")
    destinations = pd.read_csv(DATA_FILE)

else:

    print("Fetching destinations from OpenStreetMap...")

    destinations = fetch_mumbai_destinations()

    if not destinations.empty:
        destinations.to_csv(DATA_FILE, index=False)
        print("Destinations saved locally!")


# Apply destination scoring
scored_destinations = score_destinations(destinations)


print("\nTOP 15 SCORED DESTINATIONS")

print(
    scored_destinations[
        [
            "name",
            "category",
            "cost_per_person",
            "value_score"
        ]
    ]
    .sort_values(
        by="value_score",
        ascending=False
    )
    .head(15)
    .to_string(index=False)
)
