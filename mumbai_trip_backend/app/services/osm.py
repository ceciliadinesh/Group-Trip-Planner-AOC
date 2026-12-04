
import requests
import pandas as pd

from app.config import (
    OVERPASS_URLS,
    OSM_TAG_FILTERS,
    REQUEST_TIMEOUT,
    CATEGORY_COST_ESTIMATES
)


def get_category(tags):

    if tags.get("tourism") == "museum":
        return "museum"

    if tags.get("tourism") == "attraction":
        return "attraction"

    if tags.get("tourism") == "viewpoint":
        return "viewpoint"

    if tags.get("leisure") == "park":
        return "park"

    if tags.get("natural") == "beach":
        return "beach"

    if tags.get("historic"):
        return "historic"

    return "other"


def get_destination_cost(tags, category):

    fee = str(tags.get("fee", "")).lower()

    if fee in ["no", "0", "false"]:
        return 0, "OSM tagged free"

    estimated_cost = CATEGORY_COST_ESTIMATES.get(
        category, 50
    )

    return estimated_cost, "Category estimate (unverified)"


def fetch_mumbai_destinations(
    radius_km=25,
    center_lat=19.0760,
    center_lon=72.8777
):

    radius_m = int(radius_km * 1000)

    selectors = ""

    for tag in OSM_TAG_FILTERS:

        selectors += (
            f"{tag}(around:{radius_m},"
            f"{center_lat},{center_lon});\n"
        )

    query = f"""
    [out:json][timeout:60];

    (
        {selectors}
    );

    out center tags;
    """

    # Try multiple Overpass servers
    elements = None
    last_error = None

    headers = {
        "User-Agent": "MumbaiGroupTripPlanner/1.0",
        "Accept": "application/json"
    }

    for url in OVERPASS_URLS:

        try:

            print(f"Connecting to: {url}")

            response = requests.post(
                url,
                data={"data": query},
                headers=headers,
                timeout=REQUEST_TIMEOUT
            )

            response.raise_for_status()

            elements = response.json().get("elements", [])

            print("Successfully fetched OSM data!")
            break

        except requests.RequestException as error:

            last_error = error

            print(f"Server failed: {error}")

    if elements is None:

        raise RuntimeError(
            f"All Overpass servers failed: {last_error}"
        )

    # Process destination information
    destinations = []

    seen = set()

    for element in elements:

        tags = element.get("tags", {})

        name = tags.get("name")

        if not name:
            continue

        center = element.get("center", {})

        latitude = element.get(
            "lat", center.get("lat")
        )

        longitude = element.get(
            "lon", center.get("lon")
        )

        if latitude is None or longitude is None:
            continue

        if tags.get("access") in ["private", "no"]:
            continue

        osm_id = f"{element['type']}/{element['id']}"

        if osm_id in seen:
            continue

        seen.add(osm_id)

        category = get_category(tags)

        cost, cost_source = get_destination_cost(
            tags, category
        )

        destinations.append({

            "osm_id": osm_id,

            "name": name,

            "category": category,

            "latitude": latitude,

            "longitude": longitude,

            "cost_per_person": cost,

            "cost_source": cost_source,

            "website": tags.get("website"),

            "opening_hours": tags.get("opening_hours")

        })

    print(f"Total destinations collected: {len(destinations)}")

    return pd.DataFrame(destinations)
