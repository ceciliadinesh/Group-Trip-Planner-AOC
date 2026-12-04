# Mumbai Group Trip Planner

A full-stack web application that generates a budget-aware travel itinerary for groups visiting Mumbai. Users can enter their starting location, budget, number of travellers, maximum destinations, and preferred transport strategy. The application selects suitable destinations, estimates costs, optimises the visiting order, and displays the planned journey on an interactive map.

## 1. Project Overview

Planning a group trip involves choosing destinations, managing expenses, and finding an efficient route. This project uses data structures and algorithms to automate these tasks.

The application aims to:

- Select suitable destinations according to the available budget.
- Consider the number of travellers and maximum destinations.
- Calculate estimated entry and transportation costs.
- Optimise the order of destinations.
- Compare direct road travel with local train and auto combinations.
- Display the itinerary and route on an interactive map.

## 2. Technologies Used

| Component | Technology |
|---|---|
| Frontend | React.js, JavaScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Backend | Python, FastAPI |
| Data Processing | Pandas |
| Graph Algorithms | NetworkX |
| Map | React Leaflet |
| Road Routing | OSRM |
| Geocoding | Nominatim |
| Railway Network | JSON graph data |

## 3. Application Architecture

The project follows a frontend-backend architecture.

### Frontend

The React application collects the user's trip preferences and sends them to the backend through an HTTP POST request.

It displays:
- Trip summary
- Selected destinations
- Estimated entry and travel expenses
- Transportation details
- Interactive route map
- Algorithm and complexity information

### Backend

The Python FastAPI backend processes the request and performs the main planning operations.

The backend:
1. Receives and validates trip details.
2. Loads destination information from the dataset.
3. Prepares entry fees and destination scores.
4. Selects destinations using a greedy heuristic.
5. Calculates road distances using OSRM.
6. Applies graph algorithms to plan the route.
7. Calculates transportation costs.
8. Checks whether the itinerary fits the budget.
9. Returns the final itinerary as JSON.

### Request Flow

```text
User
  |
  v
React Frontend
  |
  | HTTP POST /plan
  v
FastAPI Backend
  |
  v
Destination Data Processing
  |
  v
Greedy Destination Selection
  |
  v
Road Distance Matrix
  |
  v
Kruskal MST + DFS Preorder
  |
  v
Transport Planning
  |
  v
Budget Validation
  |
  v
JSON Response
  |
  v
React Results + Interactive Map
```

## 4. Algorithms Implemented

### Algorithm 1: Greedy Knapsack Heuristic

**Syllabus topic:** Greedy Algorithm / Knapsack Problem

**Purpose:** Select destinations while considering the available budget and maximum number of stops.

**Working:**
1. Read the available destinations.
2. Consider their entry fees and destination scores.
3. Evaluate candidates using a greedy selection strategy.
4. Consider proximity and category diversity.
5. Select destinations until the stop limit or selection conditions are reached.

**Example:**

Suppose the available budget for destination entry fees is ₹500.

| Destination | Entry Fee | Value |
|---|---:|---:|
| Gateway of India | ₹0 | 8 |
| Museum | ₹100 | 9 |
| Aquarium | ₹150 | 7 |
| Theme Attraction | ₹300 | 10 |

The algorithm evaluates the available candidates and selects destinations according to its greedy priority and budget-related rules.

**Complexity:**

Let:
- `n` = number of candidate destinations
- `s` = number of destinations selected

Time Complexity: `O(n × s²)` in the worst case.

Space Complexity: `O(n + s)`.

**Note:** This is a greedy heuristic inspired by the Knapsack Problem. It is not an exact 0/1 Knapsack dynamic programming solution and does not guarantee a globally optimal selection.

### Algorithm 2: Kruskal's Minimum Spanning Tree

**Syllabus topic:** Greedy Algorithm / Minimum Spanning Tree / Graph Theory

**Purpose:** Connect all selected destinations with minimum total edge weight.

**Working:**
1. Represent selected destinations as graph vertices.
2. Represent distances between destinations as weighted edges.
3. Sort edges by increasing distance.
4. Select the smallest edge that does not form a cycle.
5. Continue until the Minimum Spanning Tree is formed.

**Example:**

Consider four destinations:

