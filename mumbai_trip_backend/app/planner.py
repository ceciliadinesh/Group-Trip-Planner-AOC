import pandas as pd

from app.algorithms.scoring import score_destinations
from app.algorithms.knapsack import greedy_knapsack
from app.algorithms.mst import (
    build_mst,
    get_mst_total_distance
)
from app.algorithms.tsp import (
    tsp_2_approximation,
    create_round_trip,
    calculate_route_distance
)

from app.services.routing import (
    get_road_distance_matrix,
    get_road_route
)

from app.services.hybrid_transport import (
    calculate_hybrid_route
)

from app.services.transport import (
    calculate_road_transport_options
)


# ==================================================
# CONFIGURATION
# ==================================================

SUPPORTED_TRANSPORT_MODES = {
    "train_auto",
    "direct_auto",
    "private_vehicle"
}

SUPPORTED_LAST_MILE_MODES = {
    "auto",
    "taxi"
}

SUPPORTED_TRANSPORT_STRATEGIES = {
    "cheapest",
    "prefer_train",
    "direct_auto"
}

SGNP_PARK_NAME = "Sanjay Gandhi National Park"

SGNP_ATTRACTION_NAMES = {
    "kanheri caves",
    "tiger & lion safari"
}

MIN_SELECTION_COST = 0.01


# ==================================================
# DESTINATION FEE HANDLING
# ==================================================

def prepare_destination_fees(destinations):
    """
    Prepare destination fees using fee_status.

    verified:
        Use the recorded fee.

    provisional:
        Use the recorded fee and flag it.

    no_ticket_expected:
        Use zero, but retain its unverified status.

    closed:
        Exclude the destination.

    unknown or invalid:
        Exclude the destination.
    """

    required_columns = {
        "name",
        "cost_per_person",
        "fee_status"
    }

    missing_columns = (
        required_columns - set(destinations.columns)
    )

    if missing_columns:
        raise ValueError(
            "Destination data is missing required fee columns: "
            f"{sorted(missing_columns)}"
        )

    data = destinations.copy()

    original_prices = pd.to_numeric(
        data["cost_per_person"],
        errors="coerce"
    )

    statuses = (
        data["fee_status"]
        .fillna("")
        .astype(str)
        .str.strip()
        .str.lower()
    )

    data["fee_status"] = statuses

    missing_numeric_price_count = int(
        original_prices.isna().sum()
    )

    valid_price_mask = (
        original_prices.notna()
        & original_prices.ge(0)
    )

    verified_mask = (
        statuses.eq("verified")
        & valid_price_mask
    )

    provisional_mask = (
        statuses.eq("provisional")
        & valid_price_mask
    )

    free_expected_mask = statuses.eq(
        "no_ticket_expected"
    )

    closed_mask = statuses.eq("closed")

    usable_mask = (
        verified_mask
        | provisional_mask
        | free_expected_mask
    )

    data["actual_entry_fee_per_person"] = (
        original_prices
    )

    data.loc[
        free_expected_mask,
        "actual_entry_fee_per_person"
    ] = 0.0

    data.loc[
        closed_mask,
        "actual_entry_fee_per_person"
    ] = None

    unknown_mask = ~(
        verified_mask
        | provisional_mask
        | free_expected_mask
        | closed_mask
    )

    unknown_names = (
        data.loc[unknown_mask, "name"]
        .astype(str)
        .tolist()
    )

    closed_names = (
        data.loc[closed_mask, "name"]
        .astype(str)
        .tolist()
    )

    prepared = data.loc[usable_mask].copy()

    prepared["actual_entry_fee_per_person"] = (
        prepared["actual_entry_fee_per_person"].astype(float)
    )

    # Internal selection cost prevents zero-cost
    # destinations from causing selection issues.
    # Actual fees remain unchanged.
    prepared["cost_per_person"] = (
        prepared["actual_entry_fee_per_person"]
        .clip(lower=MIN_SELECTION_COST)
    )

    fee_summary = {
        "total_destinations": int(len(data)),
        "usable_destinations": int(len(prepared)),

        "verified_fee_count": int(
            verified_mask.sum()
        ),

        "provisional_fee_count": int(
            provisional_mask.sum()
        ),

        "no_ticket_expected_count": int(
            free_expected_mask.sum()
        ),

        "closed_destination_count": int(
            closed_mask.sum()
        ),

        "unknown_fee_count": int(
            unknown_mask.sum()
        ),

        "missing_numeric_price_count": (
            missing_numeric_price_count
        ),

        "unknown_fee_destinations": unknown_names,
        "closed_destinations": closed_names,

        "no_ticket_expected_warning": (
            "Destinations marked no_ticket_expected are "
            "budgeted at zero, but free entry has not "
            "necessarily been independently verified."
        )
    }

    if prepared.empty:
        raise ValueError(
            "There are no destinations with usable fee information."
        )

    return prepared, fee_summary


