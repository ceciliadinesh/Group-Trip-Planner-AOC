
import math

from app.services.railway import (
    RailwayNetwork,
    plan_rail_connection
)

from app.services.routing import (
    get_road_route_between_coordinates
)

from app.services.transport import (
    estimate_auto_fare,
    estimate_taxi_fare,
    AUTO_PASSENGER_CAPACITY,
    TAXI_PASSENGER_CAPACITY
)


# ============================================================
# CONFIGURATION
# ============================================================

DEFAULT_MAX_STATION_DISTANCE_KM = 7.0

# Skip railway comparisons for short road journeys
# (only under the "cheapest" strategy).
MIN_RAIL_COMPARISON_DISTANCE_KM = 3.0

# A destination within 150 metres of a railway station
# is considered to be at that station.
STATION_ENDPOINT_MATCH_DISTANCE_KM = 0.15

SUPPORTED_LAST_MILE_MODES = {
    "auto",
    "taxi"
}

SUPPORTED_TRANSPORT_STRATEGIES = {
    "cheapest",
    "prefer_train",
    "direct_auto"
}


# ============================================================
# VALIDATION AND HELPERS
# ============================================================

def _vehicle_count(group_size, capacity):
    """Calculate the number of vehicles required."""

    if capacity < 1:
        raise ValueError("Vehicle capacity must be positive.")

    return math.ceil(group_size / capacity)


def _is_railway_unavailable_error(error):
    """Identify expected conditions where a railway option is unavailable."""

    message = str(error).lower()

    unavailable_conditions = (
        "no operating railway station found within",
        "nearest station is the same for both locations",
        "no connected railway route exists between",
        "no valid railway journey exists between",
        "the route does not contain a valid railway journey",
        "could not reconstruct the railway route",
        "no fare table is available",
        "could not calculate fare",
        "no nearby railway stations have usable road access routes",
    )

    return any(
        condition in message
        for condition in unavailable_conditions
    )


def _validate_positive_number(value, field_name, allow_zero=True):
    """Validate a finite, non-negative (or strictly positive) number."""

    try:
        number = float(value)
    except (TypeError, ValueError):
        raise ValueError(
            f"{field_name} must be a valid number."
        )

    if not math.isfinite(number):
        raise ValueError(
            f"{field_name} must be finite."
        )

    if allow_zero:
        if number < 0:
            raise ValueError(
                f"{field_name} cannot be negative."
            )
    elif number <= 0:
        raise ValueError(
            f"{field_name} must be greater than zero."
        )

    return number


def _validate_finite_number(value, field_name):
    """Validate a finite number that is allowed to be negative."""

    try:
        number = float(value)
    except (TypeError, ValueError):
        raise ValueError(
            f"{field_name} must be a valid number."
        )

    if not math.isfinite(number):
        raise ValueError(
            f"{field_name} must be finite."
        )

    return number


def _get_coordinates(destinations):
    """Create a validated coordinate lookup from the destination DataFrame."""

    required_columns = {
        "name",
        "latitude",
        "longitude"
    }

    if not required_columns.issubset(destinations.columns):
        raise ValueError(
            "Destination data must contain name, latitude "
            "and longitude columns."
        )

    if destinations["name"].duplicated().any():
        raise ValueError(
            "Destination names must be unique."
        )

    if destinations[
        ["latitude", "longitude"]
    ].isnull().any().any():
        raise ValueError(
            "Some destinations have missing coordinates."
        )

    coordinate_lookup = {}

    for _, row in destinations.iterrows():

        name = str(row["name"]).strip()

        if not name:
            raise ValueError(
                "Destination names cannot be empty."
            )

        latitude = _validate_finite_number(
            row["latitude"],
            f"Latitude for {name}"
        )

        longitude = _validate_finite_number(
            row["longitude"],
            f"Longitude for {name}"
        )

        if not -90 <= latitude <= 90:
            raise ValueError(
                f"Invalid latitude for {name}."
            )

        if not -180 <= longitude <= 180:
            raise ValueError(
                f"Invalid longitude for {name}."
            )

        coordinate_lookup[name] = {
            "latitude": latitude,
            "longitude": longitude
        }

    return coordinate_lookup


