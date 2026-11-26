# City Traffic Congestion & Peak Density Dashboard: Jira Implementation Plan

## 1. Project Overview & Architecture Blueprint

### 1.1 Problem Statement
Traffic management authorities and field traffic police currently lack real-time and historical analytical visibility into recurring bottleneck zones, congestion onset patterns, and peak traffic periods. Existing monitoring relying primarily on static CCTV feeds or ad-hoc radio reports prevents proactive deployment of traffic personnel.

Furthermore, access to live municipal traffic feeds, camera metadata, and emergency corridors requires strict, audited, and role-based authentication to prevent unauthorized tampering or data exposure.

### 1.2 Solution Objective
Build a centralized **City Traffic Density & Peak Period Analytics Dashboard** equipped with:
- **Secure Police Authentication & Authorization (SSO, MFA, Precinct Scoping, Audit Trails).**
- Spatial GIS Heatmaps visualizing density levels across city corridors and intersections.
- Temporal time-sliders, hour-by-hour playback, and day-of-week historical comparisons.
- Automated identification and ranking of recurring bottleneck zones.
- Command-center view optimized for high-density monitors and field tablet accessibility.

---

## 2. Sprint Roadmap (5 Sprints / 10 Weeks)

| Sprint | Phase & Focus | Primary Deliverables | Target Milestone |
| :--- | :--- | :--- | :--- |
| **Sprint 1** | Security, Login, SSO & Role Access | Login portal, MFA (TOTP/SMS), RBAC middleware, Audit logging, PostGIS setup | Auth & Security verification passing |
| **Sprint 2** | Ingestion & Spatial Preprocessing | Data dictionary, spatial schema, baseline UI design tokens, CI/CD pipeline | Pipeline ingest test passing |
| **Sprint 3** | Core GIS & Dynamic Spatial Heatmap | Mapbox/MapLibre integration, real-time vector layers, junction inspection drawers | Live map rendering 60 FPS |
| **Sprint 4** | Temporal Playback & Peak Detection | 24-hr time scrubber, historical time-bucket SQL aggregations, playback animation | Peak analysis functional |
| **Sprint 5** | Bottlenecks, Field Tablet & Police UAT | Recurring choke-point ranking, PDF shift reports, role-based tablet view, UAT | Production deployment |

---

## 3. Jira Work Breakdown Structure (Epics, Stories & Role-Based Tasks)

---

### EPIC 0: Secure Authentication, Multi-Factor Auth (MFA) & Role-Based Access Control (`EPIC-0`)
*Goal: Provide a hardened, compliant login and authorization portal tailored to police personnel across hierarchy ranks (Command HQ, Division Chiefs, Field Officers).*

#### Story 0.1: Police Department Secure Login, SSO & Multi-Factor Authentication (`TRAF-001`)
> **As a** Police Department Officer or Command Staff,  
> **I want** to securely authenticate into the Traffic Dashboard using my Department ID / Police SSO with Multi-Factor Authentication (MFA),  
> **So that** unauthorized personnel cannot access sensitive live city surveillance and traffic flow data.

- **Acceptance Criteria**:
  - Supports credential login (Badge ID/Email + Password) and Department SSO (SAML 2.0 / OpenID Connect).
  - Mandatory Multi-Factor Authentication (MFA) via TOTP Authenticator app or Gov SMS/Email OTP.
  - Rate limiting: Account locks for 15 minutes after 5 consecutive failed attempts.
  - Active session timeout after 30 minutes of inactivity with a 2-minute renewal warning prompt.
  - Secure session storage using HTTP-only, SameSite, Secure JWT cookies.

##### Role-Based Task Breakdown:
1. **Business Analyst (BA)**:
   - `TRAF-002`: Define government/police security compliance requirements, password complexity policies, and lockout rules.
   - `TRAF-003`: Map departmental user roles (`SuperAdmin`, `CommandHQ_Commander`, `Division_Chief`, `Field_Patrol_Officer`, `Traffic_Analyst`) to permission boundaries.
2. **UI/UX Designer**:
   - `TRAF-004`: Design command-center dark themed Login Screen with Department Branding, Badge ID input, and SSO sign-in button.
   - `TRAF-005`: Design 6-digit MFA OTP Verification screen with countdown resend timer.
   - `TRAF-006`: Design Inactivity Warning Modal ("Session Expiring in 120s - Keep Working / Logout") and Account Locked error states.
