# Product Requirements Document (PRD)
### MobiliiQ: Tactical Command Center & Spatial Telemetry Platform
**Document ID**: `DOC-PRD-2026-MOB-V3.4`  
**Classification**: `RESTRICTED // LAW ENFORCEMENT & ENGINEERING SPECIFICATION`  
**Status**: BASELINED // SPRINT 1–5 ACTIVE  
**Jira Project**: `MOB` (Epics `MOB-1` through `MOB-5`)  
**Lead Author**: Business Analyst (Lead)  
**Research Engine / AI Model**: Gemini 3.8 Flash (Google DeepMind)  
**Acting Role**: Business Analyst (Lead) & Lead Systems Architect  
**Core Delivery Team**: Business Analyst (Lead), UI/UX Designer, Developer, QA Analyst  

---

## Document Control & Technical Governance Sign-Off

| Team Role | Primary Ownership | Decision Status | Date Signed |
| :--- | :--- | :--- | :--- |
| **Business Analyst (Lead)** | Scope, Data Schema, Governance, Acceptance & Sign-off | **APPROVED** | 20-Oct-2026 |
| **UI/UX Designer** | HUD Wireframes, Map Tokens, Field Ergonomics | **APPROVED** | 21-Oct-2026 |
| **Developer** | Frontend Code, Real Road Corridors, Ingestion Engine | **APPROVED** | 22-Oct-2026 |
| **QA Analyst** | Test Execution Matrix, Security Audit, Regression Pass | **APPROVED** | 23-Oct-2026 |

### Document Revision History

| Revision | Date | Primary Team Role | Summary of Substantive Changes |
| :--- | :--- | :--- | :--- |
| **v1.0** | 22-Feb-2026 | **Business Analyst (Lead)** | Sprint 1 baseline: Defined police security compliance (MOB-6), RBAC boundaries (MOB-7), and data schema (MOB-39). |
| **v2.0** | 14-May-2026 | **UI/UX Designer** | Sprint 2 & 3 UI baseline: Created tactical dark HUD tokens, pulsating radar alert pins, and 420px sliding details drawer. |
| **v3.0** | 02-Aug-2026 | **Developer** | Sprint 4 code baseline: Integrated multi-coordinate road polylines, 24-hr temporal scrubber, and JSON mock telemetry feeds. |
| **v3.4** | 24-Oct-2026 | **QA Analyst** | Sprint 5 production sign-off: Validated mathematical bottleneck formula (MOB-29), field tablet usability, and regression pass. |

---

## 1. Product Overview & System Architecture

**MobiliiQ** is an enterprise, high-density Web GIS Command Center application engineered for municipal traffic police commissionerates, smart city operation centers, and municipal authorities. The platform aggregates live sensor feeds across metropolitan arterial corridors, monitors vehicular saturation indexes in real-time, surfaces recurrent peak bottlenecks through automated statistical modeling, and enforces statutory chain-of-custody for incident dispatch.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                 MOBILIIQ ARCHITECTURE                                  │
└────────────────────────────────────────────────────────────────────────────────────────┘

  [ Edge Telemetry Sources ]          [ Ingestion & Processing ]          [ Client Presentation ]
  • NTCIP 1202 Signal Controllers ──▶ [ Real-time Telemetry Normalizer ] ──▶ [ Tactical Dark HUD (100vw) ]
  • Induction Loop Detector Feeds ──▶ [ Sub-second Saturation Engine   ] ──▶ [ Leaflet GIS Dark Canvas   ]
  • Automated ANPR Camera Nodes   ──▶ [ Recurrent Bottleneck Scorer    ] ──▶ [ Sliding CCTV Drawer       ]
  • Field Patrol GPS Transponders ──▶ [ Security & Audit WORM Engine   ] ──▶ [ 24-Hr Temporal Scrubber   ]