def _get_location_coordinates(name, coordinate_lookup):
    """Retrieve coordinates for a route location."""

    if name not in coordinate_lookup:
        raise ValueError(
            f"Coordinates not found for location: {name}"
        )

    location = coordinate_lookup[name]

    return (
        location["latitude"],
        location["longitude"]
    )


def _is_railway_station_location(
    location_name,
    coordinates,
    network
):
    """
    Check whether a location is a railway station.

    First checks the location name, then checks whether
    its coordinates are within 150 metres of a station.
    """

    if location_name:
        normalized_name = " ".join(
            location_name.lower().replace("_", " ").split()
        )

        if (
            "railway station" in normalized_name
            or "rail station" in normalized_name
            or "train station" in normalized_name
        ):
            return True

    if coordinates is None or network is None:
        return False

    latitude, longitude = coordinates

    earth_radius_km = 6371.0

    lat1 = math.radians(latitude)
    lon1 = math.radians(longitude)

    for station in network.stations.values():

        station_latitude = station.get("latitude")
        station_longitude = station.get("longitude")

        if (
            station_latitude is None
            or station_longitude is None
        ):
            continue

        lat2 = math.radians(station_latitude)
        lon2 = math.radians(station_longitude)

        dlat = lat2 - lat1
        dlon = lon2 - lon1

        a = (
            math.sin(dlat / 2) ** 2
            + math.cos(lat1)
            * math.cos(lat2)
            * math.sin(dlon / 2) ** 2
        )

        distance = (
            2 * earth_radius_km * math.asin(math.sqrt(a))
        )

        if distance <= STATION_ENDPOINT_MATCH_DISTANCE_KM:
            return True

    return False


# ============================================================
# DIRECT AUTO TRANSPORT
# ============================================================

def _calculate_direct_auto(distance_km, group_size):
    """Calculate the direct-auto fare for one route leg."""

    distance_km = _validate_positive_number(
        distance_km,
        "Direct auto distance"
    )

    vehicles = _vehicle_count(
        group_size,
        AUTO_PASSENGER_CAPACITY
    )

    fare_per_vehicle = _validate_positive_number(
        estimate_auto_fare(distance_km),
        "Estimated auto fare"
    )

    group_cost = fare_per_vehicle * vehicles

    return {
        "group_cost": round(group_cost, 2),

        "per_person_cost": round(
            group_cost / group_size,
            2
        ),

        "vehicles_required": vehicles,

        "distance_km": round(distance_km, 2),

        "fare_basis": "Estimated Mumbai auto meter fare"
    }


# ============================================================
# FIRST-MILE AND LAST-MILE TRANSPORT
# ============================================================

def _calculate_last_mile_cost(
    access_distance_km,
    access_duration_minutes,
    egress_distance_km,
    egress_duration_minutes,
    group_size,
    last_mile_mode
):
    """Calculate first-mile and last-mile group transport costs."""

    access_distance_km = _validate_positive_number(
        access_distance_km,
        "First-mile distance"
    )

    access_duration_minutes = _validate_positive_number(
        access_duration_minutes,
        "First-mile duration"
    )

    egress_distance_km = _validate_positive_number(
        egress_distance_km,
        "Last-mile distance"
    )

    egress_duration_minutes = _validate_positive_number(
        egress_duration_minutes,
        "Last-mile duration"
    )

    if last_mile_mode == "auto":

        vehicles = _vehicle_count(
            group_size,
            AUTO_PASSENGER_CAPACITY
        )

        access_fare = estimate_auto_fare(
            access_distance_km
        )

        egress_fare = estimate_auto_fare(
            egress_distance_km
        )

    elif last_mile_mode == "taxi":

        vehicles = _vehicle_count(
            group_size,
            TAXI_PASSENGER_CAPACITY
        )

        access_fare = estimate_taxi_fare(
            access_distance_km,
            access_duration_minutes
        )

        egress_fare = estimate_taxi_fare(
            egress_distance_km,
            egress_duration_minutes
        )

    else:
        raise ValueError(
            f"Unsupported last-mile mode: {last_mile_mode}"
        )

    access_fare = _validate_positive_number(
        access_fare,
        "First-mile fare"
    )

    egress_fare = _validate_positive_number(
        egress_fare,
        "Last-mile fare"
    )

    access_group_cost = access_fare * vehicles
    egress_group_cost = egress_fare * vehicles

    total_cost = (
        access_group_cost + egress_group_cost
    )

    return {
        "mode": last_mile_mode,

        "group_cost": round(total_cost, 2),

        "per_person_cost": round(
            total_cost / group_size,
            2
        ),

        "vehicles_required": vehicles,

        "first_mile": {
            "distance_km": round(
                access_distance_km, 2
            ),
            "duration_minutes": round(
                access_duration_minutes, 2
            ),
            "group_cost": round(
                access_group_cost, 2
            )
        },

        "last_mile": {
            "distance_km": round(
                egress_distance_km, 2
            ),
            "duration_minutes": round(
                egress_duration_minutes, 2
            ),
            "group_cost": round(
                egress_group_cost, 2
            )
        },

        "fare_basis": (
            "Estimated Mumbai auto meter fare"
            if last_mile_mode == "auto"
            else (
                "Estimated distance and time taxi fare; "
                "not a live app quote"
            )
        )
    }


