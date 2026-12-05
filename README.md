<img width="1470" height="956" alt="Screenshot 2026-12-05 at 3 37 47 PM" src="https://github.com/user-attachments/assets/cb417af3-9ab0-48ad-8a70-a0e3dbcb481e" /><img width="1470" height="956" alt="Screenshot 2026-12-05 at 3 37 51 PM" src="https://github.com/user-attachments/assets/dd7a7c9b-4323-4fbd-858f-5da7eb6142cf" /># Mumbai Group Trip Planner 🚆

A full-stack, algorithm-based travel planning application that helps groups plan budget-aware trips across Mumbai. Users can enter their starting location, budget, number of travellers, maximum destinations, and preferred transportation strategy.

The application generates a suitable itinerary, estimates destination and transportation expenses, plans the visiting order, compares direct road travel with local train and auto combinations, and displays the journey on an interactive map.

https://canva.link/mfb84evm0yzn47r

---

## 1. Project Overview

Planning a group trip involves selecting destinations, managing expenses, calculating transportation costs, and finding an efficient visiting order. Planning a complete round trip becomes even more challenging when multiple destinations and transportation options are involved.

**Mumbai Group Trip Planner** aims to simplify this process using Data Structures and Algorithms.

### Key Objectives

- Select suitable destinations based on the available budget.
- Consider group size and maximum destination limits.
- Calculate estimated destination entry fees.
- Generate an efficient destination visiting order.
- Include the return journey to the starting location.
- Compare direct auto travel with train + auto transportation.
- Calculate first-mile, railway fare, and last-mile expenses.
- Estimate total group and per-person transportation costs.
- Display the itinerary and route on an interactive map.

---

## 2. Technologies Used

| Component | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface |
| Programming Language | JavaScript | Frontend functionality |
| Styling | Tailwind CSS | Responsive styling |
| UI Components | shadcn/ui | Interface components |
| Backend | Python | Application logic |
| Backend Framework | FastAPI | REST API |
| Data Processing | Pandas | Dataset processing, if used |
| Graph Processing | NetworkX / Python graph structures | Graph operations, if used |
| Interactive Map | React Leaflet | Map visualization |
| Road Routing | OSRM | Road distances and route geometry |
| Geocoding | Nominatim | Location-to-coordinate conversion |
| Railway Network | JSON graph data | Railway stations and connections |
| Development Environment | Visual Studio Code | Development and debugging |

---

## 3. Application Architecture

The application follows a frontend-backend architecture.

### Frontend

The React frontend collects trip preferences and communicates with the backend through HTTP requests.

It displays:

- Trip summary
- Selected destinations
- Destination entry fees
- Estimated transportation expenses
- Journey order
- Return journey
- Direct auto versus train + auto comparison
- Railway fare breakdown
- Interactive route map

### Backend

The Python FastAPI backend performs the main planning and calculation operations.

Its responsibilities include:

1. Receiving and validating trip details.
2. Loading destination information.
3. Preparing destination scores and entry fees.
4. Selecting destinations using a greedy selection heuristic.
5. Retrieving geographical coordinates.
6. Calculating road distances.
7. Constructing and processing route graphs.
8. Generating a destination visiting order.
9. Calculating transportation costs.
10. Evaluating railway connections.
11. Comparing direct auto with train + auto.
12. Including the return journey in the total calculation.
13. Validating the estimated trip budget.
14. Returning the final itinerary as JSON.

### Application Workflow

