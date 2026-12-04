
from typing import Literal, Optional

from pydantic import BaseModel, Field


class TripRequest(BaseModel):

    start_location: str = Field(
        ...,
        min_length=2,
        description="Starting address or location in India"
    )

    start_latitude: Optional[float] = Field(
        default=None,
        ge=-90,
        le=90
    )

    start_longitude: Optional[float] = Field(
        default=None,
        ge=-180,
        le=180
    )

    budget_amount: Optional[float] = Field(
        default=None,
        gt=0,
        description="Budget amount entered by the user"
    )

    budget_type: Literal[
        "per_person",
        "full_group"
    ] = "per_person"

    budget_per_person: Optional[float] = Field(
        default=None,
        gt=0
    )

    group_size: int = Field(
        default=2,
        ge=1,
        le=100
    )

    max_destinations: int = Field(
        default=5,
        ge=1,
        le=20
    )

    # True: return to the starting location.
    # False: finish at the final selected destination.
    return_to_start: bool = Field(
        default=True,
        description="Whether the itinerary returns to the starting location"
    )

    transport_mode: Literal[
        "train_auto",
        "direct_auto",
        "private_vehicle"
    ] = "direct_auto"

    transport_strategy: Literal[
        "cheapest",
        "prefer_train",
        "direct_auto"
    ] = "cheapest"

    last_mile_mode: Literal[
        "auto",
        "taxi"
    ] = "auto"