# ============================================================
# ROAD ACCESS ROUTE
# ============================================================

def _get_access_route(
    start_latitude,
    start_longitude,
    end_latitude,
    end_longitude
):
    """Get an OSRM road route between two coordinates."""

    route = get_road_route_between_coordinates(
        start_latitude,
        start_longitude,
        end_latitude,
        end_longitude
    )

    if not route:
        return None

    if (
        "distance_km" not in route
        or "duration_minutes" not in route
    ):
        raise ValueError(
            "Road access route is missing distance or duration."
        )

    distance = _validate_positive_number(
        route["distance_km"],
        "Road access distance"
    )

    duration = _validate_positive_number(
        route["duration_minutes"],
        "Road access duration"
    )

    return {
        "distance_km": distance,
        "duration_minutes": duration
    }


# ============================================================
# RAILWAY OPTION
# ============================================================

def _calculate_rail_option(
    start_name,
    end_name,
    start_coordinates,
    end_coordinates,
    group_size,
    network,
    last_mile_mode,
    road_route_provider
):
    """Calculate train plus first-mile and last-mile transport."""

    start_latitude, start_longitude = start_coordinates
    end_latitude, end_longitude = end_coordinates

    # --------------------------------------------------------
    # 1. PLAN RAILWAY CONNECTION USING ROAD ACCESS
    # --------------------------------------------------------

    try:
        rail = plan_rail_connection(
            start_latitude=start_latitude,
            start_longitude=start_longitude,
            end_latitude=end_latitude,
            end_longitude=end_longitude,
            passengers=group_size,
            network=network,
            journeys=1,
            max_station_distance_km=(
                DEFAULT_MAX_STATION_DISTANCE_KM
            ),
            road_route_provider=road_route_provider
        )

    except ValueError as error:

        if _is_railway_unavailable_error(error):
            return None

        raise

    if not rail or not rail.get("available"):
        return None

    # --------------------------------------------------------
    # 2. SELECTED RAILWAY STATIONS
    # --------------------------------------------------------

    start_station = rail.get(
        "origin_station_details"
    )

    end_station = rail.get(
        "destination_station_details"
    )

    if not start_station or not end_station:
        raise ValueError(
            "Railway planner did not return selected station details."
        )

    if start_station["id"] == end_station["id"]:
        return None

    # --------------------------------------------------------
    # 3. REUSE FIRST-MILE AND LAST-MILE ROAD ROUTES
    # --------------------------------------------------------

    access = rail.get("first_mile_road_route")
    egress = rail.get("last_mile_road_route")

    if access is None or egress is None:
        return None

    # --------------------------------------------------------
    # 4. FIRST-MILE AND LAST-MILE FARES
    # --------------------------------------------------------

    last_mile = _calculate_last_mile_cost(
        access_distance_km=access["distance_km"],
        access_duration_minutes=access["duration_minutes"],
        egress_distance_km=egress["distance_km"],
        egress_duration_minutes=egress["duration_minutes"],
        group_size=group_size,
        last_mile_mode=last_mile_mode
    )

    # --------------------------------------------------------
    # 5. RAILWAY FARE AND TOTAL COST
    # --------------------------------------------------------

    railway_group_cost = _validate_positive_number(
        rail.get("group_fare"),
        "Railway group fare"
    )

    total_group_cost = (
        railway_group_cost
        + last_mile["group_cost"]
    )

    railway_duration = _validate_positive_number(
        rail.get("total_journey_duration_minutes"),
        "Railway journey duration"
    )

    total_duration = (
        access["duration_minutes"]
        + railway_duration
        + egress["duration_minutes"]
    )

    # --------------------------------------------------------
    # 6. FARE VERIFICATION
    # --------------------------------------------------------

    fare_details = rail.get("fare_details", [])

    railway_fare_verified = (
        bool(fare_details)
        and all(
            detail.get("fare_confidence") == "verified"
            for detail in fare_details
        )
    )

    warnings = list(
        rail.get("warnings", [])
    )

    if not railway_fare_verified:
        warnings.append(
            "Railway fare is estimated or not fully verified. "
            "Check the actual ticket fare before travelling."
        )

    warnings = list(dict.fromkeys(warnings))

    # --------------------------------------------------------
    # 7. RETURN RAIL OPTION
    # --------------------------------------------------------

    return {
        "available": True,

        "selected_mode": "train_auto",

        "origin": start_name,
        "destination": end_name,

        "origin_station": rail["origin_station"],
        "destination_station": rail["destination_station"],

        "stations": rail["stations"],
        "lines": rail["lines"],

        "rail_distance_km": rail["rail_distance_km"],

        "rail_duration_minutes": (
            rail["rail_duration_minutes"]
        ),

        "interchange_duration_minutes": (
            rail["interchange_duration_minutes"]
        ),

        "origin_station_access_straight_line_km": (
            rail["origin_station_access_straight_line_km"]
        ),

        "destination_station_access_straight_line_km": (
            rail["destination_station_access_straight_line_km"]
        ),

        "origin_station_access_road_km": (
            rail["origin_station_access_road_km"]
        ),

        "destination_station_access_road_km": (
            rail["destination_station_access_road_km"]
        ),

        "railway_group_cost": round(
            railway_group_cost, 2
        ),

        "railway_per_person_cost": round(
            rail["fare_per_person_one_way"], 2
        ),

        "railway_fare_verified": (
            railway_fare_verified
        ),

        "fare_details": fare_details,

        "first_mile": last_mile["first_mile"],

        "last_mile": last_mile["last_mile"],

        "last_mile_transport": last_mile,

        "last_mile_mode": last_mile_mode,

        "total_group_cost": round(
            total_group_cost, 2
        ),

        "total_per_person_cost": round(
            total_group_cost / group_size, 2
        ),

        "duration_minutes": round(
            total_duration, 2
        ),

        "data_version": rail.get("data_version"),

        "data_built_at": rail.get("data_built_at"),

        "warnings": warnings,

        "notice": rail.get("notice")
    }


