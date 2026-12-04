
import re
import time
import requests


NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"

HEADERS = {
    "User-Agent": (
        "MumbaiGroupTripPlanner/2.0 "
        "(educational trip planning application)"
    )
}


def get_search_queries(location_name: str) -> list[str]:
    """Create general search variations without hardcoding locations."""

    original = re.sub(r"\s+", " ", location_name.strip())

    queries = [original]

    # Add Maharashtra and India when the user hasn't supplied them.
    if "maharashtra" not in original.lower():
        queries.append(f"{original}, Maharashtra, India")

    # If the user supplied Mumbai, also try a more explicit full address.
    if "mumbai" in original.lower():
        queries.append(f"{original}, Maharashtra, India")

    # Remove duplicate queries while preserving their order.
    return list(dict.fromkeys(queries))


def get_coordinates(location_name: str) -> dict:
    """Find geographic coordinates for a user-entered location."""

    if not location_name or not location_name.strip():
        raise ValueError("Starting location cannot be empty.")

    queries = get_search_queries(location_name)
    candidates = []

    for index, query in enumerate(queries):
        # Respect the public Nominatim usage limit.
        if index > 0:
            time.sleep(1.1)

        params = {
            "q": query,
            "format": "jsonv2",
            "limit": 5,
            "countrycodes": "in",
            "addressdetails": 1,
        }

        try:
            response = requests.get(
                NOMINATIM_URL,
                params=params,
                headers=HEADERS,
                timeout=20,
            )
            response.raise_for_status()
            results = response.json()

        except requests.RequestException as error:
            raise RuntimeError(
                f"Could not contact the location service: {error}"
            ) from error

        except ValueError as error:
            raise RuntimeError(
                "The location service returned invalid JSON."
            ) from error

        candidates.extend(results)

    if not candidates:
        raise ValueError(
            f"Could not find the location: {location_name}. "
            "Try adding the area, city or state."
        )

    # Prefer results whose names match the user's search.
    search_words = set(
        re.findall(r"[a-z0-9]+", location_name.lower())
    )

    def score(result):
        display_name = result.get("display_name", "").lower()
        result_words = set(
            re.findall(r"[a-z0-9]+", display_name)
        )

        matching_words = len(search_words & result_words)

        return (
            matching_words,
            float(result.get("importance", 0)),
        )

    best_result = max(candidates, key=score)

    return {
        "latitude": float(best_result["lat"]),
        "longitude": float(best_result["lon"]),
        "display_name": best_result["display_name"],
    }
