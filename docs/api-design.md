# API Design

Base URL: `http://localhost:8080/api`

Implemented endpoint groups:

- `/auth`: register, login, current user lookup.
- `/users` and `/managers`: identity lookup.
- `/wards` and `/locations`: Pune ward/location data.
- `/complaints`: complaint creation, filtering, sorting, status updates, history.
- `/complaints/{id}/support`: duplicate-preventing citizen support.
- `/teams`: cleanup team listing and status updates.
- `/assignments`: manager-to-team complaint assignment.
- `/dashboard`: priority queue, ward summary, citizen and manager dashboards.
- `/routes`: Dijkstra shortest-path route optimization.

The API currently uses simple JSON requests and responses. JWT and stricter role checks are intentionally left as a v2 hardening step.