- A to B = 4 km
- A to C = 3 km
- B to C = 2 km
- B to D = 5 km
- C to D = 6 km

Kruskal's algorithm selects:

- B–C = 2 km
- A–C = 3 km
- B–D = 5 km

Minimum Spanning Tree total = **10 km**.

**Complexity:**

For a complete graph with `V` vertices and `E` edges:

Time Complexity: `O(E log E)`, including graph construction, `O(V² log V)` for a complete graph.

Space Complexity: `O(V²)` for the complete distance graph.

### Algorithm 3: DFS Preorder for TSP Approximation

**Syllabus topic:** Depth First Search / Graph Traversal / Travelling Salesperson Problem

**Purpose:** Generate a practical visiting order from the Minimum Spanning Tree.

**Working:**
1. Take the MST generated by Kruskal's algorithm.
2. Select the starting destination.
3. Perform Depth First Search.
4. Record vertices in preorder.
5. Append the starting point to create a round trip.
6. Calculate the total route distance.

**Example:**

Suppose the MST contains:

```text
      A
      |
      C
     / \
    B   D
```

Starting at A, a possible DFS preorder is:

`A → C → B → D`

The round-trip order becomes:

`A → C → B → D → A`

**Complexity:**

Time Complexity: `O(V + E)` for DFS, which is `O(V)` on a tree.

Space Complexity: `O(V)`.

**Note:** This is an MST-preorder TSP approximation method. The formal 2-approximation guarantee requires symmetric metric distances satisfying the triangle inequality. The actual road-distance data used by this application does not establish all those assumptions, so the implementation should not claim an unconditional 2-approximation guarantee.

### Algorithm 4: Dijkstra's Shortest Path Algorithm

**Syllabus topic:** Greedy Algorithm / Shortest Path / Graph Theory

**Purpose:** Find a minimum-travel-time path between railway stations.

**Working:**
1. Represent railway stations as graph vertices.
2. Represent railway connections as weighted edges.
3. Assign travel-time weights to the connections.
4. Start from the source station with distance zero.
5. Use a priority queue to process the station with the smallest known distance.
6. Update neighbouring stations when a shorter path is found.
7. Continue until the destination is reached.

**Example:**

Consider the railway network:

| Connection | Travel Time |
|---|---:|
| A–B | 5 min |
| A–C | 2 min |
| C–B | 1 min |
| B–D | 4 min |
| C–D | 8 min |

Possible routes from A to D:

- A → B → D = 9 minutes
- A → C → D = 10 minutes
- A → C → B → D = 7 minutes

Dijkstra selects:

`A → C → B → D`

Minimum travel time = **7 minutes**.

**Complexity:**

Let:
- `V` = number of railway stations
- `E` = number of railway connections

Time Complexity: `O((V + E) log E)` using a priority queue.

Space Complexity: `O(V + E)`.

The implementation minimises railway travel time, not necessarily total journey distance.

## 5. Other Important Calculations

| Operation | Time Complexity | Space Complexity |
|---|---|---|
| Destination scoring | `O(n)` | `O(n)` |
| Entry-fee preparation | `O(n)` | `O(n)` |
| Road distance matrix processing | `O(V²)` | `O(V²)` |
| Destination removal for budget correction | `O(k)` | `O(k)` |
| Train fare slab calculation | `O(F)` | `O(1)` |
| Road transport fare estimation | `O(1)` | `O(1)` |
| Budget percentage calculation | `O(1)` | `O(1)` |

Here, `n` is the number of available destinations, `k` is the number of selected destinations, `V` is the number of route locations, and `F` is the number of fare slabs.

## 6. Budget Management

The application calculates estimated costs for the group, including:

- Destination entry fees
- Transportation expenses
- Estimated group and per-person costs

If the planned itinerary exceeds the available budget, the backend can remove a destination based on its retention priority and rebuild the route.

This process repeats until the itinerary satisfies the budget or no further destinations can be removed.

Food expenses are not included in the current budget calculation.

## 7. Project Folder Structure

