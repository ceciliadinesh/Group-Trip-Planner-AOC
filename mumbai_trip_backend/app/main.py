
from pathlib import Path
import math

import pandas as pd
from fastapi import FastAPI, HTTPException

from app.models import TripRequest
from app.planner import generate_trip_plan
from app.services.geocoding import get_coordinates


app = FastAPI(
    title="Mumbai Group Trip Planner",
    description="Budget-based Mumbai group trip planning API",
    version="2.1.0"
)


# Use the complete 150-destination dataset with station metadata.
DATA_FILE = (
    Path(__file__).resolve().parent.parent
    / "mumbai_destinations_with_stations.csv"
)


def make_json_safe_records(dataframe):
    """Convert pandas and NumPy values into JSON-compatible values."""

    records = dataframe.to_dict(orient="records")

    for record in records:
        for key, value in record.items():

            if pd.isna(value):
                record[key] = None
                continue

            if hasattr(value, "item"):
                value = value.item()

            if isinstance(value, float) and not math.isfinite(value):
                value = None

            record[key] = value

    return records


@app.get("/")
def home():
    return {
        "message": "Welcome to Mumbai Group Trip Planner API",
        "status": "running",
        "version": "2.1.0"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "dataset": DATA_FILE.name,
        "dataset_exists": DATA_FILE.exists()
    }


@app.post("/plan")
def create_trip(request: TripRequest):

    try:
        # 1. Resolve the budget input.
        entered_budget = (
            request.budget_amount
            if request.budget_amount is not None
            else request.budget_per_person
        )

        if entered_budget is None or entered_budget <= 0:
            raise ValueError("Please enter a valid budget.")

        if request.group_size <= 0:
            raise ValueError("Group size must be greater than zero.")

        if request.budget_type == "full_group":
            group_budget = float(entered_budget)
            budget_per_person = group_budget / request.group_size
        else:
            budget_per_person = float(entered_budget)
            group_budget = budget_per_person * request.group_size

        # 2. Check that the destination dataset exists.
        if not DATA_FILE.exists():
            raise FileNotFoundError(
                f"Destination dataset not found: {DATA_FILE}"
            )

        # 3. Resolve the starting location.
        if (
            request.start_latitude is not None
            and request.start_longitude is not None
        ):
            # Use coordinates selected by the frontend.
            location_data = {
                "latitude": request.start_latitude,
                "longitude": request.start_longitude,
                "display_name": request.start_location
            }

        elif (
            request.start_latitude is None
            and request.start_longitude is None
        ):
            # Fall back to the existing backend geocoder.
            location_data = get_coordinates(request.start_location)

        else:
            raise ValueError(
                "Both starting latitude and longitude must be provided together."
            )

        # 4. Load the complete destination dataset.
        destinations = pd.read_csv(DATA_FILE)

        required_columns = {
            "osm_id",
            "name",
            "category",
            "latitude",
            "longitude",
            "cost_per_person",
            "nearest_station",
            "station_latitude",
            "station_longitude",
            "station_service_status"
        }

        missing_columns = required_columns - set(destinations.columns)

        if missing_columns:
            raise ValueError(
                "Destination dataset is missing required columns: "
                + ", ".join(sorted(missing_columns))
            )

        if destinations.empty:
            raise ValueError(
                "The destination dataset contains no records."
            )

        # 5. Generate the trip plan.
        plan = generate_trip_plan(
            destinations=destinations,
            budget_per_person=budget_per_person,
            group_size=request.group_size,
            start_location=request.start_location,
            max_destinations=request.max_destinations,
            return_to_start=request.return_to_start,
            start_latitude=location_data["latitude"],
            start_longitude=location_data["longitude"],
            transport_mode=request.transport_mode,
            last_mile_mode=request.last_mile_mode,
            transport_strategy=request.transport_strategy
        )

        # 6. Return the completed trip plan.
        return {
            "starting_location": location_data["display_name"],

            "starting_coordinates": {
                "latitude": location_data["latitude"],
                "longitude": location_data["longitude"]
            },

            "group_size": plan["group_size"],
            "return_to_start": plan["return_to_start"],

            "budget_type": request.budget_type,
            "entered_budget": entered_budget,
            "budget_per_person": plan["budget_per_person"],
            "budget_group": plan["budget_group"],

            "selected_destinations": make_json_safe_records(
                plan["selected_destinations"]
            ),

            "itinerary": plan["round_trip"],
            "route_legs": plan["route_legs"],

            "entry_cost_per_person": plan["cost_per_person"],
            "group_entry_cost": plan["group_entry_cost"],

            "shared_sgnp_gate_fee_per_person": (
                plan["shared_sgnp_gate_fee_per_person"]
            ),

            "fee_summary": plan["fee_summary"],
            "fee_warnings": plan["fee_warnings"],

            "transport_mode": plan["transport_mode"],
            "last_mile_mode": plan["last_mile_mode"],
            "transport_strategy": plan["transport_strategy"],

            "transport_costs": plan["transport_costs"],

            "hybrid_transport": plan.get("hybrid_transport"),

            "railway_information": plan.get("railway_information"),

            "selected_transport_group_cost": (
                plan["selected_transport_group_cost"]
            ),

            "selected_transport_per_person": (
                plan["selected_transport_per_person"]
            ),

            "total_trip_group_cost": plan["total_trip_group_cost"],
            "total_trip_per_person": plan["total_trip_per_person"],

            "remaining_budget_group": plan["remaining_budget_group"],
            "remaining_budget_per_person": (
                plan["remaining_budget_per_person"]
            ),

            "mst_distance_km": round(
                plan["mst_distance_km"], 2
            ),

            "algorithm_route_distance_km": round(
                plan["algorithm_route_distance_km"], 2
            ),

            "total_route_distance_km": round(
                plan["total_distance_km"], 2
            ),

            "estimated_duration_minutes": round(
                plan["duration_minutes"], 2
            ),

            "route_geometry": plan["route_geometry"],

            "food_included": False,

            "cost_assumptions": {
                "transport_costs_are_estimates": True,
                "taxi_is_not_a_live_app_quote": True,
                "auto_fare_is_an_estimate": True,
                "private_vehicle_cost_includes_estimated_fuel_and_tolls": True,
                "train_fare_requires_verified_railway_distance": True,
                "station_metadata_is_provisional": True,
                "food_expenses_excluded": True
            }
        }

    except (ValueError, FileNotFoundError) as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    except Exception as error:
        print("Unexpected error:", repr(error))

        raise HTTPException(
            status_code=500,
            detail=(
                "An unexpected error occurred while generating the trip."
            )
        )
