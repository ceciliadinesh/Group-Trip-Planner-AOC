
import pandas as pd

destinations = [
    {
        "osm_id": "test/1",
        "name": "Gateway of India",
        "category": "attraction",
        "latitude": 18.9220,
        "longitude": 72.8347,
        "cost_per_person": 0,
        "cost_source": "Test data",
        "website": "https://example.com",
        "opening_hours": None
    },
    {
        "osm_id": "test/2",
        "name": "Chhatrapati Shivaji Maharaj Vastu Sangrahalaya",
        "category": "museum",
        "latitude": 18.9269,
        "longitude": 72.8326,
        "cost_per_person": 100,
        "cost_source": "Test data",
        "website": None,
        "opening_hours": None
    },
    {
        "osm_id": "test/3",
        "name": "Bandra Fort",
        "category": "historic",
        "latitude": 19.0421,
        "longitude": 72.8186,
        "cost_per_person": 30,
        "cost_source": "Test data",
        "website": None,
        "opening_hours": None
    },
    {
        "osm_id": "test/4",
        "name": "Juhu Beach",
        "category": "beach",
        "latitude": 19.0988,
        "longitude": 72.8267,
        "cost_per_person": 0,
        "cost_source": "Test data",
        "website": None,
        "opening_hours": None
    },
    {
        "osm_id": "test/5",
        "name": "Sanjay Gandhi National Park",
        "category": "park",
        "latitude": 19.2147,
        "longitude": 72.9106,
        "cost_per_person": 30,
        "cost_source": "Test data",
        "website": "https://example.com",
        "opening_hours": None
    }
]

df = pd.DataFrame(destinations)

df.to_csv("mumbai_destinations.csv", index=False)

print("Temporary test dataset created!")
print("Total destinations:", len(df))