```text
              USER
                |
                v
         REACT FRONTEND
                |
                | HTTP POST /plan
                v
          FASTAPI BACKEND
                |
                v
       DESTINATION PROCESSING
                |
                v
       GREEDY DESTINATION SELECTION
                |
                v
        LOCATION COORDINATES
                |
                v
         ROAD DISTANCE MATRIX
                |
                v
         GRAPH CONSTRUCTION
                |
                v
         MST + DFS PREORDER
                |
                v
         TRANSPORT PLANNING
                |
                +-------------------+
                |                   |
                v                   v
           DIRECT AUTO         TRAIN + AUTO
                                    |
                                    v
                             FIRST-MILE AUTO
                                    |
                                    v
                              RAILWAY FARE
                                    |
                                    v
                             LAST-MILE AUTO
                |                   |
                +---------+---------+
                          |
                          v
                 COST COMPARISON
                          |
                          v
                 RETURN JOURNEY
                          |
                          v
                  BUDGET VALIDATION
                          |
                          v
                    JSON RESPONSE
                          |
                          v
                 REACT RESULTS PAGE
                          |
             +------------+------------+
             |            |            |
             v            v            v
          ITINERARY      MAP       COST DETAILS
```

---

## 4. Algorithms and DSA Concepts

The project demonstrates important concepts from Data Structures and Algorithms.

### Algorithm 1: Greedy Knapsack Heuristic

**Syllabus topic:** Greedy Algorithms and Knapsack Problem

**Purpose:** Select suitable destinations while considering the available budget and maximum number of stops.

Each destination can have:

- Entry fee
- Destination value score
- Category
- Proximity information
- Category-diversity contribution

#### Working

1. Read the available destinations.
2. Calculate destination scores.
3. Evaluate destination costs and selection priorities.
4. Consider proximity and category diversity where supported.
5. Select suitable destinations while respecting the selection conditions.

#### Example

Suppose the destination-selection budget is ₹500.

| Destination | Entry Fee | Value Score |
|---|---:|---:|
| Gateway of India | ₹0 | 8 |
| Museum | ₹100 | 9 |
| Aquarium | ₹150 | 7 |
| Theme Attraction | ₹300 | 10 |

The algorithm evaluates the candidates and selects destinations according to its greedy priority and budget-related rules.

#### Complexity

Let:

- `n` = number of candidate destinations.
- `s` = number of selected destinations.

A possible implementation-specific bound is:

- **Time Complexity:** `O(n × s²)`
- **Space Complexity:** `O(n + s)`

The exact complexity depends on how destination scores and selection priorities are recalculated.

**Important:** This is a greedy heuristic inspired by the Knapsack Problem. It is not an exact dynamic-programming solution to 0/1 Knapsack and does not guarantee a globally optimal selection.

---

### Algorithm 2: Kruskal's Minimum Spanning Tree

**Syllabus topic:** Greedy Algorithms, Minimum Spanning Tree and Graph Theory

**Purpose:** Connect all selected destinations using a graph with minimum total edge weight.

The graph represents:

- Destinations as vertices.
- Distances between destinations as weighted edges.

#### Working

1. Construct a weighted graph.
2. Sort the edges by increasing weight.
3. Select the smallest edge.
4. Check whether adding the edge creates a cycle.
5. Add the edge if it does not create a cycle.
6. Continue until the spanning tree is formed.

#### Example

Consider four destinations:

| Connection | Distance |
|---|---:|
| A–B | 4 km |
| A–C | 3 km |
| B–C | 2 km |
| B–D | 5 km |
| C–D | 6 km |

Kruskal's algorithm selects:

- B–C = 2 km
- A–C = 3 km
- B–D = 5 km

**Total MST weight = 10 km**

#### Complexity

Let:

- `V` = number of vertices.
- `E` = number of edges.

- **Time Complexity:** `O(E log E)`
- **Space Complexity:** `O(V + E)` for graph storage and auxiliary structures.

For a complete graph, `E = V(V-1)/2`, giving:

- **Time:** `O(V² log V)`
- **Space:** `O(V²)`

---

### Algorithm 3: DFS Preorder Traversal

**Syllabus topic:** Depth First Search and Graph Traversal

**Purpose:** Generate a destination visiting order from the Minimum Spanning Tree.

#### Working

1. Take the generated MST.
2. Select the starting destination.
3. Perform Depth First Search.
4. Record vertices in preorder.
5. Append the starting destination to create a round trip.

#### Example

Consider the following tree:

```text
       A
       |
       C
      / \
     B   D
```

