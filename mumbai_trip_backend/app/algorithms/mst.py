
import pandas as pd
import networkx as nx


def build_mst(distance_matrix: pd.DataFrame) -> nx.Graph:
    """
    Build a Minimum Spanning Tree using Kruskal's algorithm.

    Input:
        Pairwise distance matrix in kilometres.

    Output:
        NetworkX Minimum Spanning Tree.
    """

    if distance_matrix.empty:
        return nx.Graph()

    if distance_matrix.shape[0] != distance_matrix.shape[1]:
        raise ValueError("Distance matrix must be square.")

    if distance_matrix.isnull().values.any():
        raise ValueError("Distance matrix contains missing values.")

    if (distance_matrix.values < 0).any():
        raise ValueError("Distances cannot be negative.")

    if not distance_matrix.index.equals(distance_matrix.columns):
        raise ValueError(
            "Distance matrix row and column labels must match."
        )

    # Create a weighted graph
    graph = nx.Graph()

    destinations = distance_matrix.index.tolist()

    graph.add_nodes_from(destinations)

    # Add edges with their distances
    for i in range(len(destinations)):

        for j in range(i + 1, len(destinations)):

            source = destinations[i]
            target = destinations[j]

            distance = float(
                distance_matrix.loc[source, target]
            )

            graph.add_edge(
                source,
                target,
                weight=distance
            )

    # Apply Kruskal's Minimum Spanning Tree algorithm
    mst = nx.minimum_spanning_tree(
        graph,
        algorithm="kruskal",
        weight="weight"
    )

    return mst


def get_mst_total_distance(mst: nx.Graph) -> float:
    """
    Calculate the total MST distance in kilometres.
    """

    return sum(
        data["weight"]
        for _, _, data in mst.edges(data=True)
    )
