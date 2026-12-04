
import math
import pandas as pd


# Earth's average radius in kilometres
EARTH_RADIUS_KM = 6371.0


def haversine_distance(
    lat1: float,
    lon1: float,
    lat2: float,
    lon2: float
) -> float:
    """
    Calculate the straight-line distance between
    two geographical coordinates in kilometres.
    """

    # Convert degrees to radians
    lat1 = math.radians(lat1)
    lon1 = math.radians(lon1)

    lat2 = math.radians(lat2)
    lon2 = math.radians(lon2)

    # Differences between coordinates
    delta_lat = lat2 - lat1
    delta_lon = lon2 - lon1

    # Haversine formula
    a = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(delta_lon / 2) ** 2
    )

    c = 2 * math.atan2(
        math.sqrt(a),
        math.sqrt(1 - a)
    )

    distance = EARTH_RADIUS_KM * c

    return distance


def create_distance_matrix(
    destinations: pd.DataFrame
) -> pd.DataFrame:
    """
    Create a pairwise straight-line distance matrix
    for all selected destinations.
    """

    if destinations.empty:
        return pd.DataFrame()

    coordinates = destinations[
        ["name", "latitude", "longitude"]
    ].reset_index(drop=True)

    names = coordinates["name"].tolist()

    n = len(coordinates)

    matrix = [
        [0.0 for _ in range(n)]
        for _ in range(n)
    ]

    for i in range(n):

        for j in range(i + 1, n):

            distance = haversine_distance(
                coordinates.loc[i, "latitude"],
                coordinates.loc[i, "longitude"],
                coordinates.loc[j, "latitude"],
                coordinates.loc[j, "longitude"]
            )

            matrix[i][j] = distance
            matrix[j][i] = distance

    return pd.DataFrame(
        matrix,
        index=names,
        columns=names
    )