# ============================================================
# MAIN HYBRID TRANSPORT PLANNER
# ============================================================

def calculate_hybrid_route(
    route_legs,
    destinations,
    group_size,
    last_mile_mode="auto",
    transport_strategy="cheapest"
):
    """
    Plan transport for each itinerary leg.

    Strategies:
        cheapest:
            Pick the lower-cost option (direct auto or
            train + last mile).

            Skip railway comparisons when:
            - The road journey is shorter than 3 km.
            - The destination is already at a railway station.

        prefer_train:
            Use train + last mile on every leg where a
            usable railway connection exists, even if it
            costs more. Falls back to direct auto otherwise.

        direct_auto:
            Skip all railway comparisons.

    Station selection uses actual OSRM road-access distances.
    Road access routes are cached and reused within this
    planning request.
    """

    # --------------------------------------------------------
    # 1. VALIDATE INPUT
    # --------------------------------------------------------

    if (
        not isinstance(group_size, int)
        or isinstance(group_size, bool)
        or group_size < 1
    ):
        raise ValueError(
            "Group size must be a positive integer."
        )

    if not route_legs:
        raise ValueError(
            "No road-route legs were provided."
        )

    last_mile_mode = str(
        last_mile_mode
    ).strip().lower()

    if last_mile_mode not in SUPPORTED_LAST_MILE_MODES:
        raise ValueError(
            "last_mile_mode must be either 'auto' or 'taxi'."
        )

    transport_strategy = str(
        transport_strategy
    ).strip().lower()

    if transport_strategy not in SUPPORTED_TRANSPORT_STRATEGIES:
        raise ValueError(
            "transport_strategy must be "
            "'cheapest', 'prefer_train', or 'direct_auto'."
        )

    coordinate_lookup = _get_coordinates(
        destinations
    )

    for road_leg in route_legs:

        if (
            "from" not in road_leg
            or "to" not in road_leg
        ):
            raise ValueError(
                "Every route leg must contain 'from' and 'to'."
            )

        if "distance_km" not in road_leg:
            raise ValueError(
                "Every road leg must contain distance_km."
            )

        _get_location_coordinates(
            road_leg["from"],
            coordinate_lookup
        )

        _get_location_coordinates(
            road_leg["to"],
            coordinate_lookup
        )

    # Load railway data once per planning request.
    network = RailwayNetwork()

    # --------------------------------------------------------
    # 2. CREATE SHARED ROAD-ACCESS CACHE
    # --------------------------------------------------------

    road_access_cache = {}

    def cached_access_route(
        start_latitude,
        start_longitude,
        end_latitude,
        end_longitude
    ):
        """
        Get a road route and reuse previously calculated routes.

        Coordinates are rounded to six decimal places
        for cache lookup.
        """

        cache_key = (
            round(float(start_latitude), 6),
            round(float(start_longitude), 6),
            round(float(end_latitude), 6),
            round(float(end_longitude), 6)
        )

        if cache_key not in road_access_cache:
            road_access_cache[cache_key] = _get_access_route(
                start_latitude,
                start_longitude,
                end_latitude,
                end_longitude
            )

        return road_access_cache[cache_key]

    # --------------------------------------------------------
    # 3. INITIALIZE TOTALS
    # --------------------------------------------------------

    planned_legs = []

    total_group_cost = 0.0
    total_duration = 0.0

    rail_connection_available = False
    rail_journey_used = False

    railway_fare_available = False
    railway_fare_verified = True

    warnings = []

    # --------------------------------------------------------
    # 4. PROCESS EACH ROAD LEG
    # --------------------------------------------------------

    for road_leg in route_legs:

        start_name = road_leg["from"]
        end_name = road_leg["to"]

        road_distance = _validate_positive_number(
            road_leg["distance_km"],
            "Road distance"
        )

        road_duration = _validate_positive_number(
            road_leg.get("duration_minutes", 0),
            "Road duration"
        )

        # ----------------------------------------------------
        # 4A. DIRECT AUTO OPTION
        # ----------------------------------------------------

        direct_auto = _calculate_direct_auto(
            distance_km=road_distance,
            group_size=group_size
        )

        # ----------------------------------------------------
        # 4B. LOCATION COORDINATES
        # ----------------------------------------------------

        start_coordinates = _get_location_coordinates(
            start_name,
            coordinate_lookup
        )

        end_coordinates = _get_location_coordinates(
            end_name,
            coordinate_lookup
        )

        # ----------------------------------------------------
        # 4C. RAILWAY OPTION
        # ----------------------------------------------------

        destination_is_station = (
    _is_railway_station_location(
        end_name,
        end_coordinates,
        network
    )
)

        rail_comparison_skipped = (
            transport_strategy == "direct_auto"
            or (
                transport_strategy == "cheapest"
                and (
                    road_distance < MIN_RAIL_COMPARISON_DISTANCE_KM
                    or destination_is_station
                )
            )
        )

        rail_option = None

        if not rail_comparison_skipped:

            rail_option = _calculate_rail_option(
                start_name=start_name,
                end_name=end_name,
                start_coordinates=start_coordinates,
                end_coordinates=end_coordinates,
                group_size=group_size,
                network=network,
                last_mile_mode=last_mile_mode,
                road_route_provider=cached_access_route
            )

        if rail_option is not None:
            rail_connection_available = True

        # ----------------------------------------------------
        # 4D. SELECT TRANSPORT OPTION
        # ----------------------------------------------------

        leg_warnings = []

        use_train = (
            rail_option is not None
            and (
                transport_strategy == "prefer_train"
                or (
                    transport_strategy == "cheapest"
                    and rail_option["total_group_cost"]
                    < direct_auto["group_cost"]
                )
            )
        )

        if use_train:

            selected_mode = "train_auto"

            selected_group_cost = (
                rail_option["total_group_cost"]
            )

            selected_duration = (
                rail_option["duration_minutes"]
            )

            rail_journey_used = True
            railway_fare_available = True

            if not rail_option["railway_fare_verified"]:
                railway_fare_verified = False

            leg_warnings = list(
                rail_option["warnings"]
            )

            if (
                transport_strategy == "prefer_train"
                and rail_option["total_group_cost"]
                > direct_auto["group_cost"]
            ):
                leg_warnings.append(
                    "Train was selected because the "
                    "prefer_train strategy is active, "
                    "although it costs more than direct auto."
                )

        else:

            selected_mode = "direct_auto"

            selected_group_cost = (
                direct_auto["group_cost"]
            )

            selected_duration = road_duration

            if transport_strategy == "direct_auto":

                leg_warnings.append(
                    "Direct auto was selected because "
                    "the direct_auto strategy is active."
                )

            elif rail_comparison_skipped:

                if destination_is_station:

                    leg_warnings.append(
                        "Rail comparison was skipped because "
                        "the destination is already at a "
                        "railway station. Direct auto was selected."
                    )

                else:

                    leg_warnings.append(
                        "Rail comparison was skipped because "
                        "the road journey is shorter than "
                        f"{MIN_RAIL_COMPARISON_DISTANCE_KM:.1f} km. "
                        "Direct auto was selected."
                    )

            elif rail_option is None:

                leg_warnings.append(
                    "No usable railway connection was found "
                    "for this leg. Direct auto was selected."
                )

            elif transport_strategy == "cheapest":

                leg_warnings.append(
                    "Train plus last-mile transport was not "
                    "cheaper than direct auto. Direct auto "
                    "was selected."
                )

        # ----------------------------------------------------
        # 4E. SAVE LEG RESULT
        # ----------------------------------------------------

        leg_result = {
            "leg_number": road_leg.get(
                "leg_number",
                len(planned_legs) + 1
            ),

            "from": start_name,

            "to": end_name,

            "road_distance_km": round(
                road_distance, 2
            ),

            "road_duration_minutes": round(
                road_duration, 2
            ),

            "direct_auto": direct_auto,

            "train_auto": rail_option,

            "selected_mode": selected_mode,

            "selected_group_cost": round(
                selected_group_cost, 2
            ),

            "selected_per_person_cost": round(
                selected_group_cost / group_size,
                2
            ),

            "selected_duration_minutes": round(
                selected_duration, 2
            ),

            "rail_connection_available": (
                rail_option is not None
            ),

            "rail_comparison_skipped": (
                rail_comparison_skipped
            ),

            "rail_journey_used": (
                selected_mode == "train_auto"
            ),

            "warnings": leg_warnings
        }

        planned_legs.append(leg_result)

        total_group_cost += selected_group_cost
        total_duration += selected_duration

        warnings.extend(leg_warnings)

    # --------------------------------------------------------
    # 5. DETERMINE FINAL STRATEGY
    # --------------------------------------------------------

    if rail_journey_used:

        strategy = (
            "Hybrid Train + "
            + last_mile_mode.title()
        )

    else:

        strategy = "Direct Auto"

    if not rail_journey_used:
        railway_fare_available = False
        railway_fare_verified = False

    warnings = list(dict.fromkeys(warnings))

    # --------------------------------------------------------
    # 6. RETURN RESULT
    # --------------------------------------------------------

    return {
        "available": True,

        "strategy": strategy,
        "transport_strategy": transport_strategy,

        "group_size": group_size,

        "total_group_cost": round(
            total_group_cost, 2
        ),

        "total_per_person_cost": round(
            total_group_cost / group_size, 2
        ),

        "estimated_selected_leg_duration_minutes": round(
            total_duration, 2
        ),

        "legs": planned_legs,

        "rail_connection_available": (
            rail_connection_available
        ),

        "rail_journey_used": (
            rail_journey_used
        ),

        "hybrid_transport_used": (
            rail_journey_used
        ),

        "railway_fare_available": (
            railway_fare_available
        ),

        "railway_fare_verified": (
            railway_fare_verified
        ),

        "last_mile_mode": last_mile_mode,

        "warnings": warnings,

        "warning": (
            " | ".join(warnings)
            if warnings
            else None
        )
    }
