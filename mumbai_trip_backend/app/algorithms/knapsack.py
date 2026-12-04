
import math
import pandas as pd


EARTH_RADIUS_KM = 6371.0
MIN_SELECTION_COST = 10.0


def haversine_km(lat1, lon1, lat2, lon2):
    """Calculate straight-line distance between two coordinates."""

    lat1 = math.radians(float(lat1))
    lon1 = math.radians(float(lon1))
    lat2 = math.radians(float(lat2))
    lon2 = math.radians(float(lon2))

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(dlon / 2) ** 2
    )

    return 2 * EARTH_RADIUS_KM * math.asin(
        math.sqrt(min(1.0, a))
    )


def greedy_knapsack(
    destinations: pd.DataFrame,
    budget: float,
    max_destinations: int = 6,
    start_latitude: float = None,
    start_longitude: float = None
) -> pd.DataFrame:
    """
    Greedy destination selection heuristic.

    Considers:
    - Destination value
    - Entry fees
    - Category diversity
    - Distance from starting location
    - Distance from already selected destinations

    Geographic distances are straight-line estimates.
    Final road costs must be checked separately.
    """

    if budget < 0:
        raise ValueError("Budget cannot be negative.")

    if max_destinations < 0:
        raise ValueError(
            "Maximum destinations cannot be negative."
        )

    if destinations.empty or max_destinations == 0:
        return destinations.head(0).copy()

    required = {
        "name",
        "category",
        "latitude",
        "longitude",
        "cost_per_person",
        "value_score"
    }

    missing = required - set(destinations.columns)

    if missing:
        raise ValueError(
            f"Missing required columns: {sorted(missing)}"
        )

    if (
        (start_latitude is None)
        != (start_longitude is None)
    ):
        raise ValueError(
            "Both starting latitude and longitude are required."
        )

    df = destinations.copy()

    numeric_columns = [
        "latitude",
        "longitude",
        "cost_per_person",
        "value_score"
    ]

    for column in numeric_columns:
        df[column] = pd.to_numeric(
            df[column],
            errors="coerce"
        )

    df = df.dropna(
        subset=numeric_columns + ["name", "category"]
    ).copy()

    df = df[
        (df["cost_per_person"] >= 0)
        & (df["value_score"] >= 0)
        & df["latitude"].between(-90, 90)
        & df["longitude"].between(-180, 180)
    ].copy()

    if df.empty:
        return df

    df = df.reset_index(drop=True)

    remaining = df.copy()
    selected_rows = []
    selected_names = set()
    category_counts = {}
    total_cost = 0.0

    while (
        len(selected_rows) < max_destinations
        and not remaining.empty
    ):

        candidates = []

        for index, row in remaining.iterrows():

            name = str(row["name"]).strip()

            if name in selected_names:
                continue

            cost = float(row["cost_per_person"])

            if total_cost + cost > budget:
                continue

            value = float(row["value_score"])
            category = str(row["category"]).strip().lower()

            value_ratio = value / max(
                cost,
                MIN_SELECTION_COST
            )

            # Reward categories that are not yet represented.
            category_count = category_counts.get(
                category, 0
            )

            if category_count == 0:
                diversity_bonus = 1.50
            elif category_count == 1:
                diversity_bonus = 1.15
            else:
                diversity_bonus = 1.0 / (
                    1.0 + 0.35 * category_count
                )

            # Starting-location proximity.
            start_proximity_bonus = 1.0

            if start_latitude is not None:

                start_distance = haversine_km(
                    start_latitude,
                    start_longitude,
                    row["latitude"],
                    row["longitude"]
                )

                # Gradually reduce preference with distance.
                start_proximity_bonus = (
                    1.0 / (
                        1.0 + start_distance / 40.0
                    )
                )

            # Proximity to already selected destinations.
            cluster_bonus = 1.0

            if selected_rows:

                distances = [
                    haversine_km(
                        row["latitude"],
                        row["longitude"],
                        selected["latitude"],
                        selected["longitude"]
                    )
                    for selected in selected_rows
                ]

                nearest_distance = min(distances)

                # Nearby destinations are useful for grouping.
                cluster_bonus = (
                    1.0 / (
                        1.0 + nearest_distance / 10.0
                    )
                )

            selection_score = (
                value_ratio
                * diversity_bonus
                * start_proximity_bonus
                * cluster_bonus
            )

            candidates.append(
                (selection_score, value, -cost, -index, index)
            )

        if not candidates:
            break

        best_candidate = max(candidates)
        best_index = best_candidate[-1]

        best_row = remaining.loc[best_index].copy()

        selected_rows.append(best_row)

        selected_names.add(
            str(best_row["name"]).strip()
        )

        selected_category = (
            str(best_row["category"]).strip().lower()
        )

        category_counts[selected_category] = (
            category_counts.get(selected_category, 0) + 1
        )

        total_cost += float(
            best_row["cost_per_person"]
        )

        remaining = remaining.drop(
            index=best_index
        )

    if not selected_rows:
        return df.head(0).copy()

    result = pd.DataFrame(
        selected_rows
    ).reset_index(drop=True)

    result["value_per_cost"] = result.apply(
        lambda row: (
            float(row["value_score"])
            / max(
                float(row["cost_per_person"]),
                MIN_SELECTION_COST
            )
        ),
        axis=1
    )

    return result
