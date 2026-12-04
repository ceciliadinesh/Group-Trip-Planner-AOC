
import math


# ==================================================
# CONFIGURABLE ESTIMATED FARE ASSUMPTIONS
# ==================================================

AUTO_MINIMUM_FARE = 27.00
AUTO_MINIMUM_DISTANCE_KM = 1.50
AUTO_PER_KM_AFTER_MINIMUM = 18.22

TAXI_BASE_FARE = 50.00
TAXI_PER_KM = 18.00
TAXI_PER_MINUTE = 1.50
TAXI_MINIMUM_FARE = 80.00

FUEL_PRICE_PER_LITRE = 105.00
VEHICLE_MILEAGE_KM_PER_LITRE = 15.00
TOLL_ALLOWANCE_PER_KM = 1.50

AUTO_PASSENGER_CAPACITY = 3
TAXI_PASSENGER_CAPACITY = 4
PRIVATE_CAR_CAPACITY = 4


# ==================================================
# VEHICLE COUNT
# ==================================================

def _vehicle_count(group_size, capacity):

    if group_size < 1:
        raise ValueError(
            "Group size must be at least 1."
        )

    return math.ceil(group_size / capacity)


# ==================================================
# AUTO FARE
# ==================================================

def estimate_auto_fare(distance_km):

    if distance_km < 0:
        raise ValueError(
            "Distance cannot be negative."
        )

    if distance_km == 0:
        return 0.0

    if distance_km <= AUTO_MINIMUM_DISTANCE_KM:
        fare = AUTO_MINIMUM_FARE

    else:

        extra_distance = (
            distance_km - AUTO_MINIMUM_DISTANCE_KM
        )

        fare = (
            AUTO_MINIMUM_FARE
            + extra_distance * AUTO_PER_KM_AFTER_MINIMUM
        )

    return round(fare, 2)


# ==================================================
# TAXI FARE
# ==================================================

def estimate_taxi_fare(
    distance_km,
    duration_minutes=0,
    surge_multiplier=1.0
):

    if distance_km < 0 or duration_minutes < 0:
        raise ValueError(
            "Distance and duration cannot be negative."
        )

    if surge_multiplier < 1:
        raise ValueError(
            "Surge multiplier cannot be below 1."
        )

    if distance_km == 0:
        return 0.0

    fare = (
        TAXI_BASE_FARE
        + distance_km * TAXI_PER_KM
        + duration_minutes * TAXI_PER_MINUTE
    )

    fare = max(
        fare,
        TAXI_MINIMUM_FARE
    )

    return round(
        fare * surge_multiplier,
        2
    )


# ==================================================
# PRIVATE VEHICLE COST
# ==================================================

def estimate_private_vehicle_cost(distance_km):

    if distance_km < 0:
        raise ValueError(
            "Distance cannot be negative."
        )

    fuel_litres = (
        distance_km / VEHICLE_MILEAGE_KM_PER_LITRE
    )

    fuel_cost = (
        fuel_litres * FUEL_PRICE_PER_LITRE
    )

    toll_cost = (
        distance_km * TOLL_ALLOWANCE_PER_KM
    )

    return {
        "fuel_litres": round(fuel_litres, 2),
        "fuel_cost": round(fuel_cost, 2),
        "toll_cost": round(toll_cost, 2),
        "total_cost": round(
            fuel_cost + toll_cost,
            2
        )
    }


# ==================================================
# FARE CALCULATION PER ROUTE LEG
# ==================================================

def calculate_leg_transport_costs(
    route_legs,
    group_size,
    last_mile_mode="auto"
):
    """
    Calculate road transport fares separately for
    every actual itinerary leg.

    Examples:

    One-way:
        Start -> Destination 1
        Destination 1 -> Destination 2
        Destination 2 -> Destination 3

    Round-trip:
        Start -> Destination 1
        Destination 1 -> Destination 2
        Destination 2 -> Destination 3
        Destination 3 -> Start

    Each leg receives its own minimum fare calculation.
    """

    if not isinstance(route_legs, list):
        raise ValueError(
            "Route legs must be provided as a list."
        )

    if group_size < 1:
        raise ValueError(
            "Group size must be at least 1."
        )

    if last_mile_mode not in {"auto", "taxi"}:
        raise ValueError(
            "Last-mile mode must be auto or taxi."
        )

    auto_vehicles = _vehicle_count(
        group_size,
        AUTO_PASSENGER_CAPACITY
    )

    taxi_vehicles = _vehicle_count(
        group_size,
        TAXI_PASSENGER_CAPACITY
    )

    leg_results = []

    auto_group_total = 0.0
    taxi_group_total = 0.0

    total_distance = 0.0
    total_duration = 0.0

    for index, leg in enumerate(route_legs):

        distance = float(
            leg.get("distance_km", 0)
        )

        duration = float(
            leg.get("duration_minutes", 0)
        )

        if distance < 0 or duration < 0:
            raise ValueError(
                "Route leg distance and duration cannot be negative."
            )

        auto_fare = estimate_auto_fare(
            distance
        )

        taxi_fare = estimate_taxi_fare(
            distance,
            duration
        )

        auto_group_cost = (
            auto_fare * auto_vehicles
        )

        taxi_group_cost = (
            taxi_fare * taxi_vehicles
        )

        auto_group_total += auto_group_cost
        taxi_group_total += taxi_group_cost

        total_distance += distance
        total_duration += duration

        leg_results.append({
            "leg_number": index + 1,

            "from": leg.get("from"),
            "to": leg.get("to"),

            "distance_km": round(distance, 2),

            "duration_minutes": round(
                duration,
                2
            ),

            "direct_auto": {
                "fare_per_vehicle": round(
                    auto_fare,
                    2
                ),

                "vehicles_required": auto_vehicles,

                "group_cost": round(
                    auto_group_cost,
                    2
                )
            },

            "taxi": {
                "fare_per_vehicle": round(
                    taxi_fare,
                    2
                ),

                "vehicles_required": taxi_vehicles,

                "group_cost": round(
                    taxi_group_cost,
                    2
                )
            }
        })

    return {
        "legs": leg_results,

        "total_legs": len(leg_results),

        "total_distance_km": round(
            total_distance,
            2
        ),

        "total_duration_minutes": round(
            total_duration,
            2
        ),

        "direct_auto": {
            "group_cost": round(
                auto_group_total,
                2
            ),

            "per_person_cost": round(
                auto_group_total / group_size,
                2
            ),

            "vehicles_required": auto_vehicles
        },

        "taxi": {
            "group_cost": round(
                taxi_group_total,
                2
            ),

            "per_person_cost": round(
                taxi_group_total / group_size,
                2
            ),

            "vehicles_required": taxi_vehicles
        }
    }


