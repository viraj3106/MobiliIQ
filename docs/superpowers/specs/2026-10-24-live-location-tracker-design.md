# MobiliiQ Live Location Tracker & Real-Time Congestion Engine — Master Design Specification

**Document ID**: `SPEC-2026-MOB-TRACKER-02`  
**Date**: 2026-10-24  
**Author**: Systems Architect & Lead Engineer  
**Status**: APPROVED // READY FOR BUILD  

---

## 1. Intent & Purpose

Incrementally enhance the existing MobiliiQ Traffic Intelligence Platform with an operational Frontend + Backend real-time spatial telemetry engine. This introduces:
1. **Simulated Live GPS Patrol & Emergency Tracking**: Realistic real-time transponder simulation for Bangalore traffic police cruisers, motorcycle interceptors, and emergency ambulances patrolling real road corridors.
2. **Dynamic Live Congestion Engine**: Continuous congestion score calculation across arterial corridors with clear severity thresholds (Low, Medium, High, Critical) and real-time road segment color shifts.
3. **Nearest-Unit Simulated Dispatch**: Algorithmic selection and assignment of the nearest available unit (by distance & ETA) to high-priority bottlenecks, displaying the designated unit and route.
4. **MobiliiQ Core Intelligence Integration**: Hotspot ranking via Priority Intelligence Score (PIS), 7-day x 24-hr Recurring Congestion Fingerprints, Peak-Hour comparison charts, Smart Action Queue, and explicit Data Source Indicators distinguishing simulated telemetry from verified baseline data.

---

## 2. Governed Specification Changes & Requirements

| No. | Area | Requirement | Implementation Specification |
| :--- | :--- | :--- | :--- |
| **1** | **Live Tracking** | Label vehicle locations as simulated live GPS | UI badge and tooltips explicitly state `SIMULATED LIVE GPS (TELEMETRY MOCK)`. |
| **2** | **Road Map** | Accurate Bangalore road coordinates | Use verified Bangalore arterial polyline coordinates (MG Road, ORR, Richmond Rd, Hosur Rd, Airport Expressway). Label simplified routes as simulated paths. |
| **3** | **Congestion Engine** | Consistent score & clear severity thresholds | Uniform 0–100 Congestion Score:<br>• **Low (0–39)**: Green `#10B981` (Free Flow, >40 km/h)<br>• **Medium (40–69)**: Amber `#F59E0B` (Moderate, 25–40 km/h)<br>• **High (70–84)**: Orange-Red `#EA580C` (Heavy, 15–25 km/h)<br>• **Critical (85–100)**: Crimson `#DC2626` (Gridlock, <15 km/h) |
| **4** | **Nearest-Unit Dispatch** | Distance/ETA based unit selection | Calculate Haversine distance and estimated arrival time (ETA) to select the nearest `PATROLLING` unit, animate route vector, and update status to `DISPATCHED` ➔ `ON_SCENE`. |
| **5** | **WebSocket Updates** | 1-second telemetry updates with marker reuse | Server broadcasts 1Hz delta packets. Frontend updates existing Leaflet `L.marker` positions and CSS `transform: rotate(...)` without recreating DOM nodes. |
| **6** | **Connection Fallback** | Graceful fail-safe with OFFLINE FALLBACK | When backend drops, status pill displays `OFFLINE FALLBACK` and local browser simulation takes over seamlessly. Restores live stream instantly when backend reconnects. |
| **7** | **Vehicle Markers** | Directional rotation & restrained flashing | Custom SVG vehicle hulls rotate to match road bearing. Dispatched units feature subtle, restrained emergency beacon pulses (clean SaaS styling). |
| **8** | **Junction Inspector** | Comprehensive hotspot telemetry | Drawer renders Congestion Severity badge, current vs free-flow speed, active dispatched units, PIS score breakdown, and recurring day/hour fingerprint. |
| **9** | **Security & Verification** | Origin validation & demo-scoped auth | Server validates WebSocket origin and sanitize incoming dispatch payloads. Auth login is treated as demo/simulation control. |
| **10** | **Testing** | Rigorous verification suite | Validate dispatch flow, WebSocket reconnection, offline fallback, marker performance, and multi-vehicle movement under load. |

---

## 3. MobiliiQ-Specific Features

- **Priority Intelligence Score (PIS)**:  
  $$\text{PIS} = (\text{Severity} \times 0.45) + (\text{Recurrence Rate} \times 0.35) + (\text{Deterioration Baseline} \times 0.20)$$  
  Rank hotspots with transparent attribution badges.
- **Recurring Congestion Fingerprint**:  
  7-day x 24-hour visual heat matrix displaying chronic day-of-week recurrence.
- **Peak-Hour Analysis**:  
  Interactive SVG / canvas chart comparing Weekday vs Weekend hourly volume profiles.
- **Smart Action Queue**:  
  Surfaces top-ranked choke points with immediate "Deploy Nearest Unit" button.
- **Data Source Indicator**:  
  Prominent header chip: `DATA STREAM: SIMULATED LIVE (SYNTHETIC TELEMETRY)`.

---

## 4. Architecture & Data Contracts

### 4.1 Backend Engine (`server.js`)
- **Port**: `3001` (Express + `ws`)
- **State Store**: In-memory tactical telemetry state with simulated road paths.
- **REST Endpoints**:
  - `GET /api/health` — Status, uptime, active units count, connection count.
  - `GET /api/state` — Full snapshot of units, corridors, and junctions.
  - `POST /api/dispatch` — Assign unit `{ unitId, junctionId, priority }`.
- **WebSocket Broadcast (1 Hz)**:
  - `INIT_STATE`: Full baseline on client connection.
  - `TELEMETRY_TICK`: Delta array of moving unit coordinates, headings, speeds, and corridor saturation shifts.
  - `DISPATCH_EVENT`: Immediate broadcast when a unit is deployed or reaches scene.

### 4.2 Frontend Architecture (`app.js`, `index.html`, `styles.css`)
- **Incremental Integration**: Keep existing MobiliiQ UI intact; add tactical vehicle layers, connection indicators, and live dispatch interactions.
- **WebSocket Manager**: Handles connection, heartbeat, delta ingestion, and fallback handover.

---

## 5. Recommended Build Order

```
┌────────────────────────────────────────────────────────┐
│  Phase 1: Backend Simulation                           │
│  • Express API + ws server (server.js, package.json)   │
│  • Kinematics engine along Bangalore corridor vectors  │
│  • 1Hz WebSocket delta broadcasts with origin check    │
└──────────────────────────┬─────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────┐
│  Phase 2: Live Dashboard Map                           │
│  • Leaflet tactical vehicle layer with SVG icons       │
│  • Directional heading rotation & restrained flashing  │
│  • 4-tier road severity colors (Green/Amber/Orange/Red)│
└──────────────────────────┬─────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────┐
│  Phase 3: Dispatch Workflow                            │
│  • Nearest-unit calculation (distance & ETA)           │
│  • One-click dispatch in Smart Action Queue & Inspector│
│  • Animated assignment route & status transition       │
└──────────────────────────┬─────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────┐
│  Phase 4: Intelligence, Hardening & Testing            │
│  • Data Source Indicator & Simulated Live GPS labels   │
│  • PIS attribution & Recurring Fingerprint integration │
│  • Offline fallback verification (seamless auto-switch)│
│  • Multi-vehicle performance testing                   │
└────────────────────────────────────────────────────────┘
```
