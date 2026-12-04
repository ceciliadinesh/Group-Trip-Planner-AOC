
import math


# --------------------------------------------------
# CONFIGURABLE ESTIMATED FARE ASSUMPTIONS
# --------------------------------------------------

# Auto-rickshaw meter estimate
AUTO_MINIMUM_FARE = 27.00
AUTO_MINIMUM_DISTANCE_KM = 1.50
AUTO_PER_KM_AFTER_MINIMUM = 18.22

# Taxi estimate - NOT a live Uber/Ola quote
TAXI_BASE_FARE = 50.00
TAXI_PER_KM = 18.00
TAXI_PER_MINUTE = 1.50
TAXI_MINIMUM_FARE = 80.00

# Private vehicle estimate
FUEL_PRICE_PER_LITRE = 105.00
VEHICLE_MILEAGE_KM_PER_LITRE = 15.00
TOLL_ALLOWANCE_PER_KM = 1.50

# Estimated passenger capacities
AUTO_PASSENGER_CAPACITY = 3
TAXI_PASSENGER_CAPACITY = 4
PRIVATE_CAR_CAPACITY = 4


def _vehicle_count(group_size, capacity):
    """Calculate how many vehicles are needed for the group."""

    return math.ceil(group_size / capacity)


def estimate_auto_fare(distance_km):
    """
    Estimate one auto-rickshaw meter fare.

    Distance must include the complete journey being priced.
    """

    if distance_km < 0:
        raise ValueError("Distance cannot be negative.")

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


def estimate_taxi_fare(
    distance_km,
    duration_minutes=0,
    surge_multiplier=1.0
):
    """
    Estimate a taxi fare using distance and time.

    This is an Uber-style estimate, not a live Uber fare.
    """

    if distance_km < 0 or duration_minutes < 0:
        raise ValueError("Distance and duration cannot be negative.")

    if surge_multiplier < 1:
        raise ValueError("Surge multiplier cannot be below 1.")

    if distance_km == 0:
        return 0.0

    fare = (
        TAXI_BASE_FARE
        + distance_km * TAXI_PER_KM
        + duration_minutes * TAXI_PER_MINUTE
    )

    fare = max(fare, TAXI_MINIMUM_FARE)

    return round(fare * surge_multiplier, 2)


def estimate_private_vehicle_cost(distance_km):
    """Estimate fuel and toll expenses for a private vehicle."""

    if distance_km < 0:
        raise ValueError("Distance cannot be negative.")

    fuel_litres = (
        distance_km / VEHICLE_MILEAGE_KM_PER_LITRE
    )

    fuel_cost = fuel_litres * FUEL_PRICE_PER_LITRE

    toll_cost = distance_km * TOLL_ALLOWANCE_PER_KM

    return {
        "fuel_litres": round(fuel_litres, 2),
        "fuel_cost": round(fuel_cost, 2),
        "toll_cost": round(toll_cost, 2),
        "total_cost": round(fuel_cost + toll_cost, 2)
    }


