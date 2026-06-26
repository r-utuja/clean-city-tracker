# CleanCity Pune

CleanCity Pune is a full-stack municipal sanitation management portfolio project built with Java Spring Boot, MySQL, React, and explicit DSA modules.

## Structure

```text
backend/cleancity-api     Spring Boot REST API
frontend/cleancity-ui     React frontend
database                  MySQL schema and seed data
docs                      Architecture, API, DSA, and roadmap notes
```

## Backend

```bash
cd backend/cleancity-api
mvn spring-boot:run
```

Default API URL: `http://localhost:8080/api`

Update `src/main/resources/application.properties` with your local MySQL username and password before running against MySQL.

## Frontend

```bash
cd frontend/cleancity-ui
npm install
npm run dev
```

Default frontend URL: `http://localhost:5173`

## Demo Data

Run:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed-data.sql
```

Seed users:

- Citizen: `citizen@pune.in` / `password`
- Manager: `manager@pune.gov` / `password`

## DSA Highlights

- Priority Queue ranks unresolved complaints for manager attention.
- Graph + Dijkstra calculates shortest cleanup routes.
- HashMaps support fast lookup caches.
- Sorting powers dashboard views.