DFS preorder starting from A:

```text
A → C → B → D
```

Round-trip order:

```text
A → C → B → D → A
```

#### Complexity

- **Time Complexity:** `O(V + E)`
- **Space Complexity:** `O(V)`

For an MST, the number of edges is `V - 1`, so traversal takes `O(V)` time.

**Note:** MST preorder is an approximation technique for a Travelling Salesperson Problem-style route. The formal 2-approximation guarantee requires symmetric metric distances satisfying the triangle inequality. Real road-routing data does not automatically satisfy these assumptions.

---

### Algorithm 4: Dijkstra's Shortest Path Algorithm

**Syllabus topic:** Greedy Algorithms and Shortest Path

**Purpose:** Find a minimum-weight railway path between railway stations.

The railway network is represented as a graph:

- Stations are vertices.
- Railway connections are edges.
- Travel time is the edge weight.

#### Working

1. Represent railway stations as graph vertices.
2. Represent railway connections as weighted edges.
3. Set the source station's distance to zero.
4. Initialise a priority queue.
5. Process the station with the smallest known distance.
6. Update neighbouring stations when a shorter path is found.
7. Continue until the destination is reached.

#### Example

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

```text
A → C → B → D
```

**Minimum travel time = 7 minutes**

#### Complexity

Using a binary heap:

- **Time Complexity:** `O((V + E) log V)`
- **Space Complexity:** `O(V + E)`

The railway planner uses non-negative edge weights for shortest-path calculations.

---

## 5. Hybrid Transportation Comparison

One of the important features of the application is comparing direct auto travel with a combination of local train and auto.

The system evaluates transportation options for individual journey legs rather than assuming that one transportation method is best for the entire trip.

### Option A: Direct Auto

```text
Starting Location
        |
        v
    Direct Auto
        |
        v
    Destination
```

### Option B: Train + Auto

```text
Starting Location
        |
        v
  First-mile Auto
        |
        v
  Origin Railway Station
        |
        v
     Local Train
        |
        v
Destination Railway Station
        |
        v
  Last-mile Auto
        |
        v
    Destination
```

### Working

1. Receive the starting location and destination.
2. Retrieve their coordinates.
3. Calculate direct road distance.
4. Estimate direct auto cost.
5. Find nearby railway stations.
6. Identify a possible railway connection.
7. Calculate first-mile auto cost.
8. Calculate railway fare.
9. Calculate last-mile auto cost.
10. Calculate the complete hybrid transport cost.
11. Compare both options.
12. Select the recommended option based on the chosen transport strategy.

### Cost Formulas

Direct auto cost:

`C_direct = Direct Auto Cost`

Hybrid transport cost:

`C_hybrid = First-mile Cost + Railway Fare + Last-mile Cost`

For the cheapest strategy:

`C_recommended = min(C_direct, C_hybrid)`

---

## 6. Railway Fare and Group Cost Calculation

The railway comparison includes the cost of reaching the station, travelling by train, and reaching the final destination.

### Example

Suppose two people are travelling.

| Expense | Cost |
|---|---:|
| First-mile auto | ₹35 |
| Railway fare per person | ₹10 |
| Last-mile auto | ₹40 |
| Number of passengers | 2 |

#### Step 1: Calculate Group Railway Fare

`Railway Fare = Fare Per Person × Number of Passengers`

`= ₹10 × 2 = ₹20`

#### Step 2: Calculate Total Hybrid Cost

`Hybrid Cost = ₹35 + ₹20 + ₹40`

**Total Hybrid Cost = ₹95**

The railway fare is an estimate in the current implementation and should not be treated as a live verified ticket quotation.

### Important Terms

| Term | Meaning |
|---|---|
| First-mile cost | Starting location to origin railway station |
| Railway fare | Station-to-station fare |
| Last-mile cost | Destination railway station to final destination |
| Group railway fare | Individual fare multiplied by passenger count |
| Hybrid cost | First-mile + train fare + last-mile |

---

## 7. Round-Trip Journey Planning