3. **Developer**:
   - `TRAF-007`: Build Authentication Microservice supporting OAuth2 / OIDC and local Argon2id password hashing.
   - `TRAF-008`: Implement TOTP / SMS OTP verification endpoints with token rotation and Redis rate-limiting.
   - `TRAF-009`: Build frontend Login page, MFA challenge screen, and silent token refresh Axios/Fetch interceptor.
4. **QA Tester**:
   - `TRAF-010`: Perform brute-force attack testing to ensure rate-limiting and account lockout trigger after 5 invalid attempts.
   - `TRAF-011`: Verify MFA bypass prevention (direct URL manipulation, expired OTP reuse, replay attacks).
   - `TRAF-012`: Validate automatic session termination and token revocation upon logout or inactivity.

---

#### Story 0.2: Role-Based Geospatial Access Control & Security Audit Logging (`TRAF-020`)
> **As a** Police Internal Security Auditor,  
> **I want** the system to restrict map views according to officer precinct assignments and log every login and data export event,  
> **So that** audit trails are maintained for compliance and regulatory oversight.

- **Acceptance Criteria**:
  - `Field_Patrol_Officer` is strictly limited to their assigned precinct bounding box.
  - `CommandHQ_Commander` has city-wide clearance.
  - Every login attempt (success/failure), password reset, and PDF/CSV export is recorded with IP address, timestamp, and Officer ID in an immutable audit log.

##### Role-Based Task Breakdown:
1. **Business Analyst (BA)**:
   - `TRAF-021`: Document precinct-level data access governance rules and statutory retention period for security audit logs (180 days).
2. **UI/UX Designer**:
   - `TRAF-022`: Design "Access Restricted / Switch Jurisdiction" indicator for field officers attempting out-of-precinct queries.
   - `TRAF-023`: Design Administrator Audit Log Viewer with filterable event table (User, Event Type, Timestamp, IP).
3. **Developer**:
   - `TRAF-024`: Implement RBAC middleware enforcing precinct-scoped spatial queries (`WHERE precinct_id = :user_precinct`).
   - `TRAF-025`: Build asynchronous audit logging service recording all security-relevant transactions into an append-only audit database.
4. **QA Tester**:
   - `TRAF-026`: Verify horizontal privilege escalation prevention (e.g. Field Officer attempting to query entire city or other precincts).
   - `TRAF-027`: Verify audit log integrity and ensure audit logs cannot be edited or deleted through application endpoints.

---

### EPIC 1: Traffic Data Ingestion & Spatial Preprocessing (`EPIC-1`)
*Goal: Establish continuous ingestion, normalization, and geographic aggregation of traffic speed, volume, and sensor/GPS telemetry.*

#### Story 1.1: Multi-Source Traffic Data Normalization & Ingestion Engine (`TRAF-101`)
> **As a** System Architect,  
> **I want** to ingest sensor feeds, GPS probes, and camera counting feeds into a unified spatial schema,  
> **So that** location and density metrics can be plotted consistently across city intersections.

- **Acceptance Criteria**:
  - Ingestion pipeline handles at least 1,500 records/sec with < 2 second latency.
  - Geo-coordinates adhere to standard WGS84 (`latitude`, `longitude`).
  - Output metrics normalize into Density Indices: *Free Flow (0-25%)*, *Moderate (26-50%)*, *Congested (51-75%)*, *Gridlock (76-100%)*.

##### Role-Based Task Breakdown:
1. **Business Analyst (BA)**:
   - `TRAF-102`: Coordinate with Municipal Traffic Department to document feed specs (Loop detectors, GPS probes, CCTV automated plate/car counters).
   - `TRAF-103`: Define business rules for calculating Congestion Index from speed vs. capacity limits.
2. **UI/UX Designer**:
   - `TRAF-104`: Define standardized color tokens and visual scales for density thresholds (color-blind safe: Green, Amber, Orange, Crimson, Deep Purple).
