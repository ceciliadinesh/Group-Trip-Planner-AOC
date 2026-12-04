
import heapq
import json
import math
from pathlib import Path


DATA_FILE = (
    Path(__file__).resolve().parents[2]
    / "data"
    / "mumbai_transit.json"
)

MAX_NEARBY_STATIONS = 10
DEFAULT_MAX_STATION_DISTANCE_KM = 7.0
STATION_ENDPOINT_MATCH_DISTANCE_KM = 0.15
INTERCHANGE_WALKING_SPEED_KMH = 4.5


def haversine_km(lat1, lon1, lat2, lon2):
    """Calculate straight-line distance between two coordinates."""

    earth_radius_km = 6371.0

    lat1 = math.radians(lat1)
    lon1 = math.radians(lon1)
    lat2 = math.radians(lat2)
    lon2 = math.radians(lon2)

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(dlon / 2) ** 2
    )

    return 2 * earth_radius_km * math.asin(
        math.sqrt(a)
    )


def _is_unusable_railway_route_error(error):
    """Identify expected failures while searching station pairs."""

    message = str(error).lower()

    expected_errors = (
        "no connected railway route exists between",
        "could not reconstruct the railway route",
        "the route does not contain a valid railway journey",
        "no fare table is available",
        "could not calculate fare",
    )

    return any(
        phrase in message
        for phrase in expected_errors
    )