# ==================================================
# SHARED SGNP GATE FEE
# ==================================================

def calculate_entry_cost_per_person(
    selected,
    all_destinations
):
    """
    Calculate selected destination entry fees.

    SGNP park gate fee is charged only once when
    Kanheri Caves or Tiger & Lion Safari is selected
    without the park itself being selected.
    """

    if selected.empty:
        return 0.0, 0.0

    selected_names = (
        selected["name"]
        .astype(str)
        .str.strip()
        .str.lower()
    )

    park_name_normalized = SGNP_PARK_NAME.lower()

    selected_contains_park = (
        selected_names.eq(
            park_name_normalized
        ).any()
    )

    selected_contains_sgnp_attraction = (
        selected_names.isin(
            SGNP_ATTRACTION_NAMES
        ).any()
    )

    attraction_fees = float(
        selected["actual_entry_fee_per_person"].sum()
    )

    shared_gate_fee = 0.0

    if (
        selected_contains_sgnp_attraction
        and not selected_contains_park
    ):

        park_rows = all_destinations[
            all_destinations["name"]
            .astype(str)
            .str.strip()
            .str.lower()
            .eq(park_name_normalized)
        ]

        if not park_rows.empty:

            park_fee = pd.to_numeric(
                park_rows.iloc[0][
                    "actual_entry_fee_per_person"
                ],
                errors="coerce"
            )

            if pd.notna(park_fee) and park_fee >= 0:
                shared_gate_fee = float(park_fee)

    total_entry_cost = (
        attraction_fees + shared_gate_fee
    )

    return (
        round(total_entry_cost, 2),
        round(shared_gate_fee, 2)
    )


# ==================================================
# TRANSPORT COSTS
# ==================================================