3. **Developer**:
   - `TRAF-105`: Implement streaming/batch ingestion pipeline (e.g., Kafka / Node.js / Python FastStream).
   - `TRAF-106`: Create PostGIS spatial database schema with spatial indexing (`GIST` index on coordinates and corridors).
   - `TRAF-107`: Develop RESTful/WebSocket microservice emitting aggregated traffic density frames.
4. **QA Tester**:
   - `TRAF-108`: Write automated schema validation tests for incoming malformed GPS records.
   - `TRAF-109`: Execute ingestion stress tests verifying throughput under peak sensor burst loads.

---

### EPIC 2: Interactive GIS Heatmap & Density Visualization (`EPIC-2`)
*Goal: Provide traffic police with an interactive, multi-layer map rendering real-time and clustered traffic densities.*

#### Story 2.1: High-Performance Vector Map with Dynamic Density Heatmap Layer (`TRAF-201`)
> **As a** Traffic Police Command Officer,  
> **I want** an interactive digital map that renders density overlays and color-coded road segments,  
> **So that** I can immediately pinpoint which sectors and junctions are currently gridlocked.

- **Acceptance Criteria**:
  - Map renders smoothly at 60 FPS during zoom, pan, and layer toggles.
  - Color-coded road vectors update within 3 seconds of new data arrival.
  - Clicking any road segment displays a tooltip with corridor name, average speed, congestion level, and active vehicle count.

##### Role-Based Task Breakdown:
1. **Business Analyst (BA)**:
   - `TRAF-202`: Specify operational junction metadata required by field officers (Junction ID, Division name, Officer in Charge, CCTV links).
   - `TRAF-203`: Map out priority arterial roads and critical emergency corridors.
2. **UI/UX Designer**:
   - `TRAF-204`: Design map interface layout (dark mode command center theme with high-contrast road styling).
   - `TRAF-205`: Create micro-interactions for hover states, tooltip cards, and selected junction drawer.
3. **Developer**:
   - `TRAF-206`: Integrate Mapbox GL JS / MapLibre GL with custom WebGL vector layers for road geometries.
   - `TRAF-207`: Build frontend state management to manage filtered coordinates and live telemetry.
   - `TRAF-208`: Implement viewport bounding box queries (`ST_Contains`) on backend to load only visible geometries.
4. **QA Tester**:
   - `TRAF-209`: Verify cross-browser rendering (Chrome, Edge, Firefox, Safari) and hardware acceleration performance.
   - `TRAF-210`: Conduct boundary testing on map boundaries, coordinate drift, and zoom-level layer transitions.

---

### EPIC 3: Temporal Analysis & Congestion Time-Slider (`EPIC-3`)
*Goal: Empower traffic managers to scrub through time, analyze recurring hourly cycles, and identify peak congestion windows.*

#### Story 3.1: Temporal Scrubber & 24-Hour Congestion Playback (`TRAF-301`)
> **As a** Traffic Planning Analyst,  
> **I want** to scrub backward through time across hours and specific dates,  
> **So that** I can observe when congestion starts forming and which bottlenecks trigger downstream gridlock.

- **Acceptance Criteria**:
  - Interactive time-slider supports 15-minute granular steps across 24 hours.
  - Includes a "Play / Pause" animation control simulating traffic progression over time.
  - Supports comparison mode: Weekday Morning Peak (08:00 - 11:00) vs. Evening Peak (17:00 - 20:00).

##### Role-Based Task Breakdown:
1. **Business Analyst (BA)**:
   - `TRAF-302`: Define default peak operational windows (Morning Rush, School Pickup, Evening Rush, Weekend Late night).
   - `TRAF-303`: Document requirements for historical comparison metrics (e.g., Congestion Delta: Today vs. 4-Week Rolling Average).
2. **UI/UX Designer**:
   - `TRAF-304`: Design intuitive time-scrubber with mini-histogram showing overall city congestion intensity behind the scrubber bar.
   - `TRAF-305`: Design Playback HUD controls (Play/Pause, 1x/2x/4x speed toggle, Date Picker modal).
3. **Developer**:
   - `TRAF-306`: Build timeline playback controller with frame caching to prevent network stuttering during scrub.
   - `TRAF-307`: Develop historical time-bucket SQL aggregations (`date_trunc('minute', timestamp)`).
   - `TRAF-308`: Build comparative delta visualizer showing percentage deviations from historical norms.
