# MobiliiQ — Traffic Congestion Intelligence Dashboard

**MobiliiQ** is an interactive urban traffic operations platform designed to help municipal traffic police and city planners identify recurring bottlenecks, understand peak congestion windows, monitor simulated field patrols, and dispatch available tactical response units.

> **Important Notice:** All vehicles, officers, GPS coordinates, recurrence metrics, and dispatch operations in this application are **simulated for demonstration purposes**. This application does not connect to physical police networks or live GPS tracking devices.

---

## Implementation Progress

### Phase 1: Backend Baseline
- **Node.js & Express HTTP Server**: Configured on port `3001` (configurable via `process.env.PORT`).
- **Static Asset Serving**: Serves the frontend application directly from the `./public` directory.
- **REST Endpoints**:
  - `GET /api/health`: Returns service health status, uptime, and simulated environment indicator.
  - `GET /api/state`: Returns a baseline JSON snapshot containing simulated corridors, units, and junctions.
- **Request Safety & Error Handling**:
  - JSON body parsing with a `1mb` size limit.
  - Error-handling middleware intercepting malformed JSON payloads (returns HTTP 400).
  - Explicit HTTP 404 handler for unknown `/api/*` routes.
  - Global 500 error handler.

### Phase 2: Simulated Field-Unit Movement (Active)
- **8 Simulated Field Units**:
  - 4 Patrol Cruisers (`CRUISER-CENTRAL-01`, `CRUISER-SOUTH-02`, `CRUISER-NORTH-01`, `CRUISER-EAST-01`)
  - 3 Traffic Motorcycle Interceptors (`BIKE-RESIDENCY-01`, `BIKE-HOSUR-02`, `BIKE-ORR-03`)
  - 1 Emergency Rapid Ambulance (`AMBULANCE-MED-01`)
- **Illustrative Bangalore Corridor Polylines**:
  - MG Road Arterial Corridor (`CORR-01`)
  - Richmond Road & Residency Corridor (`CORR-02`)
  - Outer Ring Road Tech Corridor (`CORR-03`)
  - Hosur Road Expressway Link (`CORR-04`)
  - Bellary Road / Airport Expressway (`CORR-05`)
- **Kinematics Engine**:
  - Continuous forward/reverse traversal along multi-vertex corridor polylines.
  - 1-second simulation tick advancing coordinates with forward azimuth bearing calculation.
  - Bounding box sanity checks restricting coordinates within `[12.80, 13.20] N` and `[77.40, 77.80] E`.
  - Guarded interval timer lifecycle preventing duplicate loops or resource leaks.
  - `GET /api/state` reflects live moving coordinates, heading, speed, fuel %, and status.

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18.0.0 or higher
- [npm](https://www.npmjs.com/) v9.0.0 or higher

---

## Installation & Setup

1. **Clone or open the project folder:**
   ```bash
   cd "Traffic Dashboard"
   ```

2. **Install project dependencies:**
   ```bash
   npm install
   ```

3. **Start the backend server:**
   ```bash
   npm start
   ```

   *For development with auto-reload (Node.js 18.11+):*
   ```bash
   npm run dev
   ```

4. **Access the application:**
   - **Dashboard UI:** [http://localhost:3001](http://localhost:3001)
   - **Health Endpoint:** [http://localhost:3001/api/health](http://localhost:3001/api/health)
   - **State Endpoint:** [http://localhost:3001/api/state](http://localhost:3001/api/state)

---

## API Reference

### 1. Health Check
- **Endpoint:** `GET /api/health`
- **Response:** `200 OK`
```json
{
  "status": "healthy",
  "service": "MobiliiQ Traffic Congestion Intelligence API",
  "version": "1.0.0",
  "uptimeSeconds": 18,
  "timestamp": "2026-10-24T09:32:00.000Z",
  "simulated": true,
  "phase": "Phase 1 - Backend Baseline",
  "activeCorridorsCount": 5,
  "activeUnitsCount": 5
}
```

### 2. State Snapshot
- **Endpoint:** `GET /api/state`
- **Response:** `200 OK`
```json
{
  "timestamp": 1774345000000,
  "simulated": true,
  "notice": "All telemetry, vehicles, and congestion metrics are simulated for demonstration purposes.",
  "corridors": [...],
  "units": [...],
  "junctions": [...]
}
```

---

## Project Structure

```text
Traffic Dashboard/
├── package.json        # Dependencies & start scripts
├── server.js           # Express REST API & static server (Port 3001)
├── README.md           # Setup, architecture & API documentation
├── public/             # Served static frontend assets
│   ├── index.html      # Command center markup
│   ├── styles.css      # SaaS design system tokens
│   └── app.js          # Client-side state & map rendering
├── data/               # Reference mock datasets
└── docs/               # PRD, specs, and design archives
```
