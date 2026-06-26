# DSA Design

Priority queue:

- Location: `com.cleancity.pune.dsa.priority`
- Class: `ComplaintPriorityEngine`
- Score: `severity * 10 + supportCount * 3 + ageInHours + escalationBoost`
- Used by the manager dashboard.

Graph and Dijkstra:

- Location: `com.cleancity.pune.dsa.graph`
- Classes: `PuneRouteGraph`, `DijkstraRouteService`
- Nodes represent Pune locations.
- Edge weights represent approximate distance in kilometers.

HashMaps:

- Location: `com.cleancity.pune.dsa.lookup`
- Used for fast complaint ID and ward-location lookups.

Sorting:

- Location: `com.cleancity.pune.dsa.sorting`
- Used for manager dashboard table sorting by severity, support count, ward, status, or newest first.