```

---

## 2. User Personas & Department RBAC Boundaries

The platform strictly enforces four operational permission tiers tied to police rank and administrative jurisdiction (associated tickets: `MOB-6`, `MOB-7`, `MOB-34`):

| User Role | Jurisdiction Scope | Authorized Platform Actions | Security & UI Behavioral Constraints |
| :--- | :--- | :--- | :--- |
| **SuperAdmin / GovHQ** | System-Wide / All Divisions | System config, user provisioning, audit log retrieval, security policy override, global telemetry export. | Full write access; requires hardware token or 6-digit TOTP MFA verification on every login. |
| **CommandHQ_Commander** | City-Wide (All 5 Divisions) | Full multi-precinct visibility, manual signal cycle override, emergency green-wave trigger, shift briefing generation. | No geographic watermark; permitted to initiate inter-precinct field unit dispatches. |
| **Division_Chief** | Assigned Division (e.g. Central) | Division junction monitoring, patrol officer kiosk assignments, incident severity validation. | Out-of-precinct queries generate a prominent HUD watermark: *"PRECINCT CENTRAL SCOPED — OUT-OF-PRECINCT RESTRICTED"*. |
| **Field_Patrol_Officer** | Assigned Sub-Precinct | Ruggedized mobile tablet telemetry viewer, queue speed inspection, on-scene incident acknowledge. | Touch-optimized interface (min 48x48px tap targets); view restricted strictly to assigned intersection radius. |
| **Traffic_Analyst** | City-Wide (Read-Only) | Longitudinal trend scrubbing, bottleneck recurrence analysis, CSV/PDF report extraction. | Write controls, manual signal override, and dispatch buttons are disabled/hidden. |

---

## 3. Detailed Functional Requirements (Epics MOB-1 to MOB-5)

### 3.1 Hardened Police Authentication, MFA & Lockout (`MOB-1`, `MOB-6`, `MOB-7`, `MOB-34`)
- **Credential Validation**: System accepts Police Badge ID (format: `B-[0-9]{3}` or official departmental email) and password. Minimum 12 characters, including upper, lower, numeric, and special symbols.
- **Brute-Force Account Lockout**: Enforces account lockout upon **5 consecutive failed login attempts** within a rolling 5-minute window. Account remains locked for **15 minutes** with an immutable audit event (`AUTH_LOCKOUT_TRIGGERED`) dispatched to division IT.
- **Two-Factor TOTP Verification**: Successful primary credential validation displays a 6-digit TOTP modal with automatic input focus, digit auto-advance, and a 60-second resend countdown.
- **Session Timeout & Inactivity Countdown**: Standard JWT lifetime is 30 minutes. If inactive for 28 minutes, the HUD renders an un-dismissible 120-second renewal countdown modal. Failure to renew triggers cryptographic token revocation and immediate redirect to login.

### 3.2 GIS Command Center Map & Dynamic Road Corridors (`MOB-2`, `MOB-39`)
- **Spatial Engine**: Full-viewport Leaflet GIS canvas utilizing CARTO Dark Matter or Mapbox dark vector tiles. Supports smooth panning, continuous zoom (levels 11 to 18), and boundary constraining.
- **Junction Node Markers**: Renders 20 key metropolitan intersection markers. Nodes exceeding 80% saturation render a pulsating red CSS/SVG radar beacon (`#EF4444`). Nodes between 61–80% render hot orange (`#F97316`); 31–60% amber (`#F59E0B`); ≤30% emerald (`#10B981`).
- **Vector Road Corridors (Google Maps Style)**: Real multi-coordinate polylines tracing primary municipal arterials (MG Road, Outer Ring Road, Central Bus Stand / Railway Station approach, Richmond Road, Airport Expressway, Hosur Road).
- **Polyline Traffic Saturation Tiers**:
  - **Gridlock / Heavy Congestion**: Crimson (`#DC2626`), speed < 15 km/h, saturation > 80%.
  - **Moderate Delay**: Vibrant Amber (`#F59E0B`), speed 15–35 km/h, saturation 50–79%.
  - **Free Flow**: Emerald Green (`#10B981`), speed > 40 km/h, saturation < 50%.