The application processes each itinerary leg independently, including the final return journey.

### Example Journey

```text
Starting Location
       |
       v
Destination 1
       |
       v
Destination 2
       |
       v
Destination 3
       |
       v
Destination 4
       |
       v
Destination 5
       |
       v
Return to Starting Location
```

Each leg receives its own transport evaluation.

For example:

| Journey Leg | Transport Evaluation |
|---|---|
| Starting Point → Destination 1 | Direct auto / eligible train comparison |
| Destination 1 → Destination 2 | Direct auto / eligible train comparison |
| Destination 2 → Destination 3 | Direct auto / eligible train comparison |
| Destination 3 → Destination 4 | Direct auto / eligible train comparison |
| Destination 4 → Destination 5 | Direct auto / eligible train comparison |
| Destination 5 → Starting Point | Direct auto / eligible train comparison |

Short local journeys may skip railway comparison when train travel is not practical.

A journey ending at a railway station is also treated according to its actual endpoint and transport requirements.

### Total Round-Trip Transportation Cost

`Total Cost = Sum of Recommended Costs of All Journey Legs`

Mathematically:

`C_round_trip = C1 + C2 + C3 + ... + CL`

Where:

- `L` = total number of journey legs.
- `Ci` = recommended transportation cost of each leg.

This ensures that the return journey is included in the overall trip expenditure.

---

## 8. Transport Strategies

The backend supports transportation preferences.

| Strategy | Description |
|---|---|
| `cheapest` | Compare available options and select the cheaper one |
| `prefer_train` | Prefer train + auto when a suitable railway route exists |
| `direct_auto` | Use direct auto without railway comparison |

This provides flexibility for users who prioritise cost savings or transportation preference.

---

## 9. Budget Management

The application estimates group travel expenses, including:

- Destination entry fees.
- Direct road transportation.
- First-mile auto.
- Railway fare.
- Last-mile auto.
- Return journey transportation.

If the planned itinerary exceeds the available budget, the backend can remove a destination based on its retention priority and recalculate the route.

This process continues until the itinerary satisfies the budget or no further destinations can be removed.

Food expenses are not included in the current budget calculation.

### Group Cost and Per-Person Cost

`Per Person Cost = Total Group Cost / Number of Travellers`

For example:

- Total group cost = ₹1,200
- Travellers = 4

`Per Person Cost = ₹1,200 / 4 = ₹300`

---

## 10. Other Important Calculations

| Operation | Time Complexity | Space Complexity |
|---|---|---|
| Haversine distance calculation | `O(1)` | `O(1)` |
| Nearby station search | `O(V)` | `O(1)` auxiliary |
| Destination scoring | `O(n)` | `O(n)` |
| Complete road distance matrix | `O(V²)` | `O(V²)` |
| Kruskal MST | `O(E log E)` | `O(V + E)` |
| DFS traversal | `O(V + E)` | `O(V)` |
| Dijkstra with binary heap | `O((V + E) log V)` | `O(V + E)` |
| Cost comparison | `O(1)` | `O(1)` |
| Group fare multiplication | `O(1)` | `O(1)` |

Here:

- `n` = candidate destinations.
- `V` = graph vertices or stations.
- `E` = graph edges.

External API response time and network latency are additional costs not represented by local algorithmic Big-O complexity.

---

## 11. Project Folder Structure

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

---

## 12. Installation and Execution

### Prerequisites

Install the following:

- Python 3
- Node.js and npm
- Visual Studio Code

### Step 1: Start the Backend

Open a terminal:

```bash
cd ~/AOC_GroupTripPlanner/mumbai_trip_backend
```

Create a virtual environment if one does not already exist:

```bash
python3 -m venv .venv
```

Activate the virtual environment:

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend address:

`http://127.0.0.1:8000`

FastAPI interactive documentation:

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

Start the frontend:

```bash
npm run dev
```

Open the local address printed by Vite in the terminal. It is commonly:

`http://localhost:5173`

Keep both terminal windows running while using the application.