def calculate_road_transport_options(
    road_distance_km,
    group_size,
    road_duration_minutes=0,
    last_mile_distance_km=0,
    last_mile_duration_minutes=0
):
    """
    Calculate road transport estimates for a group.

    road_distance_km:
        Complete road journey distance, including return.

    last_mile_distance_km:
        Total auto/taxi road distance for train connections,
        including the outward and return connections.

    Returns group costs and per-person costs.

    Train ticket costs are deliberately excluded here.
    They are calculated separately by transit.py.
    """

    if road_distance_km < 0 or last_mile_distance_km < 0:
        raise ValueError("Distances cannot be negative.")

    if group_size < 1:
        raise ValueError("Group size must be at least 1.")

    if road_duration_minutes < 0 or last_mile_duration_minutes < 0:
        raise ValueError("Durations cannot be negative.")

    # ----------------------------------------------
    # 1. DIRECT AUTO
    # ----------------------------------------------

    auto_vehicles = _vehicle_count(
        group_size,
        AUTO_PASSENGER_CAPACITY
    )

    auto_fare_per_vehicle = estimate_auto_fare(
        road_distance_km
    )

    direct_auto_group_cost = (
        auto_fare_per_vehicle * auto_vehicles
    )

    # ----------------------------------------------
    # 2. DIRECT TAXI
    # ----------------------------------------------

    taxi_vehicles = _vehicle_count(
        group_size,
        TAXI_PASSENGER_CAPACITY
    )

    taxi_fare_per_vehicle = estimate_taxi_fare(
        road_distance_km,
        road_duration_minutes
    )

    direct_taxi_group_cost = (
        taxi_fare_per_vehicle * taxi_vehicles
    )

    # ----------------------------------------------
    # 3. PRIVATE VEHICLE
    # ----------------------------------------------

    private_vehicles = _vehicle_count(
        group_size,
        PRIVATE_CAR_CAPACITY
    )

    private_cost_per_vehicle = estimate_private_vehicle_cost(
        road_distance_km
    )

    private_group_cost = (
        private_cost_per_vehicle["total_cost"]
        * private_vehicles
    )

    # ----------------------------------------------
    # 4. TRAIN + AUTO
    # ----------------------------------------------

    last_mile_auto_vehicles = _vehicle_count(
        group_size,
        AUTO_PASSENGER_CAPACITY
    )

    last_mile_auto_fare = estimate_auto_fare(
        last_mile_distance_km
    )

    train_auto_group_cost = (
        last_mile_auto_fare * last_mile_auto_vehicles
    )

    # ----------------------------------------------
    # 5. TRAIN + TAXI
    # ----------------------------------------------

    last_mile_taxi_vehicles = _vehicle_count(
        group_size,
        TAXI_PASSENGER_CAPACITY
    )

    last_mile_taxi_fare = estimate_taxi_fare(
        last_mile_distance_km,
        last_mile_duration_minutes
    )

    train_taxi_group_cost = (
        last_mile_taxi_fare * last_mile_taxi_vehicles
    )

    return {
        "direct_auto": {
            "group_cost": round(direct_auto_group_cost, 2),
            "per_person_cost": round(
                direct_auto_group_cost / group_size, 2
            ),
            "vehicles_required": auto_vehicles,
            "distance_km": round(road_distance_km, 2),
            "fare_basis": "Estimated Mumbai auto meter fare"
        },

        "direct_taxi": {
            "group_cost": round(direct_taxi_group_cost, 2),
            "per_person_cost": round(
                direct_taxi_group_cost / group_size, 2
            ),
            "vehicles_required": taxi_vehicles,
            "distance_km": round(road_distance_km, 2),
            "fare_basis": "Distance and time estimate; not a live app quote"
        },

        "private_vehicle": {
            "group_cost": round(private_group_cost, 2),
            "per_person_cost": round(
                private_group_cost / group_size, 2
            ),
            "vehicles_required": private_vehicles,
            "fuel_cost": round(
                private_cost_per_vehicle["fuel_cost"]
                * private_vehicles, 2
            ),
            "toll_cost": round(
                private_cost_per_vehicle["toll_cost"]
                * private_vehicles, 2
            ),
            "distance_km": round(road_distance_km, 2),
            "fare_basis": "Estimated fuel and toll allowance"
        },

        "train_auto_last_mile": {
            "group_cost": round(train_auto_group_cost, 2),
            "per_person_cost": round(
                train_auto_group_cost / group_size, 2
            ),
            "vehicles_required": last_mile_auto_vehicles,
            "distance_km": round(last_mile_distance_km, 2),
            "fare_basis": "Estimated Mumbai auto meter fare"
        },

        "train_taxi_last_mile": {
            "group_cost": round(train_taxi_group_cost, 2),
            "per_person_cost": round(
                train_taxi_group_cost / group_size, 2
            ),
            "vehicles_required": last_mile_taxi_vehicles,
            "distance_km": round(last_mile_distance_km, 2),
            "fare_basis": "Distance and time estimate; not a live app quote"
        }
    }