def calculate_transport_costs(
    road_distance_km,
    road_duration_minutes,
    group_size,
    last_mile_mode="auto",
    hybrid_route_result=None
):
    """
    Calculate complete trip transport estimates.

    Direct auto:
        Sum of separate itinerary-leg fares when
        hybrid leg information is available.

    Private vehicle:
        Continuous round-trip fuel and toll estimate.

    Train + last mile:
        Transport selected per itinerary leg according
        to the active transport strategy.
    """

    if group_size <= 0:
        raise ValueError(
            "Group size must be greater than zero."
        )

    road_options = calculate_road_transport_options(
        road_distance_km=road_distance_km,
        group_size=group_size,
        road_duration_minutes=road_duration_minutes
    )

    # ----------------------------------------------
    # 1. DIRECT AUTO
    # ----------------------------------------------

    direct_auto_option = {
        **road_options["direct_auto"],

        "available": True,

        "description": (
            "Estimated Mumbai meter-based auto fare "
            "for the complete road journey."
        )
    }

    if hybrid_route_result is not None:

        hybrid_legs = hybrid_route_result.get(
            "legs",
            []
        )

        direct_auto_legs = [
            leg["direct_auto"]["group_cost"]
            for leg in hybrid_legs
            if (
                leg.get("direct_auto", {}).get(
                    "group_cost"
                ) is not None
            )
        ]

        if (
            hybrid_legs
            and len(direct_auto_legs) == len(hybrid_legs)
        ):

            direct_auto_group_cost = round(
                sum(direct_auto_legs),
                2
            )

            direct_auto_option.update({
                "group_cost": direct_auto_group_cost,

                "per_person_cost": round(
                    direct_auto_group_cost / group_size,
                    2
                ),

                "pricing_basis": (
                    "Sum of separate point-to-point itinerary "
                    "leg fares; minimum fare may apply per leg."
                ),

                "description": (
                    "Estimated Mumbai meter-based auto fare "
                    "summed across all individual itinerary legs."
                )
            })

    # ----------------------------------------------
    # 2. TRAIN + LAST-MILE TRANSPORT
    # ----------------------------------------------

    train_auto_option = {
        "available": False,

        "group_cost": None,
        "per_person_cost": None,

        "last_mile_mode": last_mile_mode,

        "rail_connection_available": False,
        "rail_journey_used": False,

        "description": (
            "Hybrid train + last-mile transport estimate."
        ),

        "warning": (
            "No hybrid railway calculation was performed."
        )
    }

    if hybrid_route_result is not None:

        train_auto_option = {
            "available": True,

            "group_cost": hybrid_route_result[
                "total_group_cost"
            ],

            "per_person_cost": hybrid_route_result[
                "total_per_person_cost"
            ],

            "last_mile_mode": last_mile_mode,

            "description": (
                "Transport selected for each itinerary leg "
                "according to the active transport strategy "
                "(cheapest, prefer_train or direct_auto)."
            ),

            "strategy": hybrid_route_result["strategy"],

            "transport_strategy": hybrid_route_result.get(
                "transport_strategy"
            ),

            "legs": hybrid_route_result["legs"],

            "rail_connection_available": (
                hybrid_route_result.get(
                    "rail_connection_available",
                    False
                )
            ),

            "rail_journey_used": (
                hybrid_route_result.get(
                    "rail_journey_used",
                    False
                )
            ),

            "hybrid_transport_used": (
                hybrid_route_result.get(
                    "hybrid_transport_used",
                    False
                )
            ),

            "railway_fare_available": (
                hybrid_route_result.get(
                    "railway_fare_available",
                    False
                )
            ),

            "railway_fare_verified": (
                hybrid_route_result.get(
                    "railway_fare_verified",
                    False
                )
            ),

            "estimated_selected_leg_duration_minutes": (
                hybrid_route_result[
                    "estimated_selected_leg_duration_minutes"
                ]
            ),

            "warning": hybrid_route_result.get(
                "warning"
            ),

            "warnings": hybrid_route_result.get(
                "warnings",
                []
            )
        }

    # ----------------------------------------------
    # 3. RETURN TRANSPORT OPTIONS
    # ----------------------------------------------

    return {
        "direct_auto": direct_auto_option,

        "private_vehicle": {
            **road_options["private_vehicle"],

            "available": True,

            "description": (
                "Estimated fuel and toll allowance "
                "for the complete round trip."
            )
        },

        "train_auto": train_auto_option
    }


# ==================================================
# SELECTED TRANSPORT COST
# ==================================================

def get_selected_transport_cost(
    transport_costs,
    transport_mode
):
    """Return the group cost for the selected transport mode."""

    if transport_mode not in transport_costs:
        raise ValueError(
            f"Unsupported transport mode: {transport_mode}"
        )

    selected_option = transport_costs[transport_mode]

    if not selected_option.get("available"):
        raise ValueError(
            f"The selected transport option '{transport_mode}' "
            "is currently unavailable."
        )

    group_cost = selected_option.get("group_cost")

    if group_cost is None:
        raise ValueError(
            f"No group cost is available for '{transport_mode}'."
        )

    return float(group_cost)


# ==================================================
# HYBRID START-LOCATION NORMALIZATION
# ==================================================

def prepare_hybrid_route_inputs(
    road_route,
    route,
    start_location
):
    """
    Replace the internal start-node placeholder with
    the real start location for hybrid transport.

    The original road route and destination DataFrame
    are not modified.
    """

    start_node = route["start_node"]

    # Copy route legs.
    hybrid_route_legs = []

    for leg in road_route["legs"]:

        updated_leg = leg.copy()

        if updated_leg["from"] == start_node:
            updated_leg["from"] = start_location

        if updated_leg["to"] == start_node:
            updated_leg["to"] = start_location

        hybrid_route_legs.append(updated_leg)

    # Copy destination DataFrame.
    hybrid_destinations = (
        route["route_destinations"].copy()
    )

    start_mask = (
        hybrid_destinations["name"] == start_node
    )

    if not start_mask.any():
        raise ValueError(
            "The starting location was not found in "
            "the route destination coordinates."
        )

    if (
        hybrid_destinations["name"]
        .eq(start_location)
        .any()
    ):
        raise ValueError(
            "The starting location name conflicts with "
            "an existing destination name."
        )

    hybrid_destinations.loc[
        start_mask,
        "name"
    ] = start_location

    return (
        hybrid_route_legs,
        hybrid_destinations
    )