---

## 13. Sample Application Input

| Parameter | Example |
|---|---|
| Starting Location | Bandra Railway Police Station |
| Budget Type | Per Person |
| Budget | ₹700 |
| Number of Travellers | 2 |
| Maximum Destinations | 5 |
| Transport Mode | Local Train + Auto |
| Transport Strategy | Cheapest |

The application processes these preferences and generates an itinerary using the available destination, routing, and transport data.

---

## 14. Expected Application Output

The frontend displays:

1. Selected destinations.
2. Destination entry costs.
3. Estimated transportation expenses.
4. Total group cost.
5. Per-person cost.
6. Destination visiting order.
7. Return journey.
8. Road route and distance.
9. Interactive map with destination markers.
10. Direct auto versus train + auto comparison.
11. First-mile and last-mile expenses.
12. Estimated railway fare.
13. Transport recommendations for individual journey legs.

---

## 15. Limitations

- Greedy destination selection does not guarantee a globally optimal solution.
- MST-preorder route planning is an approximation, not an exact TSP solution.
- OSRM provides route estimates and does not automatically represent live Mumbai traffic.
- Auto fares are estimates and may differ from actual meter quotations.
- Destination entry fees depend on the supplied dataset and may change.
- A zero estimated entry fee does not always guarantee free admission.
- Railway fares are estimates and should be verified before travelling.
- Railway schedules and real-time delays are not necessarily available.
- The application depends on external geocoding and routing services.
- Food and other personal expenses are not included in the current budget calculation.

---

## 16. Conclusion

The Mumbai Group Trip Planner demonstrates how Data Structures and Algorithms can be applied to a practical travel-planning problem.

The project combines greedy selection, graph representation, Minimum Spanning Tree, Depth First Search, shortest-path planning, geographical distance calculations and transportation cost optimisation.

Its hybrid transportation module compares direct auto travel with train and auto combinations, including first-mile cost, estimated railway fare and last-mile cost.

It also calculates each journey leg independently and includes the final return journey, helping groups understand their estimated complete transportation expenses.

The application provides a runnable full-stack model with a React frontend and Python FastAPI backend, demonstrating the practical implementation of algorithmic concepts.

---

## 17. Viva Questions and Answers

**Q1. Which algorithms are used in the project?**

Greedy destination selection, Kruskal's Minimum Spanning Tree, DFS preorder traversal and Dijkstra's shortest-path algorithm, subject to the corresponding implementations in the source code.

**Q2. Why is Kruskal's algorithm used?**

It constructs a minimum spanning tree by selecting minimum-weight edges without forming cycles.

**Q3. Why is DFS used?**

It traverses the MST and generates a destination visiting order.

**Q4. Is the TSP solution exact?**

No. MST preorder is used as an approximation technique.

**Q5. Why is Dijkstra's algorithm used?**

It finds a minimum-weight path between railway stations using non-negative edge weights.

**Q6. What is hybrid transportation?**

It combines road transportation and railway travel in one journey.

**Q7. What is first-mile cost?**

The cost of travelling from the starting location to the railway station.

**Q8. What is last-mile cost?**

The cost of travelling from the destination railway station to the final destination.

**Q9. How is railway fare calculated for a group?**

The estimated fare per passenger is multiplied by the number of travellers.

**Q10. Why is the return journey included?**

To calculate the complete round-trip transportation cost.

**Q11. What is the role of FastAPI?**

It connects the React frontend with the Python backend through REST API endpoints.

**Q12. Does the application use live traffic?**

No. OSRM supplies route estimates, but these are not necessarily live traffic predictions.

**Q13. What is the purpose of the project?**

To demonstrate the practical application of Data Structures and Algorithms in a working group travel-planning application.

---

**Project:** Mumbai Group Trip Planner  
**Type:** Full-Stack Web Application  
**Frontend:** React.js  
**Backend:** Python FastAPI  
**Main Focus:** Data Structures, Algorithms, Route Planning and Transportation Cost Optimisation