4. **QA Tester**:
   - `TRAF-309`: Perform temporal accuracy testing: verify that historical data displayed corresponds exactly to the selected timestamp.
   - `TRAF-310`: Test timezone offset edge cases (DST, UTC vs. Local Time) and slider performance under high-volume queries.

---

### EPIC 4: Recurring Bottleneck Identification & Executive Analytics (`EPIC-4`)
*Goal: Automatically compute, rank, and report recurring choke points to optimize traffic police post deployment.*

#### Story 4.1: Automated Recurring Bottleneck Detection & Ranking Leaderboard (`TRAF-401`)
> **As a** Traffic Police Commissioner / DCP Traffic,  
> **I want** an automated leaderboard of the top 10 recurring congestion zones with duration metrics,  
> **So that** I can assign patrol officers and adjust traffic signal timings before peak hours begin.

- **Acceptance Criteria**:
  - Dashboard features a "Top Bottlenecks" panel filtered by City Zone / Precinct.
  - Each bottleneck item displays: Occurrence Frequency (e.g., 5 days/week), Average Delay Duration, and Peak Congestion Time.
  - Single-click action highlights the bottleneck directly on the GIS map.
  - Export capabilities in PDF and CSV format for executive briefings.

##### Role-Based Task Breakdown:
1. **Business Analyst (BA)**:
   - `TRAF-402`: Define mathematical definition of a "Recurring Bottleneck" (e.g., Congestion Index > 70% sustained for > 30 mins on >= 3 days per week).
   - `TRAF-403`: Draft report structure and KPIs required for daily police shift handovers.
2. **UI/UX Designer**:
   - `TRAF-404`: Design summary KPI cards (Average City Speed, Active Gridlocks, Peak Congestion Onset Time).
   - `TRAF-405`: Design printable and responsive PDF/Web layout for executive shift handover reports.
3. **Developer**:
   - `TRAF-406`: Create backend scheduled batch job evaluating rolling 7-day and 30-day bottleneck recurrences.
   - `TRAF-407`: Build frontend Hotspot Leaderboard component with sorting by severity, duration, and police division.
   - `TRAF-408`: Implement automated PDF / CSV report generation service.
4. **QA Tester**:
   - `TRAF-409`: Validate ranking logic against historical ground truth datasets provided by city planners.
   - `TRAF-410`: Verify export functionality across different filtered views and date intervals.

---

### EPIC 5: Field Usability & Tablet Deployment (`EPIC-5`)
*Goal: Ensure field tablet responsiveness and reliable operation under mobile conditions.*

#### Story 5.1: Responsive Field Tablet View (`TRAF-501`)
> **As a** Field Traffic Inspector on patrol,  
> **I want** a responsive tablet-optimized interface with access limited to my specific traffic zone,  
> **So that** I can quickly check my sector's traffic state on mobile patrol without visual clutter.

- **Acceptance Criteria**:
  - Touch-friendly controls with minimal tap targets of at least 48x48px on touchscreens.
  - Page load time < 2.0 seconds over 4G/LTE mobile networks.
  - Base map tiles cached locally for offline and low-bandwidth resilience.

##### Role-Based Task Breakdown:
1. **Business Analyst (BA)**:
   - `TRAF-502`: Conduct user walkthroughs with field officers to validate patrol vehicle dashboard mounts and ergonomics.
2. **UI/UX Designer**:
   - `TRAF-503`: Create responsive tablet layout adaptations with collapsible control panels.
   - `TRAF-504`: Perform contrast ratio validation (WCAG 2.1 AA) for outdoor sunlight visibility.
3. **Developer**:
   - `TRAF-505`: Optimize frontend bundle size and configure Service Worker / PWA caching for base map tiles.
4. **QA Tester**:
   - `TRAF-506`: Execute mobile/tablet responsiveness testing across varying viewport dimensions and 3G/4G network throttling.

---

## 4. Role Responsibility Matrix (RACI)