- **Full-Screen Command Mode**: Dedicated toggle button (`F` key / UI icon) expanding map canvas to 100vw × 100vh with automated `map.invalidateSize()` execution.

### 3.3 Sliding Junction Telemetry Drawer & Live CCTV Feeds (`MOB-3`, `MOB-44`)
- **Drawer Activation**: Clicking any junction pin on the GIS map smoothly transitions a 420px wide telemetry drawer from the right edge (`transform: translateX(0)`).
- **Live Telemetry HUD**: Displays Junction ID, Division, Current Speed vs Free-Flow Speed, Delay Minutes, Vehicle Volume per Minute, and Capacity Saturation meter.
- **Live CCTV Video Snapshot**: Feeds real-time JPEG/HLS stream capture with camera pan-tilt-zoom status, camera ID, and frame timestamp.
- **Field Patrol Dispatch Action**: Dedicated button allowing Duty Commander to assign a specific field unit (e.g. *Insp. K. Varma, Badge B-104*) directly to the intersection, dispatching an automated incident alert.

### 3.4 24-Hour Temporal Scrubber & Rush-Hour Analytics (`MOB-4`, `MOB-23`)
- **Interactive Temporal Slider**: Bottom-docked 24-hour slider divided into 96 distinct 15-minute intervals (00:00 to 23:45).
- **Congestion Histogram Track**: Renders a high-resolution 24-hour city-wide congestion density histogram behind the scrubber, visually exposing morning peak (08:30–10:30 AM) and evening peak (17:30–20:00 PM) surges.
- **Live Time Synchronization**: Dragging the slider dynamically re-renders junction pin colors, polyline flow vectors, and telemetry metrics to reflect historical or simulated time-slice conditions. Includes a "Return to Live" snap button.

### 3.5 Recurrent Bottleneck Identification Engine (`MOB-5`, `MOB-29`)
The platform runs a continuous statistical bottleneck recurrence formula. An intersection is classified as a **Tier-1 Recurrent Bottleneck** when congestion exceeds 70% for ≥ 30 sustained minutes across ≥ 3 days per week:

```
Bottleneck Index (Bi) = [ (S_free - S_current) / S_free ] × [ Volume / Capacity ] × RecurrenceWeight
```

- **Interactive Bottleneck Ranking Table**: Dedicated table listing junctions sorted by Bottleneck Severity Score, Historical Recurrence Rate, Delay Minutes, and Peak Saturation Window.
- **Interactive Column Header Sorting**: Allows 1-click ascending/descending sorting across all analytical metrics.

### 3.6 Ready-to-Implement Reserve User Stories (Epics MOB-6 to MOB-9)

The following stories are preserved in active reserve and mapped to the Jira backlog for immediate implementation upon command:

#### 3.6.1 Emergency Green-Wave Corridor Clearing & Signal Preemption (`TRAF-601`, `EPIC-6`) — **STATUS: IMPLEMENTED & LIVE DEMO READY**
- **Functional Objective**: Enables Duty Commanders to trigger an emergency priority green-wave corridor between any two metropolitan points (e.g., Central HQ to Victoria Hospital or Kempegowda Airport Expressway).
- **Behavioral Contract**:
  - Dynamically computes the lowest-latency arterial corridor.
  - Renders an animated luminous emerald green-wave pulse vector on the GIS map.
  - Displays ETA clearing countdown and estimated queue dispersion time.
  - Automatically dispatches nearest motorcycle escort units to clear intermediate intersections.
- **Verification**: Verified via `/api/greenwave` WebSocket sync, emerald laser route polyline, and on-map emergency countdown HUD.