class RailwayNetwork:
    """Load the transit dataset and build an operating rail graph."""

    def __init__(self, data_file=DATA_FILE):

        data_file = Path(data_file)

        if not data_file.exists():
            raise FileNotFoundError(
                f"Railway dataset not found: {data_file}"
            )

        with open(data_file, encoding="utf-8") as file:
            self.data = json.load(file)

        self.stations = {
            station["id"]: station
            for station in self.data.get("stations", [])
        }

        self.operators = {
            operator["id"]: operator
            for operator in self.data.get("operators", [])
        }

        self.lines = {
            line["id"]: line
            for line in self.data.get("lines", [])
        }

        self.fare_tables = {
            (table["operatorId"], table["travelClass"]): table
            for table in self.data.get("fareTables", [])
        }

        self.adjacency = {
            station_id: []
            for station_id in self.stations
        }

        self._build_graph()

    def _build_graph(self):
        """Build connections for operating railway services."""

        for edge in self.data.get("edges", []):

            from_id = edge["from"]
            to_id = edge["to"]

            if (
                from_id not in self.stations
                or to_id not in self.stations
            ):
                continue

            line = self.lines.get(edge.get("lineId"))

            if not line:
                continue

            operator = self.operators.get(
                line.get("operatorId")
            )

            if not operator:
                continue

            if operator.get("status") != "operating":
                continue

            distance_km = edge.get("distM", 0) / 1000
            time_seconds = edge.get("timeS", 0)

            if distance_km <= 0 or time_seconds <= 0:
                continue

            self.adjacency[from_id].append({
                "to": to_id,
                "type": "rail",
                "line_id": line["id"],
                "line_name": line["name"],
                "operator_id": operator["id"],
                "operator_name": operator["name"],
                "distance_km": distance_km,
                "time_seconds": time_seconds,
                "quality": edge.get("quality", "unknown")
            })

        # Add station interchange connections.
        for interchange in self.data.get("interchanges", []):

            a = interchange["a"]
            b = interchange["b"]

            if a not in self.stations or b not in self.stations:
                continue

            walk_time = interchange.get("walkTimeS", 0)

            if walk_time <= 0:
                continue

            interchange_details = {
                "type": "interchange",
                "time_seconds": walk_time,
                "distance_km": 0,
                "same_paid_area": interchange.get(
                    "samePaidArea",
                    False
                )
            }

            self.adjacency[a].append({
                "to": b,
                **interchange_details
            })

            self.adjacency[b].append({
                "to": a,
                **interchange_details
            })

    def find_nearby_stations(
        self,
        latitude,
        longitude,
        max_distance_km=DEFAULT_MAX_STATION_DISTANCE_KM,
        max_results=MAX_NEARBY_STATIONS
    ):
        """Find multiple nearby operating stations."""

        candidates = []

        for station in self.stations.values():

            operator = self.operators.get(
                station.get("operatorId")
            )

            if not operator:
                continue

            if operator.get("status") != "operating":
                continue

            distance = haversine_km(
                latitude,
                longitude,
                station["lat"],
                station["lon"]
            )

            if distance <= max_distance_km:
                candidates.append({
                    "station": station,
                    "straight_line_distance_km": round(
                        distance,
                        3
                    )
                })

        candidates.sort(
            key=lambda item: item[
                "straight_line_distance_km"
            ]
        )

        if not candidates:
            raise ValueError(
                "No operating railway station found within "
                f"{max_distance_km} km."
            )

        return candidates[:max_results]

    def find_nearest_station(
        self,
        latitude,
        longitude,
        max_distance_km=DEFAULT_MAX_STATION_DISTANCE_KM
    ):
        """Find the nearest operating railway station."""

        candidates = self.find_nearby_stations(
            latitude,
            longitude,
            max_distance_km,
            max_results=1
        )

        return candidates[0]

    def find_route(self, start_station_id, end_station_id):
        """Find the fastest route using Dijkstra's algorithm."""

        if start_station_id not in self.stations:
            raise ValueError(
                "Starting railway station was not found."
            )

        if end_station_id not in self.stations:
            raise ValueError(
                "Destination railway station was not found."
            )

        if start_station_id == end_station_id:
            return {
                "station_ids": [start_station_id],
                "steps": [],
                "distance_km": 0,
                "rail_duration_minutes": 0,
                "interchange_duration_minutes": 0,
                "duration_minutes": 0
            }

        distances = {
            start_station_id: 0
        }

        previous = {}

        queue = [
            (0, start_station_id)
        ]

        while queue:

            current_time, current_id = heapq.heappop(queue)

            if current_time > distances.get(
                current_id,
                float("inf")
            ):
                continue

            if current_id == end_station_id:
                break

            for edge in self.adjacency.get(current_id, []):

                next_id = edge["to"]

                new_time = (
                    current_time + edge["time_seconds"]
                )

                if new_time < distances.get(
                    next_id,
                    float("inf")
                ):
                    distances[next_id] = new_time

                    previous[next_id] = (
                        current_id,
                        edge
                    )

                    heapq.heappush(
                        queue,
                        (new_time, next_id)
                    )

        if end_station_id not in distances:
            raise ValueError(
                "No connected railway route exists between "
                "the selected stations."
            )

        steps = []
        station_ids = [end_station_id]
        current_id = end_station_id

        while current_id != start_station_id:

            if current_id not in previous:
                raise ValueError(
                    "Could not reconstruct the railway route."
                )

            previous_id, edge = previous[current_id]

            steps.append(edge)
            current_id = previous_id
            station_ids.append(current_id)

        steps.reverse()
        station_ids.reverse()

        railway_distance = sum(
            step["distance_km"]
            for step in steps
            if step["type"] == "rail"
        )

        rail_seconds = sum(
            step["time_seconds"]
            for step in steps
            if step["type"] == "rail"
        )

        interchange_seconds = sum(
            step["time_seconds"]
            for step in steps
            if step["type"] == "interchange"
        )

        return {
            "station_ids": station_ids,
            "steps": steps,
            "distance_km": round(
                railway_distance,
                2
            ),
            "rail_duration_minutes": round(
                rail_seconds / 60,
                1
            ),
            "interchange_duration_minutes": round(
                interchange_seconds / 60,
                1
            ),
            "duration_minutes": round(
                (rail_seconds + interchange_seconds) / 60,
                1
            )
        }

    def estimate_route_fare(self, steps):
        """Estimate fares using operator fare tables."""

        segments = []
        current_segment = None

        for step in steps:

            if step["type"] == "interchange":

                if current_segment:
                    segments.append(current_segment)
                    current_segment = None

                continue

            operator_id = step["operator_id"]

            if (
                current_segment is None
                or current_segment["operator_id"] != operator_id
            ):
                if current_segment:
                    segments.append(current_segment)

                current_segment = {
                    "operator_id": operator_id,
                    "operator_name": step["operator_name"],
                    "distance_km": 0,
                    "lines": []
                }

            current_segment["distance_km"] += (
                step["distance_km"]
            )

            if step["line_name"] not in current_segment["lines"]:
                current_segment["lines"].append(
                    step["line_name"]
                )

        if current_segment:
            segments.append(current_segment)

        if not segments:
            raise ValueError(
                "The route does not contain a valid railway journey."
            )

        total_fare = 0
        fare_details = []
        warnings = []

        for segment in segments:

            operator_id = segment["operator_id"]
            operator = self.operators[operator_id]

            travel_class = (
                operator.get("classes") or ["standard"]
            )[0]

            fare_table = self.fare_tables.get(
                (operator_id, travel_class)
            )

            if not fare_table:
                raise ValueError(
                    "No fare table is available for "
                    f"{segment['operator_name']}."
                )

            distance = segment["distance_km"]
            slabs = fare_table.get("slabs", [])
            fare_paise = None

            for slab in slabs:

                max_km = slab.get("maxKm")

                if max_km is None or distance <= max_km:
                    fare_paise = slab["farePaise"]
                    break

            if fare_paise is None:
                raise ValueError(
                    "Could not calculate fare for "
                    f"{segment['operator_name']}."
                )

            fare_rupees = fare_paise / 100
            total_fare += fare_rupees

            confidence = fare_table.get(
                "confidence",
                "unknown"
            )

            fare_details.append({
                "operator": segment["operator_name"],
                "travel_class": travel_class,
                "lines": segment["lines"],
                "distance_km": round(distance, 2),
                "estimated_fare_per_person": round(
                    fare_rupees,
                    2
                ),
                "fare_confidence": confidence,
                "fare_source": fare_table.get("source")
            })

            if confidence != "verified":
                warnings.append(
                    f"{segment['operator_name']} fare is "
                    f"{confidence}; check the actual ticket fare."
                )

        return {
            "fare_per_person": round(total_fare, 2),
            "fare_details": fare_details,
            "warnings": warnings
        }