| Project Phase / Activity | Business Analyst (BA) | UI/UX Designer | Developer | QA Tester |
| :--- | :---: | :---: | :---: | :---: |
| **Authentication & Compliance (SSO/MFA)** | **Accountable (A)** | Responsible (R) | Responsible (R) | Consulted (C) |
| **Login & Security UI/UX Flows** | Consulted (C) | **Accountable (A)** | Responsible (R) | Consulted (C) |
| **Auth Microservice & Security Hardening**| Consulted (C) | Informed (I) | **Accountable (A)** | Consulted (C) |
| **Penetration & Auth QA Testing** | Informed (I) | Informed (I) | Responsible (R) | **Accountable (A)** |
| **Requirements & Spatial Metrics** | **Accountable (A)** | Consulted (C) | Consulted (C) | Informed (I) |
| **Map Vector UI & Scrubber Design** | Consulted (C) | **Accountable (A)** | Consulted (C) | Consulted (C) |
| **Spatial Ingestion & Temporal DB** | Consulted (C) | Informed (I) | **Accountable (A)** | Consulted (C) |
| **Bottleneck & Choke-point Algorithms** | **Accountable (A)** | Consulted (C) | **Accountable (A)** | Responsible (R) |
| **User Acceptance Testing (UAT)** | **Accountable (A)** | Responsible (R) | Responsible (R) | Responsible (R) |

---

## 5. Jira Ready CSV / Issue Import Table