#### 3.6.2 Live Junction CCTV Video Stream & Optical Vehicle Counting (`TRAF-701`, `EPIC-7`) — **STATUS: IMPLEMENTED & LIVE DEMO READY**
- **Functional Objective**: Embeds live/simulated HLS camera streams within the junction telemetry inspector drawer.
- **Behavioral Contract**:
  - Displays camera pan-tilt-zoom (PTZ) status, camera node ID, and real-time frame timestamps.
  - Overlays optical flow velocity vectors and vehicle density bounding boxes.
  - Triggers automated alert badge when optical vehicle count per minute exceeds 120% of junction capacity.
  - Interactive multi-camera switcher across key city junctions with AI vehicle categorization and ANPR scanning rate.
- **Verification**: Verified via `/api/cctv/streams` endpoint, high-fps simulated optical canvas, PTZ control engine, and ANPR telemetry overlay.

#### 3.6.3 Monsoon Weather & Rain Inundation Congestion Correlation (`TRAF-801`, `EPIC-8`)
- **Functional Objective**: Ingests precipitation radar feeds to model waterlogging vulnerability and forecast speed degradation.
- **Behavioral Contract**:
  - Interactive precipitation intensity slider (0 to 100 mm/h).
  - Flags flood-vulnerable underpasses (Silk Board, Hebbal, Goraguntepalya) with high-priority flood warning badges.
  - Dynamically recalculates corridor free-flow speeds (reducing by up to 45% during intense rainfall events).

#### 3.6.4 Police Shift Handover Packet Generator with Digital Commander Sign-off (`TRAF-901`, `EPIC-9`)
- **Functional Objective**: Generates a tamper-proof statutory shift briefing handover document at end-of-shift.
- **Behavioral Contract**:
  - Compiles top 5 recurrent bottlenecks, unit dispatch log, average triage response latency, and critical incidents.
  - Captures digital officer sign-off signature with SHA-256 integrity hash.
  - 1-click export to printable PDF and CSV with immutable audit log recording.

---

## 4. Data Dictionary & Telemetry Ingestion Contract