def plan_rail_connection(
    start_latitude,
    start_longitude,
    end_latitude,
    end_longitude,
    passengers=1,
    network=None,
    journeys=1,
    max_station_distance_km=DEFAULT_MAX_STATION_DISTANCE_KM,
    road_route_provider=None
):
    """
    Find the best connected railway station pair.

    Uses actual road-access distances when road_route_provider
    is supplied. Otherwise, uses straight-line distances.

    Skips a railway journey when both endpoints have the
    same nearest operating station.
    """

    if passengers < 1:
        raise ValueError(
            "Passenger count must be at least one."
        )

    if journeys < 1:
        raise ValueError(
            "Journey count must be at least one."
        )

    if network is None:
        network = RailwayNetwork()

    # --------------------------------------------------------
    # 1. FIND NEARBY OPERATING STATIONS

    start_candidates = network.find_nearby_stations(
        start_latitude,
        start_longitude,
        max_station_distance_km,
        MAX_NEARBY_STATIONS
    )

    end_candidates = network.find_nearby_stations(
        end_latitude,
        end_longitude,
        max_station_distance_km,
        MAX_NEARBY_STATIONS
    )

    # If an endpoint is already at a station, use that station
    # directly instead of considering other nearby stations.

    if (
        start_candidates[0]["straight_line_distance_km"]
        <= STATION_ENDPOINT_MATCH_DISTANCE_KM
    ):
        start_candidates = start_candidates[:1]

    if (
        end_candidates[0]["straight_line_distance_km"]
        <= STATION_ENDPOINT_MATCH_DISTANCE_KM
    ):
        end_candidates = end_candidates[:1]

    # 2. CALCULATE ROAD ACCESS ROUTES

    start_access_routes = {}
    end_access_routes = {}

    for candidate in start_candidates:

        station = candidate["station"]

        # No first-mile road journey is needed at a station.
        if (
            candidate["straight_line_distance_km"]
            <= STATION_ENDPOINT_MATCH_DISTANCE_KM
        ):
            start_access_routes[station["id"]] = {
                "distance_km": 0.0,
                "duration_minutes": 0.0
            }
            continue

        if road_route_provider is None:

            start_access_routes[station["id"]] = {
                "distance_km": candidate[
                    "straight_line_distance_km"
                ],
                "duration_minutes": 0.0
            }
            continue

        try:
            access_route = road_route_provider(
                start_latitude,
                start_longitude,
                station["lat"],
                station["lon"]
            )

            if access_route:
                start_access_routes[station["id"]] = access_route

        except (RuntimeError, ValueError):
            continue

    for candidate in end_candidates:

        station = candidate["station"]

        # No last-mile road journey is needed at a station.
        if (
            candidate["straight_line_distance_km"]
            <= STATION_ENDPOINT_MATCH_DISTANCE_KM
        ):
            end_access_routes[station["id"]] = {
                "distance_km": 0.0,
                "duration_minutes": 0.0
            }
            continue

        if road_route_provider is None:

            end_access_routes[station["id"]] = {
                "distance_km": candidate[
                    "straight_line_distance_km"
                ],
                "duration_minutes": 0.0
            }
            continue

        try:
            access_route = road_route_provider(
                station["lat"],
                station["lon"],
                end_latitude,
                end_longitude
            )

            if access_route:
                end_access_routes[station["id"]] = access_route

        except (RuntimeError, ValueError):
            continue

    # 4. EVALUATE CONNECTED STATION PAIRS
    # --------------------------------------------------------

    best_option = None
    rejected_pairs = 0

    for start_candidate in start_candidates:

        for end_candidate in end_candidates:

            start_station = start_candidate["station"]
            end_station = end_candidate["station"]

            if start_station["id"] == end_station["id"]:
                rejected_pairs += 1
                continue

            start_access_route = start_access_routes.get(
                start_station["id"]
            )

            end_access_route = end_access_routes.get(
                end_station["id"]
            )

            if (
                start_access_route is None
                or end_access_route is None
            ):
                rejected_pairs += 1
                continue

            try:

                route = network.find_route(
                    start_station["id"],
                    end_station["id"]
                )

                if (
                    route["distance_km"] <= 0
                    or not route["steps"]
                ):
                    rejected_pairs += 1
                    continue

                fare = network.estimate_route_fare(
                    route["steps"]
                )

            except ValueError as error:

                if _is_unusable_railway_route_error(error):
                    rejected_pairs += 1
                    continue

                raise

            group_cost = (
                fare["fare_per_person"]
                * passengers
                * journeys
            )

            access_distance = start_access_route[
                "distance_km"
            ]

            egress_distance = end_access_route[
                "distance_km"
            ]

            interchange_walk_equivalent_km = (
                route.get("interchange_duration_minutes", 0)
                * INTERCHANGE_WALKING_SPEED_KMH
                / 60
            )

            selection_score = (
                access_distance
                + route["distance_km"]
                + egress_distance
                + interchange_walk_equivalent_km
            )

            option = {
                "start_station": start_station,
                "end_station": end_station,
                "start_candidate": start_candidate,
                "end_candidate": end_candidate,
                "start_access_route": start_access_route,
                "end_access_route": end_access_route,
                "route": route,
                "fare": fare,
                "group_cost": group_cost,
                "selection_score": selection_score
            }

            if (
                best_option is None
                or selection_score
                < best_option["selection_score"]
            ):

                best_option = option

    # --------------------------------------------------------
    # 5. HANDLE NO USABLE CONNECTION
    # --------------------------------------------------------

    if best_option is None:

        if road_route_provider is not None:

            raise ValueError(
                "No nearby railway stations have usable road "
                "access routes or a connected railway route."
            )

        raise ValueError(
            "No connected railway route exists between "
            "the nearby operating stations."
        )

    # --------------------------------------------------------
    # 6. PREPARE SELECTED ROUTE
    # --------------------------------------------------------

    start_station = best_option["start_station"]
    end_station = best_option["end_station"]

    route = best_option["route"]
    fare = best_option["fare"]

    route_stations = []

    for station_id in route["station_ids"]:

        station = network.stations[station_id]

        route_stations.append({
            "id": station["id"],
            "name": station["name"],
            "latitude": station["lat"],
            "longitude": station["lon"]
        })

    line_names = []

    for step in route["steps"]:

        if (
            step["type"] == "rail"
            and step["line_name"] not in line_names
        ):

            line_names.append(
                step["line_name"]
            )

    # --------------------------------------------------------
    # 7. RETURN RAILWAY CONNECTION
    # --------------------------------------------------------

    return {
        "available": True,

        "origin_station": start_station["name"],
        "destination_station": end_station["name"],

        "origin_station_details": {
            "id": start_station["id"],
            "name": start_station["name"],
            "lat": start_station["lat"],
            "lon": start_station["lon"]
        },

        "destination_station_details": {
            "id": end_station["id"],
            "name": end_station["name"],
            "lat": end_station["lat"],
            "lon": end_station["lon"]
        },

        "origin_station_access_straight_line_km": (
            best_option["start_candidate"][
                "straight_line_distance_km"
            ]
        ),

        "destination_station_access_straight_line_km": (
            best_option["end_candidate"][
                "straight_line_distance_km"
            ]
        ),

        "origin_station_access_road_km": round(
            best_option["start_access_route"]["distance_km"],
            2
        ),

        "destination_station_access_road_km": round(
            best_option["end_access_route"]["distance_km"],
            2
        ),

        "first_mile_road_route": (
            best_option["start_access_route"]
            if road_route_provider is not None
            else None
        ),

        "last_mile_road_route": (
            best_option["end_access_route"]
            if road_route_provider is not None
            else None
        ),

        "stations": route_stations,
        "lines": line_names,

        "rail_distance_km": route["distance_km"],

        "rail_duration_minutes": (
            route["rail_duration_minutes"]
        ),

        "interchange_duration_minutes": (
            route["interchange_duration_minutes"]
        ),

        "total_journey_duration_minutes": (
            route["duration_minutes"]
        ),

        "fare_per_person_one_way": (
            fare["fare_per_person"]
        ),

        "passengers": passengers,
        "journeys": journeys,

        "group_fare": round(
            best_option["group_cost"],
            2
        ),

        "fare_details": fare["fare_details"],
        "warnings": fare["warnings"],

        "station_pair_selection_score_km": round(
            best_option["selection_score"],
            2
        ),

        "station_pairs_rejected": rejected_pairs,

        "data_version": network.data.get("version"),
        "data_built_at": network.data.get("builtAt"),

        "notice": (
            "Rail routes and fares are estimates based on the "
            "downloaded transit dataset. Verify services and "
            "ticket prices before travelling. Both straight-line "
            "and actual OSRM road-access distances are reported. "
            "Station-pair selection uses road-access distances. "
            "Total journey time includes estimated interchange "
            "walking time."
        )
    }
