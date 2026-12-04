
import networkx as nx


def tsp_2_approximation(
    mst: nx.Graph,
    start_node: str
) -> list:
    """
    Generate a visiting order using preorder
    traversal of a Minimum Spanning Tree.
    """

    if mst.number_of_nodes() == 0:
        return []

    if start_node not in mst:
        raise ValueError(
            "Starting destination is not present in the MST."
        )

    if not nx.is_connected(mst):
        raise ValueError("MST must be connected.")

    visit_order = list(
        nx.dfs_preorder_nodes(
            mst,
            source=start_node
        )
    )

    return visit_order


def create_round_trip(
    visit_order: list,
    return_to_start: bool = True
) -> list:
    """
    Create either a one-way route or a round-trip route.

    return_to_start=True:
        Start -> destinations -> Start

    return_to_start=False:
        Start -> destinations
    """

    if not visit_order:
        return []

    if not return_to_start:
        return visit_order.copy()

    return visit_order + [visit_order[0]]


def calculate_route_distance(
    route: list,
    distance_matrix
) -> float:
    """
    Calculate total route distance using
    the supplied pairwise distance matrix.
    """

    if len(route) < 2:
        return 0.0

    total_distance = 0.0

    for i in range(len(route) - 1):
        source = route[i]
        target = route[i + 1]

        total_distance += float(
            distance_matrix.loc[source, target]
        )

    return total_distance
