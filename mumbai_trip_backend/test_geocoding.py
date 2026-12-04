
from app.services.geocoding import get_coordinates


location = "Bandra Railway Station, Mumbai"

try:
    result = get_coordinates(location)

    print("\nLOCATION FOUND")
    print("Name:", result["display_name"])
    print("Latitude:", result["latitude"])
    print("Longitude:", result["longitude"])

except (ValueError, RuntimeError) as error:
    print("ERROR:", error)
