# CleanCity Pune

**A civic sanitation tracker where citizens report garbage and drainage problems, and ward managers rank, assign and route cleanup teams.**

CleanCity Pune is a Data Structures and DBMS project. The heart of it is a priority queue that decides which complaint gets attention first, Dijkstra's algorithm that routes cleanup teams across a Pune road graph, and a normalised MySQL schema that tracks every complaint from report to resolution.

<!-- SCREENSHOTS: add 2–3 images here: manager dashboard (priority queue), route optimisation page, complaint form -->
<p align="center"><i>Screenshots coming soon</i></p>

---

## The problem

Municipal complaints usually wait in first-come, first-served order. A week-old overflowing drain near a school ends up behind a fresh report of loose litter. Managers also can't easily see which team is closest. CleanCity ranks complaints by urgency and computes the shortest route for the team assigned to each one.

## Features

**Citizens**
- Report an issue with ward, location, type, severity (1–5) and a photo
- Support existing complaints (each user once) to raise their priority
- Track the status of your own complaints

**Ward managers**
- Priority queue of open complaints, highest score first
- Assign cleanup teams and move complaints through a validated status workflow
- Shortest-route planner between Pune areas
- Dashboard and analytics with ward stats and status summaries (Chart.js)

## Data structures and algorithms

| What | Where it's used | Implementation |
|---|---|---|
| **Priority queue (binary heap)** | Ranks open complaints | `PriorityQueue` with a custom comparator. Score = `severity×10 + supports×3 + age in hours + 50 if escalated`. O(log n) per insert and extract. |
| **Graph (adjacency list)** | Road network between Pune areas | `Map<String, List<GraphEdge>>` with weighted, two-way edges |
| **Dijkstra's shortest path** | Route for a cleanup team | Min-heap of `(node, distance)` with path rebuilt from the previous nodes. O((V+E) log V). |
| **Hash maps** | O(1) lookups | `ConcurrentHashMap` complaint cache, ward and location lookups |
| **Finite state machine** | Complaint status workflow | Map of allowed transitions. Invalid moves are rejected with an `InvalidStatusTransitionException`. |
| **Comparator-based sorting** | Complaint tables | Sort by severity, supports, ward, status or date |

Code: [`backend/cleancity-api/src/main/java/com/cleancity/pune/dsa/`](backend/cleancity-api/src/main/java/com/cleancity/pune/dsa/), with unit tests for the priority engine and Dijkstra in [`src/test`](backend/cleancity-api/src/test/java/com/cleancity/pune/). More detail in [`docs/dsa-design.md`](docs/dsa-design.md).

## Database design

MySQL 8, normalised to 3NF, with 9 tables: `users`, `wards`, `locations`, `managers`, `complaints`, `complaint_support`, `cleanup_teams`, `assignments` and `status_history`.

- Foreign keys on every relationship, and a `CHECK` constraint keeps severity between 1 and 5
- `complaint_support` is a many-to-many join table that stops a user supporting the same complaint twice
- `status_history` keeps a full audit trail of who changed what, and when
- Indexes on `status`, `ward_id`, and a composite `(severity, support_count, created_at)` index for priority queries

Schema: [`database/schema.sql`](database/schema.sql). Seed data: [`database/seed-data.sql`](database/seed-data.sql). ER notes: [`database/er-diagram-notes.md`](database/er-diagram-notes.md).

## Architecture

```mermaid
flowchart LR
    UI[React + Vite SPA<br/>citizen and manager views] -->|REST /api| API[Spring Boot API<br/>controllers → services]
    API --> DSA[DSA modules<br/>priority queue · graph · Dijkstra · caches]
    API --> JPA[Spring Data JPA]
    JPA --> DB[(MySQL 8<br/>9 tables)]
    API -.->|optional| ML[FastAPI image triage<br/>experimental stub]
```

## Tech stack

- **Backend:** Java 17, Spring Boot 3.3, Spring Data JPA (Hibernate), Bean Validation, H2 for tests
- **Database:** MySQL 8
- **Frontend:** React 18, Vite, Chart.js
- **Experimental:** Python FastAPI service (see below)

## Run it locally

You need Java 17+, Maven, MySQL 8 and Node.js 18+.

**1. Database**
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed-data.sql
```

**2. Backend** (http://localhost:8080/api)

Database credentials are read from environment variables.
```bash
cd backend/cleancity-api
# Windows PowerShell: $env:DB_PASSWORD="your-mysql-password"
export DB_USERNAME=root DB_PASSWORD=your-mysql-password
mvn spring-boot:run
```

**3. Frontend** (http://localhost:5173)
```bash
cd frontend/cleancity-ui
npm install
npm run dev
```

**Demo accounts** (from the seed data; both use the password `password`):
- citizen: `citizen@pune.in`
- manager: `manager@pune.gov`

**Run the tests**
```bash
cd backend/cleancity-api && mvn test
```

## About the image-triage service

`ml-service/` is an early experiment and is not needed to run the app. It is a FastAPI endpoint that suggests a category from the photo's filename and basic image statistics, as a placeholder for a real image classifier.

## Project structure

```
backend/cleancity-api/   Spring Boot REST API, DSA modules, tests
frontend/cleancity-ui/   React single-page app
database/                schema, seed data, ER notes
docs/                    architecture, API design, DSA design, roadmap
ml-service/              experimental image-triage stub (optional)
```

## Challenges

- **A fair priority score:** severity alone ignores how long people have been waiting, and age alone ignores urgency. The score combines severity, community support, age and escalation, so old complaints rise steadily without overtaking urgent new ones too soon.
- **Keeping the status workflow honest:** status changes are checked against a transition map in the service layer and written to `status_history`, so the database can't end up with impossible histories such as RESOLVED → PENDING.
- **Schema design:** separating `complaint_support` and `status_history` into their own tables kept the `complaints` table in 3NF and made "one support per user" a database rule rather than an application check.

## Possible improvements

- Build the road graph from real map data (OpenStreetMap) instead of a fixed set of areas
- Replace the image-triage stub with a trained classifier
- Choose the nearest available team automatically, using multi-source Dijkstra
- Add integration tests against a test MySQL database

## Team

Built as a team project. Everyone worked across the backend, frontend and database.

## Status

Frontend builds cleanly. Backend and database setup not re-verified recently.
