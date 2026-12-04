
import networkx as nx


def tsp_2_approximation(
    mst: nx.Graph,
    start_node: str
) -> list:
    """
    Generate a TSP visiting order using preorder
    traversal of a Minimum Spanning Tree.

    This is a 2-approximation for symmetric metric
    distance matrices.
    """

    if mst.number_of_nodes() == 0:
        return []

    if start_node not in mst:
        raise ValueError(
            "Starting destination is not present in the MST."
        )

    if not nx.is_connected(mst):
        raise ValueError(
            "MST must be connected."
        )

    # Generate preorder traversal
    visit_order = list(
        nx.dfs_preorder_nodes(
            mst,
            source=start_node
        )
    )

    return visit_order


def create_round_trip(visit_order: list) -> list:
    """
    Add the starting destination at the end
    to create a round-trip itinerary.
    """

    if not visit_order:
        return []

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