| Issue Type | Key | Summary | Assignee Role | Status | Story Points | Sprint |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **Epic** | `EPIC-0` | Secure Authentication, MFA & Role-Based Access Control | Security Lead | **DONE** | - | Sprint 1 |
| Story | `TRAF-001` | Police Department Secure Login, SSO & Multi-Factor Auth (MFA) | Security Dev | **DONE** | 8 | Sprint 1 |
| Subtask | `TRAF-002` | Document police security compliance, password & lockout policies | Business Analyst | **DONE** | 3 | Sprint 1 |
| Subtask | `TRAF-003` | Map department hierarchy roles to permission boundaries | Business Analyst | **DONE** | 2 | Sprint 1 |
| Subtask | `TRAF-004` | Design command-center dark theme Login screen & SSO flow | UI/UX Designer | **DONE** | 3 | Sprint 1 |
| Subtask | `TRAF-005` | Design MFA OTP verification screen & countdown timer | UI/UX Designer | **DONE** | 2 | Sprint 1 |
| Subtask | `TRAF-006` | Design session timeout warning modal & locked account UI | UI/UX Designer | **DONE** | 2 | Sprint 1 |
| Subtask | `TRAF-007` | Implement OAuth2/OIDC & Argon2id auth backend service | Developer | **DONE** | 5 | Sprint 1 |
| Subtask | `TRAF-008` | Implement TOTP/SMS MFA endpoints & Redis rate limiting | Developer | **DONE** | 5 | Sprint 1 |
| Subtask | `TRAF-009` | Build frontend Login page, MFA challenge & token refresh | Developer | **DONE** | 5 | Sprint 1 |
| Subtask | `TRAF-010` | Execute brute force & account lockout penetration testing | QA Tester | **DONE** | 3 | Sprint 1 |
| Subtask | `TRAF-011` | Verify MFA bypass prevention & token replay security | QA Tester | **DONE** | 3 | Sprint 1 |
| Subtask | `TRAF-012` | Validate session inactivity timeout & token revocation | QA Tester | **DONE** | 2 | Sprint 1 |
| Story | `TRAF-020` | Role-Based Geospatial Access Control & Security Audit Logging | Fullstack Dev | **DONE** | 8 | Sprint 1 |
| Subtask | `TRAF-021` | Document precinct data access governance & audit log specs | Business Analyst | **DONE** | 2 | Sprint 1 |
| Subtask | `TRAF-022` | Design out-of-precinct access indicator & Audit Log Viewer UI | UI/UX Designer | **DONE** | 3 | Sprint 1 |
| Subtask | `TRAF-023` | Implement RBAC middleware with precinct-scoped queries | Developer | **DONE** | 5 | Sprint 1 |
| Subtask | `TRAF-024` | Build append-only security audit logging service | Developer | **DONE** | 3 | Sprint 1 |
| Subtask | `TRAF-025` | Perform privilege escalation & audit immutability testing | QA Tester | **DONE** | 3 | Sprint 1 |
| **Epic** | `EPIC-1` | Traffic Data Ingestion & Spatial Preprocessing | Tech Lead | **DONE** | - | Sprint 2 |
| Story | `TRAF-101` | Multi-Source Traffic Data Normalization & Ingestion Engine | Tech Lead | **DONE** | 8 | Sprint 2 |
| Subtask | `TRAF-102` | Document traffic sensor feeds and data dictionary | Business Analyst | **DONE** | 3 | Sprint 2 |
| Subtask | `TRAF-103` | Define density color scales and visual legend | UI/UX Designer | **DONE** | 2 | Sprint 2 |
| Subtask | `TRAF-104` | Build streaming ingestion pipeline & PostGIS schema | Developer | **DONE** | 5 | Sprint 2 |
| Subtask | `TRAF-105` | Create automated schema validation and load test suites | QA Tester | **DONE** | 3 | Sprint 2 |
| **Epic** | `EPIC-2` | Interactive GIS Heatmap & Density Visualization | Frontend Lead | **DONE** | - | Sprint 3 |
| Story | `TRAF-201` | High-Performance Vector Map with Dynamic Density Heatmap Layer | Fullstack Dev | **DONE** | 8 | Sprint 3 |
| Subtask | `TRAF-202` | Specify junction metadata fields & police operational requirements | Business Analyst | **DONE** | 2 | Sprint 3 |
| Subtask | `TRAF-203` | High-fidelity dark mode command center map UI design | UI/UX Designer | **DONE** | 5 | Sprint 3 |
| Subtask | `TRAF-204` | Mapbox GL vector layer & spatial bounding box query integration | Developer | **DONE** | 8 | Sprint 3 |
| Subtask | `TRAF-205` | Map rendering performance and multi-browser validation | QA Tester | **DONE** | 3 | Sprint 3 |
| **Epic** | `EPIC-3` | Temporal Analysis & Congestion Time-Slider | Fullstack Dev | **DONE** | - | Sprint 4 |
| Story | `TRAF-301` | Temporal Scrubber & 24-Hour Congestion Playback | Fullstack Dev | **DONE** | 8 | Sprint 4 |
| Subtask | `TRAF-302` | Define operational peak period windows and baseline metrics | Business Analyst | **DONE** | 2 | Sprint 4 |
| Subtask | `TRAF-303` | Design interactive time scrubber with activity density histogram | UI/UX Designer | **DONE** | 3 | Sprint 4 |
| Subtask | `TRAF-304` | Build playback animation engine and historical time-bucket queries | Developer | **DONE** | 8 | Sprint 4 |
| Subtask | `TRAF-305` | Temporal query accuracy, playback sync, and timezone testing | QA Tester | **DONE** | 3 | Sprint 4 |
| **Epic** | `EPIC-4` | Recurring Bottleneck Identification & Executive Analytics | Backend Dev | **DONE** | - | Sprint 5 |
| Story | `TRAF-401` | Automated Recurring Bottleneck Detection & Ranking Leaderboard | Fullstack Dev | **DONE** | 5 | Sprint 5 |
| Subtask | `TRAF-402` | Define mathematical bottleneck formula & executive report KPIs | Business Analyst | **DONE** | 2 | Sprint 5 |
| Subtask | `TRAF-403` | Design leaderboard cards and printable PDF shift report | UI/UX Designer | **DONE** | 3 | Sprint 5 |
| Subtask | `TRAF-404` | Implement recurrent choke-point algorithm & PDF export service | Developer | **DONE** | 5 | Sprint 5 |
| Subtask | `TRAF-405` | Ground-truth bottleneck validation & report generation testing | QA Tester | **DONE** | 3 | Sprint 5 |
| **Epic** | `EPIC-5` | Field Usability & Tablet Deployment | Fullstack Dev | **DONE** | - | Sprint 5 |
| Story | `TRAF-501` | Responsive Field Tablet View | Fullstack Dev | **DONE** | 5 | Sprint 5 |
| Subtask | `TRAF-502` | Conduct user walkthroughs with field officers for ergonomics | Business Analyst | **DONE** | 2 | Sprint 5 |
| Subtask | `TRAF-503` | Touch-optimized tablet UI & high-glare contrast testing | UI/UX Designer | **DONE** | 3 | Sprint 5 |
| Subtask | `TRAF-504` | Frontend bundle optimization & Service Worker PWA caching | Developer | **DONE** | 5 | Sprint 5 |
| Subtask | `TRAF-505` | Mobile tablet viewport & network throttling testing | QA Tester | **DONE** | 3 | Sprint 5 |
| **Epic** | `EPIC-6` | Tactical Emergency Corridor & Green-Wave Preemption | Tech Lead | **DONE** | - | Sprint 6 |
| Story | `TRAF-601` | Emergency Green-Wave Corridor Clearing & Signal Preemption | Fullstack Dev | **DONE** | 8 | Sprint 6 |
| Subtask | `TRAF-602` | [BA] Define green-wave corridor routing & signal preemption rules | Business Analyst | **DONE** | 2 | Sprint 6 |
| Subtask | `TRAF-603` | [UI/UX] Design green-wave activation modal & animated route vector | UI/UX Designer | **DONE** | 3 | Sprint 6 |
| Subtask | `TRAF-604` | [DEV] Build emergency preemption API & corridor traversal engine | Developer | **DONE** | 5 | Sprint 6 |
| Subtask | `TRAF-605` | [QA] Test preemption concurrency & queue clearing calculation | QA Tester | **DONE** | 3 | Sprint 6 |
| **Epic** | `EPIC-7` | Edge CCTV & ANPR Vehicle Density Ingestion | Tech Lead | **DONE** | - | Sprint 7 |
| Story | `TRAF-701` | Live Junction CCTV Video Stream & Optical Vehicle Counting | Fullstack Dev | **DONE** | 5 | Sprint 7 |
| Subtask | `TRAF-702` | [BA] Specify CCTV metadata, stream formats (HLS/RTSP) & frame rates | Business Analyst | **DONE** | 2 | Sprint 7 |
| Subtask | `TRAF-703` | [UI/UX] Design CCTV video player modal & optical flow vector overlays | UI/UX Designer | **DONE** | 3 | Sprint 7 |
| Subtask | `TRAF-704` | [DEV] Build camera proxy service & simulated optical flow feed | Developer | **DONE** | 5 | Sprint 7 |
| Subtask | `TRAF-705` | [QA] Test stream latency, playback resilience & camera status fallbacks | QA Tester | **DONE** | 3 | Sprint 7 |
| **Epic** | `EPIC-8` | Weather Inundation & Monsoon Risk Correlation | Tech Lead | **RESERVE** | - | Reserve |
| Story | `TRAF-801` | Monsoon Weather & Rain Inundation Congestion Correlation | Fullstack Dev | **RESERVE** | 5 | Reserve |
| Subtask | `TRAF-802` | [BA] Define waterlogging risk thresholds & low-lying underpass matrix | Business Analyst | **RESERVE** | 2 | Reserve |
| Subtask | `TRAF-803` | [UI/UX] Design precipitation intensity slider & flood risk badge HUD | UI/UX Designer | **RESERVE** | 3 | Reserve |
| Subtask | `TRAF-804` | [DEV] Implement rainfall telemetry overlay & dynamic speed downgrade | Developer | **RESERVE** | 5 | Reserve |
| Subtask | `TRAF-805` | [QA] Validate rain intensity calculations and corridor impact predictions | QA Tester | **RESERVE** | 3 | Reserve |
| **Epic** | `EPIC-9` | Automated Shift Handover Briefing & Chain-of-Custody Sign-off | Backend Dev | **RESERVE** | - | Reserve |
| Story | `TRAF-901` | Police Shift Handover Packet Generator with Digital Commander Sign-off | Fullstack Dev | **RESERVE** | 5 | Reserve |
| Subtask | `TRAF-902` | [BA] Formulate statutory shift handover structure & compliance checklist | Business Analyst | **RESERVE** | 2 | Reserve |
| Subtask | `TRAF-903` | [UI/UX] Design printable briefing layout & digital signature capture | UI/UX Designer | **RESERVE** | 3 | Reserve |
| Subtask | `TRAF-904` | [DEV] Build PDF briefing compiler & cryptographic audit logging | Developer | **RESERVE** | 5 | Reserve |
| Subtask | `TRAF-905` | [QA] Verify shift handover data accuracy & digital signature verification | QA Tester | **RESERVE** | 3 | Reserve |

