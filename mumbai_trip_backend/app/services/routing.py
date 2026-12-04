
import requests
import pandas as pd


OSRM_BASE_URL = "https://router.project-osrm.org"
REQUEST_TIMEOUT = 60


def _request_osrm(endpoint, coordinates, params=None):
    """Make a request to the public OSRM routing service."""

    coordinate_string = ";".join(
        f"{longitude},{latitude}"
        for longitude, latitude in coordinates
    )

    url = (
        f"{OSRM_BASE_URL}/{endpoint}/v1/driving/"
        f"{coordinate_string}"
    )

    try:
        response = requests.get(
            url,
            params=params or {},
            timeout=REQUEST_TIMEOUT
        )
        response.raise_for_status()
        result = response.json()

    except requests.RequestException as error:
        raise RuntimeError(
            f"OSRM request failed: {error}"
        ) from error

    except ValueError as error:
        raise RuntimeError(
            "OSRM returned invalid JSON."
        ) from error

    if result.get("code") != "Ok":
        raise RuntimeError(
            f"OSRM error: {result.get('message', result.get('code'))}"
        )

    return result


def get_road_distance_matrix(destinations: pd.DataFrame):
    """Get road distances between every pair of destinations."""

    if destinations.empty:
        raise ValueError("No destinations provided for road routing.")

    required = {"name", "latitude", "longitude"}

    if not required.issubset(destinations.columns):
        raise ValueError("Destination data is missing required columns.")

    if destinations["name"].duplicated().any():
        raise ValueError("Destination names must be unique.")

    if destinations[["latitude", "longitude"]].isnull().any().any():
        raise ValueError("Some destinations have missing coordinates.")

    coordinates = list(
        zip(
            destinations["longitude"].astype(float),
            destinations["latitude"].astype(float)
        )
    )

    result = _request_osrm(
        "table",
        coordinates,
        {"annotations": "distance,duration"}
    )

    distances = result.get("distances")

    if not distances:
        raise RuntimeError("OSRM did not return a distance matrix.")

    names = destinations["name"].tolist()

    directed_matrix = pd.DataFrame(
        [
            [
                None if distance is None else distance / 1000
                for distance in row
            ]
            for row in distances
        ],
        index=names,
        columns=names
    )

    if directed_matrix.isnull().values.any():
        raise RuntimeError(
            "Some locations cannot be connected by road using OSRM."
        )

    symmetric_matrix = pd.DataFrame(
        0.0,
        index=names,
        columns=names
    )

    for i in range(len(names)):
        for j in range(i + 1, len(names)):
            forward = float(directed_matrix.iloc[i, j])
            backward = float(directed_matrix.iloc[j, i])

            distance = max(forward, backward)

            symmetric_matrix.iloc[i, j] = distance
            symmetric_matrix.iloc[j, i] = distance

    return directed_matrix, symmetric_matrix


def get_road_route(route_names, destinations: pd.DataFrame):
    """Get road route geometry, distance, duration and individual legs."""

    if len(route_names) < 2:
        return {
            "distance_km": 0.0,
            "duration_minutes": 0.0,
            "legs": [],
            "geometry": {
                "type": "LineString",
                "coordinates": []
            }
        }

    coordinate_lookup = (
        destinations
        .set_index("name")[["latitude", "longitude"]]
        .to_dict(orient="index")
    )

    try:
        coordinates = [
            (
                float(coordinate_lookup[name]["longitude"]),
                float(coordinate_lookup[name]["latitude"])
            )
            for name in route_names
        ]

    except KeyError as error:
        raise ValueError(
            f"Location missing from routing data: {error}"
        ) from error

    result = _request_osrm(
        "route",
        coordinates,
        {
            "overview": "full",
            "geometries": "geojson",
            "steps": "false"
        }
    )

    if not result.get("routes"):
        raise RuntimeError("OSRM returned no routes.")

    route = result["routes"][0]

    route_legs = []

    for index, leg in enumerate(route.get("legs", [])):
        route_legs.append({
            "leg_number": index + 1,
            "from": route_names[index],
            "to": route_names[index + 1],
            "distance_km": round(leg["distance"] / 1000, 2),
            "duration_minutes": round(leg["duration"] / 60, 2)
        })

    return {
        "distance_km": round(route["distance"] / 1000, 2),
        "duration_minutes": round(route["duration"] / 60, 2),
        "legs": route_legs,
        "geometry": route["geometry"]
    }
    
    
def get_road_route_between_coordinates(
    start_latitude,
    start_longitude,
    end_latitude,
    end_longitude
):
    """
    Get actual OSRM driving distance and duration
    between two arbitrary geographic coordinates.

    Useful for:
    - Destination to railway station
    - Railway station to destination
    - Direct road journeys
    """

    coordinates = [
        (
            float(start_longitude),
            float(start_latitude)
        ),
        (
            float(end_longitude),
            float(end_latitude)
        )
    ]

    result = _request_osrm(
        "route",
        coordinates,
        {
            "overview": "false",
            "steps": "false"
        }
    )

    if not result.get("routes"):
        raise RuntimeError(
            "OSRM could not find a road route between these coordinates."
        )

    route = result["routes"][0]

    return {
        "distance_km": round(
            route["distance"] / 1000,
            2
        ),
        "duration_minutes": round(
            route["duration"] / 60,
            2
        )
    }