# ==================================================
# COMPLETE ROAD TRANSPORT OPTIONS
# ==================================================

def calculate_road_transport_options(
    road_distance_km,
    group_size,
    road_duration_minutes=0,
    last_mile_distance_km=0,
    last_mile_duration_minutes=0
):

    if road_distance_km < 0 or last_mile_distance_km < 0:
        raise ValueError(
            "Distances cannot be negative."
        )

    if group_size < 1:
        raise ValueError(
            "Group size must be at least 1."
        )

    if (
        road_duration_minutes < 0
        or last_mile_duration_minutes < 0
    ):
        raise ValueError(
            "Durations cannot be negative."
        )

    # DIRECT AUTO

    auto_vehicles = _vehicle_count(
        group_size,
        AUTO_PASSENGER_CAPACITY
    )

    auto_fare = estimate_auto_fare(
        road_distance_km
    )

    direct_auto_group_cost = (
        auto_fare * auto_vehicles
    )

    # DIRECT TAXI

    taxi_vehicles = _vehicle_count(
        group_size,
        TAXI_PASSENGER_CAPACITY
    )

    taxi_fare = estimate_taxi_fare(
        road_distance_km,
        road_duration_minutes
    )

    direct_taxi_group_cost = (
        taxi_fare * taxi_vehicles
    )

    # PRIVATE VEHICLE

    private_vehicles = _vehicle_count(
        group_size,
        PRIVATE_CAR_CAPACITY
    )

    private_cost = estimate_private_vehicle_cost(
        road_distance_km
    )

    private_group_cost = (
        private_cost["total_cost"] * private_vehicles
    )

    # TRAIN + AUTO

    last_mile_auto_vehicles = _vehicle_count(
        group_size,
        AUTO_PASSENGER_CAPACITY
    )

    last_mile_auto_fare = estimate_auto_fare(
        last_mile_distance_km
    )

    train_auto_group_cost = (
        last_mile_auto_fare
        * last_mile_auto_vehicles
    )

    # TRAIN + TAXI

    last_mile_taxi_vehicles = _vehicle_count(
        group_size,
        TAXI_PASSENGER_CAPACITY
    )

    last_mile_taxi_fare = estimate_taxi_fare(
        last_mile_distance_km,
        last_mile_duration_minutes
    )

    train_taxi_group_cost = (
        last_mile_taxi_fare
        * last_mile_taxi_vehicles
    )

    return {
        "direct_auto": {
            "group_cost": round(
                direct_auto_group_cost,
                2
            ),

            "per_person_cost": round(
                direct_auto_group_cost / group_size,
                2
            ),

            "vehicles_required": auto_vehicles,

            "distance_km": round(
                road_distance_km,
                2
            ),

            "fare_basis": (
                "Estimated Mumbai auto meter fare"
            )
        },

        "direct_taxi": {
            "group_cost": round(
                direct_taxi_group_cost,
                2
            ),

            "per_person_cost": round(
                direct_taxi_group_cost / group_size,
                2
            ),

            "vehicles_required": taxi_vehicles,

            "distance_km": round(
                road_distance_km,
                2
            ),

            "fare_basis": (
                "Distance and time estimate; not a live app quote"
            )
        },

        "private_vehicle": {
            "group_cost": round(
                private_group_cost,
                2
            ),

            "per_person_cost": round(
                private_group_cost / group_size,
                2
            ),

            "vehicles_required": private_vehicles,

            "fuel_cost": round(
                private_cost["fuel_cost"]
                * private_vehicles,
                2
            ),

            "toll_cost": round(
                private_cost["toll_cost"]
                * private_vehicles,
                2
            ),

            "distance_km": round(
                road_distance_km,
                2
            ),

            "fare_basis": (
                "Estimated fuel and toll allowance"
            )
        },

        "train_auto_last_mile": {
            "group_cost": round(
                train_auto_group_cost,
                2
            ),

            "per_person_cost": round(
                train_auto_group_cost / group_size,
                2
            ),

            "vehicles_required": last_mile_auto_vehicles,

            "distance_km": round(
                last_mile_distance_km,
                2
            ),

            "fare_basis": (
                "Estimated Mumbai auto meter fare"
            )
        },

        "train_taxi_last_mile": {
            "group_cost": round(
                train_taxi_group_cost,
                2
            ),

            "per_person_cost": round(
                train_taxi_group_cost / group_size,
                2
            ),

            "vehicles_required": last_mile_taxi_vehicles,

            "distance_km": round(
                last_mile_distance_km,
                2
            ),

            "fare_basis": (
                "Distance and time estimate; not a live app quote"
            )
        }
    }