# ==================================================
# ROUTE BUILDING
# ==================================================

def build_route(
    selected,
    start_location,
    start_latitude,
    start_longitude
):
    """
    Build a road-based round-trip route using:

    1. Road distance matrix
    2. Minimum spanning tree
    3. TSP 2-approximation
    4. Round-trip route construction
    5. OSRM road routing
    """

    if selected.empty:
        raise ValueError(
            "No destinations were selected."
        )

    start_node = "__START_LOCATION__"

    while start_node in selected["name"].values:
        start_node += "_"

    start_data = {
        column: None
        for column in selected.columns
    }

    start_data.update({
        "name": start_node,
        "latitude": float(start_latitude),
        "longitude": float(start_longitude)
    })

    start_dataframe = pd.DataFrame(
        [start_data]
    )

    route_destinations = pd.concat(
        [
            selected.copy(),
            start_dataframe
        ],
        ignore_index=True
    )

    directed_matrix, distance_matrix = (
        get_road_distance_matrix(
            route_destinations
        )
    )

    mst = build_mst(
        distance_matrix
    )

    visit_order = tsp_2_approximation(
        mst,
        start_node=start_node
    )

    round_trip = create_round_trip(
        visit_order
    )

    algorithm_distance = calculate_route_distance(
        round_trip,
        distance_matrix
    )

    road_route = get_road_route(
        round_trip,
        route_destinations
    )

    # Convert the internal start node into the
    # human-readable location for API display.
    display_names = {
        start_node: start_location
    }

    display_visit_order = [
        display_names.get(name, name)
        for name in visit_order
    ]

    display_round_trip = [
        display_names.get(name, name)
        for name in round_trip
    ]

    display_route_legs = [
        {
            **leg,

            "from": display_names.get(
                leg["from"],
                leg["from"]
            ),

            "to": display_names.get(
                leg["to"],
                leg["to"]
            )
        }

        for leg in road_route["legs"]
    ]

    return {
        "start_node": start_node,

        "route_destinations": route_destinations,

        "directed_distance_matrix": directed_matrix,
        "distance_matrix": distance_matrix,

        "mst": mst,

        "visit_order": display_visit_order,
        "round_trip": display_round_trip,

        "route_legs": display_route_legs,

        "algorithm_distance": algorithm_distance,

        "road_route": road_route
    }


# ==================================================
# BUDGET-AWARE DESTINATION REMOVAL
# ==================================================

def choose_destination_to_remove(selected):
    """
    Choose a destination for removal when the complete
    trip exceeds the user's budget.

    Protects unique categories and favours destinations
    with stronger value relative to their entry fee.

    This is a heuristic, not a globally optimal solution.
    """

    if len(selected) <= 1:
        return None

    required_columns = {
        "category",
        "value_score",
        "actual_entry_fee_per_person"
    }

    missing_columns = (
        required_columns - set(selected.columns)
    )

    if missing_columns:
        raise ValueError(
            "Selected destinations are missing columns "
            f"required for budget optimisation: {sorted(missing_columns)}"
        )

    categories = (
        selected["category"]
        .fillna("other")
        .astype(str)
        .str.strip()
        .str.lower()
    )

    category_counts = categories.value_counts()

    candidates = []

    for index, row in selected.iterrows():

        category = (
            str(row["category"])
            .strip()
            .lower()
        )

        value = float(row["value_score"])

        actual_fee = float(
            row["actual_entry_fee_per_person"]
        )

        if category_counts.get(category, 0) == 1:
            diversity_factor = 1.25
        else:
            diversity_factor = 0.75

        retention_priority = (
            value
            / max(actual_fee, 10.0)
        ) * diversity_factor

        candidates.append(
            (retention_priority, index)
        )

    _, remove_index = min(
        candidates,
        key=lambda item: item[0]
    )

    return remove_index


# ==================================================
# MAIN TRIP PLANNER
# ==================================================