```text
AOC_GroupTripPlanner/
|
|-- mumbai_trip_backend/
|   |
|   |-- app/
|   |   |-- main.py
|   |   |-- planner.py
|   |   |
|   |   |-- algorithms/
|   |   |   |-- knapsack.py
|   |   |   |-- scoring.py
|   |   |   |-- mst.py
|   |   |   |-- tsp.py
|   |   |   |-- distance.py
|   |   |
|   |   |-- services/
|   |       |-- routing.py
|   |       |-- railway.py
|   |       |-- hybrid_transport.py
|   |       |-- transport.py
|   |       |-- transit.py
|   |       |-- geocoding.py
|   |
|   |-- requirements.txt
|
|-- mumbai-ui/
|   |
|   |-- src/
|   |   |-- components/
|   |   |-- lib/
|   |   |-- App.jsx
|   |
|   |-- package.json
|
|-- README.md
```

## 8. Installation and Execution

### Prerequisites

Install:
- Python 3
- Node.js and npm
- Visual Studio Code

### Step 1: Start the Backend

Open a terminal:

```bash
cd ~/AOC_GroupTripPlanner/mumbai_trip_backend
```

Create a virtual environment:

```bash
python3 -m venv venv
```

Activate it on macOS:

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

The backend should be available at:

`http://127.0.0.1:8000`

FastAPI documentation:

`http://127.0.0.1:8000/docs`

### Step 2: Start the Frontend

Open a second terminal:

```bash
cd ~/AOC_GroupTripPlanner/mumbai-ui
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Open the local frontend address printed by Vite in the terminal, commonly:

`http://localhost:5173`

Keep both terminals running while using the application.

## 9. Sample Application Input

Example trip-planning input:

| Parameter | Example |
|---|---|
| Starting Location | Bandra Railway Police Station |
| Budget Type | Per Person |
| Budget | ₹700 |
| Number of Travellers | 2 |
| Maximum Destinations | 5 |
| Transport Mode | Local Train + Auto |
| Transport Strategy | Cheapest |

The application processes these preferences and generates a suitable itinerary based on the available destination data and routing results.

## 10. Expected Output

The frontend displays:

1. Selected destinations.
2. Destination entry costs.
3. Estimated transport expenses.
4. Total group cost.
5. Per-person cost.
6. Route order and distance.
7. Interactive map with route markers.
8. Railway and road transportation details when applicable.
9. Algorithm and complexity explanations.

## 11. Limitations

- The greedy destination-selection method does not guarantee a globally optimal result.
- OSRM provides routing estimates, not guaranteed live Mumbai traffic conditions.
- Auto and taxi fares are estimates, not live meter quotations.
- Destination entry fees depend on the supplied dataset and may change.
- A zero estimated entry fee does not always guarantee free admission.
- Railway fares and schedules should be verified before travelling.
- The application depends on external routing and geocoding services.

## 12. Conclusion

The Mumbai Group Trip Planner demonstrates how Data Structures and Algorithms can be applied to a practical real-world problem.

It combines Greedy Algorithms, Minimum Spanning Tree, Depth First Search, Dijkstra's Shortest Path Algorithm, graph representation, and cost calculations in a full-stack web application.

The project provides a runnable model with a React frontend and Python FastAPI backend, demonstrating both theoretical algorithm concepts and their practical implementation.

## 13. Viva / Mini-Project Questions

**Q1. Which algorithms are implemented in the project?**

Greedy Knapsack heuristic, Kruskal's MST, DFS preorder for TSP approximation, and Dijkstra's shortest path algorithm.

**Q2. Why is Kruskal's algorithm used?**

It creates a minimum spanning tree connecting the selected destinations with minimum total edge weight.

**Q3. Why is Dijkstra's algorithm used?**

It finds the shortest travel-time path between railway stations using non-negative edge weights.

**Q4. Is the Knapsack implementation an exact solution?**

No. It is a greedy heuristic that selects destinations using cost, value, proximity, and diversity considerations.

**Q5. What is the role of the frontend?**

It collects user input and displays the generated itinerary, costs, transport details, and map.

**Q6. What is the role of the backend?**

It processes the request, loads data, executes algorithms, calculates costs, and returns the planned itinerary.

**Q7. Which programming languages are used?**

JavaScript for the React frontend and Python for the FastAPI backend.

**Q8. What is the purpose of the project?**

To demonstrate the practical implementation of syllabus-based algorithms in a working group-trip planning application.