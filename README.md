# Clean City Tracker 🏙️

![Clean City Tracker](https://img.shields.io/badge/Status-Active-brightgreen)
![Java](https://img.shields.io/badge/Backend-Java_Spring_Boot-0f766e)
![React](https://img.shields.io/badge/Frontend-React_Vite-0284c7)
![Python](https://img.shields.io/badge/ML_Service-Python_FastAPI-38bdf8)
![MySQL](https://img.shields.io/badge/Database-MySQL_8.x-orange)

Clean City Tracker is a comprehensive, full-stack municipal sanitation management system designed to optimize the reporting, tracking, and resolution of civic cleanliness issues. 

It bridges the gap between citizens reporting issues (like garbage overflow or blocked drains) and the municipal workforce that cleans them up, using **Data Structures & Algorithms (DSA)** for intelligent routing and prioritization, and **Machine Learning** for automated image severity analysis.

## 🚀 Key Features

*   **Intelligent Prioritization:** Uses a custom Max-Heap Priority Queue to rank complaints based on severity, AI-verified confidence, community support, age, and escalation status.
*   **Optimal Routing:** Employs Dijkstra's Algorithm on a graph-based road network to calculate the shortest path for cleanup teams to reach incident locations.
*   **AI Image Analysis:** A Python FastAPI microservice analyzes uploaded photos of complaints to verify severity and classify the issue type without requiring heavy ML frameworks.
*   **Real-time Dashboard:** Manager dashboards for tracking ward-wise analytics and team assignments.
*   **Citizen Engagement:** Citizens can report issues, upload photos, and upvote/support existing complaints to increase their priority.

## 🛠️ Technology Stack

*   **Frontend:** React 18, Vite, CSS Custom Properties (Theming), Chart.js
*   **Backend:** Java 17, Spring Boot 3.3, Spring Data JPA, Hibernate
*   **Database:** MySQL 8.x (3NF Normalized, 9 tables)
*   **ML Microservice:** Python 3, FastAPI, Pillow (PIL)

## 📁 Project Structure

```text
├── backend/cleancity-api     # Spring Boot REST API & DSA modules
├── frontend/cleancity-ui     # React SPA frontend
├── ml-service/               # Python FastAPI Image Analysis service
├── database/                 # MySQL schema and seed data scripts
└── docs/                     # Architecture and documentation
```

## ⚙️ Local Development Setup

### 1. Database (MySQL)
Run the SQL scripts to create the schema and seed data:
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed-data.sql
```
*Note: Update `backend/cleancity-api/src/main/resources/application.properties` with your database credentials.*

### 2. Backend (Spring Boot)
```bash
cd backend/cleancity-api
mvn spring-boot:run
```
The API runs on `http://localhost:8080/api`

### 3. ML Service (Python)
```bash
cd ml-service
pip install fastapi uvicorn pillow python-multipart
python app.py
```
The ML service runs on `http://localhost:5000`

### 4. Frontend (React)
```bash
cd frontend/cleancity-ui
npm install
npm run dev
```
The UI runs on `http://localhost:5173`

## 🔐 Demo Accounts
*   **Citizen:** `citizen@pune.in` / `password`
*   **Manager:** `manager@pune.gov` / `password`

## 🧠 DSA Implementations
This project heavily features practical applications of Data Structures and Algorithms:
1.  **Graphs (Adjacency List):** Represents the city map.
2.  **Dijkstra's Algorithm:** Calculates the shortest cleanup route.
3.  **DFS with Backtracking:** Finds multiple alternative routes.
4.  **Priority Queue (Max-Heap):** Manages the manager's complaint queue.
5.  **HashMaps / ConcurrentHashMaps:** Used for O(1) in-memory caching.
6.  **Finite State Machine (FSM):** Enforces valid complaint status transitions.