def generate_trip_plan(
    destinations: pd.DataFrame,
    budget_per_person: float,
    group_size: int,
    start_location: str,
    max_destinations: int = 6,
    start_latitude: float = None,
    start_longitude: float = None,
    transport_mode: str = "direct_auto",
    last_mile_mode: str = "auto",
    transport_strategy: str = "cheapest"
):
    """
    Generate a complete Mumbai group trip plan.

    Includes:
    - Destination fee validation
    - Destination scoring
    - Greedy destination selection
    - Route-aware budget checking
    - MST and TSP-inspired route ordering
    - OSRM road routing
    - Hybrid train + last-mile transport comparison
    - Group and per-person budget calculations

    transport_strategy only affects transport_mode="train_auto":
        cheapest:     choose the cheaper option per leg.
        prefer_train: use a usable train option on every leg.
        direct_auto:  skip railway comparison entirely.

    Food expenses are excluded.
    """

    # ----------------------------------------------
    # 1. VALIDATE INPUT
    # ----------------------------------------------

    if not isinstance(destinations, pd.DataFrame):
        raise ValueError(
            "Destinations must be provided as a pandas DataFrame."
        )

    if destinations.empty:
        raise ValueError(
            "No destinations are available."
        )

    if (
        not isinstance(group_size, int)
        or isinstance(group_size, bool)
        or group_size <= 0
    ):
        raise ValueError(
            "Group size must be a positive integer."
        )

    if budget_per_person <= 0:
        raise ValueError(
            "Budget must be greater than zero."
        )

    if max_destinations <= 0:
        raise ValueError(
            "Maximum destinations must be greater than zero."
        )

    if (
        not isinstance(start_location, str)
        or not start_location.strip()
    ):
        raise ValueError(
            "A valid starting location is required."
        )

    start_location = start_location.strip()

    if transport_mode not in SUPPORTED_TRANSPORT_MODES:
        raise ValueError(
            f"Invalid transport mode: {transport_mode}"
        )

    if last_mile_mode not in SUPPORTED_LAST_MILE_MODES:
        raise ValueError(
            "Last-mile mode must be either 'auto' or 'taxi'."
        )

    transport_strategy = str(
        transport_strategy
    ).strip().lower()

    if transport_strategy not in SUPPORTED_TRANSPORT_STRATEGIES:
        raise ValueError(
            "transport_strategy must be "
            "'cheapest', 'prefer_train', or 'direct_auto'."
        )

    if (
        start_latitude is None
        or start_longitude is None
    ):
        raise ValueError(
            "Starting coordinates are required."
        )

    try:
        start_latitude = float(start_latitude)
        start_longitude = float(start_longitude)

        budget_per_person = float(
            budget_per_person
        )

    except (TypeError, ValueError):
        raise ValueError(
            "Budget and starting coordinates must be numeric."
        )

    if (
        not -90 <= start_latitude <= 90
        or not -180 <= start_longitude <= 180
    ):
        raise ValueError(
            "Starting coordinates are invalid."
        )

    if budget_per_person <= 0:
        raise ValueError(
            "Budget must be greater than zero."
        )

    required_columns = {
        "name",
        "latitude",
        "longitude",
        "cost_per_person",
        "fee_status"
    }

    missing_columns = (
        required_columns - set(destinations.columns)
    )

    if missing_columns:
        raise ValueError(
            "Destination data is missing required columns: "
            f"{sorted(missing_columns)}"
        )

    # ----------------------------------------------
    # 2. PREPARE DESTINATION FEES
    # ----------------------------------------------

    prepared_destinations, fee_summary = (
        prepare_destination_fees(
            destinations
        )
    )

    # ----------------------------------------------
    # 3. VALIDATE DESTINATION COORDINATES
    # ----------------------------------------------

    for column in [
        "latitude",
        "longitude"
    ]:

        prepared_destinations[column] = pd.to_numeric(
            prepared_destinations[column],
            errors="coerce"
        )

    invalid_coordinates = (
        prepared_destinations[
            ["latitude", "longitude"]
        ].isnull().any(axis=1)
    )

    if invalid_coordinates.any():

        invalid_names = (
            prepared_destinations.loc[
                invalid_coordinates,
                "name"
            ].astype(str).tolist()
        )

        raise ValueError(
            "The following destinations have invalid coordinates: "
            f"{invalid_names}"
        )

    if (
        ~prepared_destinations["latitude"].between(-90, 90)
    ).any():
        raise ValueError(
            "One or more destinations have invalid latitude values."
        )

    if (
        ~prepared_destinations["longitude"].between(-180, 180)
    ).any():
        raise ValueError(
            "One or more destinations have invalid longitude values."
        )

    # ----------------------------------------------
    # 4. SCORE DESTINATIONS
    # ----------------------------------------------

    scored_destinations = score_destinations(
        prepared_destinations
    )

    # ----------------------------------------------
    # 5. GREEDY DESTINATION SELECTION
    # ----------------------------------------------

    selected = greedy_knapsack(
        scored_destinations,
        budget=budget_per_person,
        max_destinations=max_destinations,
        start_latitude=start_latitude,
        start_longitude=start_longitude
    )

    if selected.empty:
        raise ValueError(
            "No destinations could be selected within the budget."
        )

    selected = selected.copy()

    # Restore actual entry fees after selection.
    selected["cost_per_person"] = (
        selected["actual_entry_fee_per_person"]
    )

    # ----------------------------------------------
    # 6. ROUTE-AWARE BUDGET OPTIMISATION
    # ----------------------------------------------

    while not selected.empty:

        # Build route using the current selected destinations.
        route = build_route(
            selected=selected,
            start_location=start_location,
            start_latitude=start_latitude,
            start_longitude=start_longitude
        )

        road_route = route["road_route"]

        # Calculate entry fees, including the shared SGNP gate fee.
        (
            entry_cost_per_person,
            shared_sgnp_gate_fee_per_person
        ) = calculate_entry_cost_per_person(
            selected,
            prepared_destinations
        )

        # ------------------------------------------
        # 6A. HYBRID TRANSPORT
        # ------------------------------------------

        hybrid_route_result = None

        if transport_mode == "train_auto":

            (
                hybrid_route_legs,
                hybrid_destinations
            ) = prepare_hybrid_route_inputs(
                road_route=road_route,
                route=route,
                start_location=start_location
            )

            hybrid_route_result = calculate_hybrid_route(
                route_legs=hybrid_route_legs,
                destinations=hybrid_destinations,
                group_size=group_size,
                last_mile_mode=last_mile_mode,
                transport_strategy=transport_strategy
            )

        # ------------------------------------------
        # 6B. CALCULATE TRANSPORT COSTS
        # ------------------------------------------

        transport_costs = calculate_transport_costs(
            road_distance_km=road_route["distance_km"],

            road_duration_minutes=(
                road_route["duration_minutes"]
            ),

            group_size=group_size,

            last_mile_mode=last_mile_mode,

            hybrid_route_result=hybrid_route_result
        )

        # ------------------------------------------
        # 6C. SELECT TRANSPORT COST
        # ------------------------------------------

        selected_transport_group_cost = (
            get_selected_transport_cost(
                transport_costs,
                transport_mode
            )
        )

        selected_transport_per_person = (
            selected_transport_group_cost / group_size
        )

        # ------------------------------------------
        # 6D. CALCULATE COMPLETE TRIP COST
        # ------------------------------------------

        total_cost_per_person = (
            entry_cost_per_person
            + selected_transport_per_person
        )

        if total_cost_per_person <= budget_per_person:
            break

        # ------------------------------------------
        # 6E. REMOVE A DESTINATION IF OVER BUDGET
        # ------------------------------------------

        remove_index = choose_destination_to_remove(
            selected
        )

        if remove_index is None:
            selected = selected.iloc[0:0].copy()
            break

        selected = selected.drop(
            index=remove_index
        ).copy()

    # ----------------------------------------------
    # 7. CHECK FINAL SELECTION
    # ----------------------------------------------

    if selected.empty:
        raise ValueError(
            "Your budget is too low to cover transportation "
            "and destination entry fees. Try increasing your "
            "budget or selecting a less expensive transport option."
        )

    # ----------------------------------------------
    # 8. FINAL GROUP AND PER-PERSON COSTS
    # ----------------------------------------------

    entry_group_cost = (
        entry_cost_per_person * group_size
    )

    total_trip_group_cost = (
        entry_group_cost
        + selected_transport_group_cost
    )

    total_budget_group = (
        budget_per_person * group_size
    )

    remaining_group_budget = (
        total_budget_group - total_trip_group_cost
    )

    remaining_per_person = (
        remaining_group_budget / group_size
    )

    # ----------------------------------------------
    # 9. FEE WARNINGS
    # ----------------------------------------------

    fee_warnings = {
        "provisional_fees_used": (
            fee_summary["provisional_fee_count"] > 0
        ),

        "no_ticket_expected_is_not_verified_free": True,

        "unknown_fee_destinations_excluded": True,

        "closed_destinations_excluded": True
    }

    # ----------------------------------------------
    # 10. RAILWAY USAGE STATUS
    # ----------------------------------------------

    hybrid_option = transport_costs["train_auto"]

    hybrid_transport_used = (
        transport_mode == "train_auto"
        and hybrid_option.get("rail_journey_used", False)
    )

    railway_fare_available = (
        hybrid_transport_used
        and hybrid_option.get(
            "railway_fare_available",
            False
        )
    )

    railway_fare_verified = (
        hybrid_transport_used
        and hybrid_option.get(
            "railway_fare_verified",
            False
        )
    )

    rail_connection_available = (
        transport_mode == "train_auto"
        and hybrid_option.get(
            "rail_connection_available",
            False
        )
    )

    # ----------------------------------------------
    # 11. RAILWAY INFORMATION
    # ----------------------------------------------

    if transport_mode == "train_auto":

        railway_warning = hybrid_option.get(
            "warning"
        )

        if not railway_warning and not rail_connection_available:
            railway_warning = (
                "No usable railway connection was found "
                "for the selected itinerary legs. "
                "Direct auto was used where appropriate."
            )

    else:

        railway_warning = (
            "Railway costs were not included because "
            "the selected transport mode was not train_auto."
        )

    railway_information = {
        "station_metadata_available": True,

        "railway_network_available": True,

        "railway_distances_verified": False,

        "hybrid_option_available": (
            rail_connection_available
        ),

        "rail_connection_available": (
            rail_connection_available
        ),

        "railway_fare_available": (
            railway_fare_available
        ),

        "railway_fare_verified": (
            railway_fare_verified
        ),

        "hybrid_transport_used": (
            hybrid_transport_used
        ),

        "warning": railway_warning
    }

    # ----------------------------------------------
    # 12. RETURN COMPLETE TRIP PLAN
    # ----------------------------------------------

    return {
        "selected_destinations": selected,

        "visit_order": route["visit_order"],

        "round_trip": route["round_trip"],

        "route_legs": route["route_legs"],

        "distance_matrix": route["distance_matrix"],

        "directed_distance_matrix": (
            route["directed_distance_matrix"]
        ),

        "mst": route["mst"],

        "mst_distance_km": (
            get_mst_total_distance(
                route["mst"]
            )
        ),

        "algorithm_route_distance_km": (
            route["algorithm_distance"]
        ),

        "total_distance_km": (
            road_route["distance_km"]
        ),

        "duration_minutes": (
            road_route["duration_minutes"]
        ),

        "route_geometry": (
            road_route["geometry"]
        ),

        "budget_per_person": budget_per_person,

        "budget_group": total_budget_group,

        "group_size": group_size,

        "cost_per_person": entry_cost_per_person,

        "group_entry_cost": entry_group_cost,

        "shared_sgnp_gate_fee_per_person": (
            shared_sgnp_gate_fee_per_person
        ),

        "transport_mode": transport_mode,

        "last_mile_mode": last_mile_mode,

        "transport_strategy": transport_strategy,

        "transport_costs": transport_costs,

        "selected_transport_group_cost": (
            selected_transport_group_cost
        ),

        "selected_transport_per_person": (
            selected_transport_per_person
        ),

        "total_trip_group_cost": (
            total_trip_group_cost
        ),

        "total_trip_per_person": (
            total_cost_per_person
        ),

        "remaining_budget_group": (
            remaining_group_budget
        ),

        "remaining_budget_per_person": (
            remaining_per_person
        ),

        "fee_summary": fee_summary,

        "fee_warnings": fee_warnings,

        "food_included": False,

        "hybrid_transport": (
            hybrid_option
            if transport_mode == "train_auto"
            else None
        ),

        "railway_information": railway_information
    }