
"""
Mumbai suburban local train fare estimator.

Based on the Railway Board suburban second-class fare table
effective 26 December 2025.

This module estimates fares from a supplied railway distance.
It does NOT find railway stations or calculate actual train routes.
"""

# Upper distance (km), basic fare, minimum chargeable fare.
# Source: Railway Board Commercial Circular No. 24 of 2025.

SUBURBAN_SECOND_CLASS_FARES = [
    (5, 4, 5),
    (10, 4, 5),
    (15, 5, 5),
    (20, 6, 5),
    (25, 8, 10),
    (30, 8, 10),
    (35, 9, 10),
    (40, 10, 10),
    (45, 11, 10),
    (50, 12, 15),
    (55, 13, 15),
    (60, 14, 15),
    (65, 14, 15),
    (70, 15, 15),
    (75, 17, 20),
    (80, 18, 20),
    (85, 22, 25),
    (90, 23, 25),
    (95, 23, 25),
    (100, 24, 25),
]


def estimate_suburban_train_fare(
    distance_km: float,
    passengers: int = 1,
    journeys: int = 2
) -> dict:
    """
    Estimate Mumbai suburban second-class train fares.

    distance_km:
        Actual or manually estimated one-way railway distance.

    passengers:
        Number of travellers.

    journeys:
        Number of single journeys.
        Use 2 for an outward and return estimate.

    Note:
        This uses two single-journey fares for a round trip.
        It does not calculate a separately priced return ticket.
    """

    if distance_km <= 0:
        raise ValueError("Railway distance must be greater than zero.")

    if passengers < 1:
        raise ValueError("Passenger count must be at least 1.")

    if journeys < 1:
        raise ValueError("Journey count must be at least 1.")

    fare = None
    selected_slab = None

    for upper_limit, basic_fare, minimum_fare in (
        SUBURBAN_SECOND_CLASS_FARES
    ):
        if distance_km <= upper_limit:
            fare = max(basic_fare, minimum_fare)
            selected_slab = upper_limit
            break

    if fare is None:
        raise ValueError(
            "This estimator currently supports distances up to "
            "100 km. Extend the fare table for longer journeys."
        )

    total_cost = fare * passengers * journeys

    return {
        "class": "Second class suburban",
        "one_way_distance_km": round(distance_km, 2),
        "fare_slab_upper_km": selected_slab,
        "one_way_fare_per_person": round(fare, 2),
        "journeys_per_person": journeys,
        "passengers": passengers,
        "group_total": round(total_cost, 2),
        "per_person_total": round(
            total_cost / passengers, 2
        ),
        "fare_source": (
            "Railway Board Commercial Circular No. 24 of 2025"
        ),
        "fare_effective_date": "2025-12-26",
        "estimate_warning": (
            "Estimated from distance slabs. Verify the actual "
            "station-to-station ticket fare in RailOne."
        )
    }


def calculate_train_auto_total(
    rail_distance_km: float,
    last_mile_auto_cost: float,
    group_size: int,
    journeys: int = 2
) -> dict:
    """
    Combine train ticket estimates and last-mile auto costs.

    last_mile_auto_cost must already represent the complete
    group cost for outward and return auto connections.
    """

    if last_mile_auto_cost < 0:
        raise ValueError("Last-mile auto cost cannot be negative.")

    if group_size < 1:
        raise ValueError("Group size must be at least 1.")

    train = estimate_suburban_train_fare(
        distance_km=rail_distance_km,
        passengers=group_size,
        journeys=journeys
    )

    combined_group_cost = (
        train["group_total"] + last_mile_auto_cost
    )

    return {
        "train": train,
        "last_mile_auto_group_cost": round(
            last_mile_auto_cost, 2
        ),
        "combined_group_cost": round(
            combined_group_cost, 2
        ),
        "combined_per_person_cost": round(
            combined_group_cost / group_size, 2
        ),
        "food_included": False
    }