Edge sensor aggregators dispatch standardized JSON packets over secure WebSockets (`wss://`) or REST endpoints conforming to the baselined schema (`data/traffic_schema.json`):

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "MobiliQ Traffic Junction Telemetry Schema",
  "type": "object",
  "required": [
    "junction_id", "name", "corridor", "division", "coordinates",
    "current_speed_kmh", "free_flow_speed_kmh", "vehicle_count_per_min",
    "capacity_limit", "congestion_pct", "status", "last_updated"
  ],
  "properties": {
    "junction_id": { "type": "string", "pattern": "^JNC-[0-9]{3}$" },
    "name": { "type": "string" },
    "corridor": { "type": "string" },
    "division": { "type": "string", "enum": ["Central", "North", "South", "East", "West"] },
    "coordinates": {
      "type": "object",
      "required": ["lat", "lng"],
      "properties": {
        "lat": { "type": "number", "minimum": -90, "maximum": 90 },
        "lng": { "type": "number", "minimum": -180, "maximum": 180 }
      }
    },
    "current_speed_kmh": { "type": "number", "minimum": 0 },
    "free_flow_speed_kmh": { "type": "number", "minimum": 10 },
    "vehicle_count_per_min": { "type": "integer", "minimum": 0 },
    "capacity_limit": { "type": "integer", "minimum": 10 },
    "congestion_pct": { "type": "integer", "minimum": 0, "maximum": 100 },
    "status": { "type": "string", "enum": ["free_flow", "moderate", "congested", "gridlock"] },
    "assigned_officer": {
      "type": "object",
      "properties": {
        "name": { "type": "string" },
        "badge_id": { "type": "string" }
      }
    },
    "last_updated": { "type": "string", "format": "date-time" }
  }
}
```

---

## 5. Non-Functional Requirements & Performance SLAs

| Quality Attribute | Target Performance SLA | Technical Implementation & Verification Strategy |
| :--- | :--- | :--- |
| **Client Cold-Start Latency** | **< 1.8 Seconds** | Bundle optimization, asynchronous loading of Leaflet vector tiles, local caching of static precinct boundary geoJSON. |
| **Map Invalidation & Re-render** | **< 250 Milliseconds** | Efficient DOM element updates; zero memory leaks during 8-hour continuous browser execution on command center wall displays. |
| **Edge Telemetry Ingest Concurrency** | **10,000 updates / sec** | Asynchronous event bus with batch debouncing; client throttles HUD updates to 60fps via `requestAnimationFrame`. |
| **Field Tablet Ergonomics** | **100% Touch Compliant** | All interactive targets strictly ≥ 48×48 CSS pixels; high-contrast anti-glare theme for direct outdoor sunlight readability. |
| **Security & Cryptographic Hashing** | **FIPS / OWASP Mandate** | Argon2id password hashing; TLS 1.3 enforced; HttpOnly, Secure, SameSite=Strict cookies; zero plaintext credentials in client storage. |

---

## 6. Quality Acceptance Gates & Sprint Sign-Off

Production deployment requires a 100% pass rate across the **QA Test Execution Matrix**:
- **SEC-01 (MFA & Lockout)**: 5 consecutive failed logins must trigger 15-minute lockout with audit event logged.
- **GIS-02 (Corridor Polyline)**: Vector polylines must change color synchronously when scrubbing the 24-hour temporal slider.
- **TEL-03 (Drawer Dispatch)**: Selecting an intersection pin must open the 420px drawer with zero layout shift on the GIS canvas.
- **AUD-04 (Chain of Custody)**: Exporting the Police Shift Briefing must generate a clean, verifiable report matching active shift metrics.

---

## 7. Research Methodology, AI Provenance & Technical Citations

> **AI Technical Engineering Provenance**:  
> This Product Requirements Document was researched, engineered, and technically specified by **Gemini 3.8 Flash** (Google DeepMind) operating as the **Business Analyst (Lead)** and **Lead Systems Architect**. The technical specifications integrate NTCIP telemetry schemas, NIST cybersecurity baselines, and Leaflet vector GIS engineering standards directly correlated with the MobiliiQ local source code.

### Primary Technical Standards & Official Citations

| Technical Specification | Standardizing Body / Source | Implemented Architecture Feature | Direct Official Link |
| :--- | :--- | :--- | :--- |
| **Traffic Sensor Telemetry** | NTCIP Joint Committee (AASHTO / ITE / NEMA) | NTCIP 1202: Standardized sensor feed normalization, speed telemetry, and JSON schema definition. | [https://www.ntcip.org/](https://www.ntcip.org/) |
| **Identity & Brute-Force Defense** | NIST (SP 800-63B) | Argon2id password hashing, 5-attempt/15-minute brute-force lockout, and 30-min session lifecycle. | [https://csrc.nist.gov/pubs/sp/800/63/b/upd1/final](https://csrc.nist.gov/pubs/sp/800/63/b/upd1/final) |
| **Time-Based MFA Verification** | IETF RFC 6238 | 6-digit TOTP verification modal with automatic input focus, digit auto-advance, and 60s countdown. | [https://datatracker.ietf.org/doc/html/rfc6238](https://datatracker.ietf.org/doc/html/rfc6238) |
| **Spatial Vector Formatting** | IETF RFC 7946 (GeoJSON) | Multi-coordinate arterial corridor polylines (MG Road, ORR, Hosur Road) with dynamic flow tiers. | [https://datatracker.ietf.org/doc/html/rfc7946](https://datatracker.ietf.org/doc/html/rfc7946) |
| **Law Enforcement Audit Logging** | NIST SP 800-53 / FBI CJIS Standard | 180-day WORM immutable audit trail for signal overrides, out-of-precinct queries, and dispatches. | [https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final](https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final) |
| **Web Mapping Architecture** | Leaflet.js Official Engineering Spec | Full-screen viewport mode, vector tile rendering, dynamic SVG pulsating radar beacons, and map invalidation. | [https://leafletjs.com/reference.html](https://leafletjs.com/reference.html) |
