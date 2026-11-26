# MobiliiQ: Role-Wise Engineering & Implementation Prompts Compendium
### Master Repository of Generation & Architectural Prompts Segmented by Scrum Role
**Document ID**: `DOC-PROMPTS-2026-MOB-V1.0`  
**Classification**: `RESTRICTED // ENGINEERING EXECUTION SPECIFICATION`  
**Delivery Scope**: 2-Day Rapid Scrum Execution (Sprints 1 through 5)  
**Scrum Team Roles**: Business Analyst (Lead) • UI/UX Designer • Developer • QA Analyst  

---

## Executive Role & Ownership Matrix

| Scrum Role | Jira Tag | Core Functional Domain | Key Delivered Tickets |
| :--- | :--- | :--- | :--- |
| **1. Business Analyst (Lead)** | `[BA]` | Requirements, Police Governance, Data Schema, KPI Formulas | `MOB-6`, `MOB-7`, `MOB-34`, `MOB-39`, `MOB-44`, `MOB-23`, `MOB-29` |
| **2. UI/UX Designer** | `[UI/UX]` | Design Systems, Tactical Dark HUD, Map Tokens, Tablet Ergonomics | `MOB-8`, `MOB-40`, `MOB-45`, `MOB-24`, `MOB-30`, `MOB-49` |
| **3. Developer** | `[DEV]` | SPA Engine, Leaflet GIS Vectors, 24-hr Scrubber, Ingestion APIs | `MOB-9`, `MOB-41`, `MOB-46`, `MOB-25`, `MOB-31`, `MOB-33` |
| **4. QA Analyst** | `[QA]` | Security Lockout Gates, Map Tile Latency, Regression Matrix | `MOB-10`, `MOB-42`, `MOB-47`, `MOB-26`, `MOB-32`, `MOB-50` |

---

# Section 1: Business Analyst (Lead) Prompts
> **Role Mandate**: Defines operational boundaries, statutory police compliance, mock telemetry schemas, peak congestion formulas, and client acceptance criteria. Hands off baselined schemas and specifications to UI/UX Designer and Developer.

### Prompt BA-1: Police Security Governance & RBAC Policy Definition
* **Associated Tickets**: `MOB-6`, `MOB-7`, `MOB-34`
* **Target Sprint**: Sprint 1 (Kickoff)
* **Primary Deliverable**: `POLICE_SECURITY_COMPLIANCE_SPEC.md`
* **Consumer Roles**: UI/UX Designer • Developer • QA Analyst

```markdown
You are the Lead Business Analyst for a municipal police command center application ("MobiliiQ").
Draft the statutory police security compliance specification covering:
1. Credential Complexity: Minimum 12 characters, Argon2id cryptographic hashing, 90-day expiry.
2. Brute-Force Lockout Policy: Enforce 15-minute account lockout upon 5 consecutive failed login attempts within 5 minutes.
3. Session Lifecycle: 30-minute JWT session lifetime with an un-dismissible 120-second renewal countdown modal at minute 28.
4. Department RBAC Hierarchy: Map 5 distinct tiers: SuperAdmin (GovHQ), CommandHQ_Commander (City-wide), Division_Chief (Native Division only with cross-precinct HUD warning badge), Field_Patrol_Officer (Sub-precinct tablet view), and Traffic_Analyst (Read-only historical analytics).
5. Audit Governance: 180-day WORM immutable audit trail specification for shift handovers and signal overrides.
```

---

### Prompt BA-2: Municipal Traffic Sensor Telemetry & JSON Schema
* **Associated Tickets**: `MOB-39`, `MOB-44`
* **Target Sprint**: Sprint 2 & 3
* **Primary Deliverables**: `data/traffic_schema.json` • `data/traffic_junctions_mock.json`
* **Consumer Roles**: Developer • QA Analyst

```markdown
Design an enterprise JSON draft-07 telemetry schema and a realistic 20-junction municipal dataset for MobiliiQ:
1. Core Fields: junction_id (JNC-001 to JNC-020), name, corridor, division (Central, North, South, East, West), WGS-84 coordinates (lat, lng).
2. Live Metrics: current_speed_kmh, free_flow_speed_kmh, vehicle_count_per_min, capacity_limit, congestion_pct (0-100), and status ("free_flow", "moderate", "congested", "gridlock").
3. Police Metadata: assigned_patrol_officer (Name, Badge ID), CCTV camera stream link, and corridor arterial relationship.
4. 24-Hour Congestion Profile: Provide 24 hourly congestion percentages modeling realistic morning rush hour (08:30-10:30) and evening rush hour (17:30-20:00) spikes.
```

---

### Prompt BA-3: Mathematical Bottleneck Index & Shift Briefing Template
* **Associated Tickets**: `MOB-23`, `MOB-29`, `MOB-35`
* **Target Sprint**: Sprint 4 & 5
* **Primary Deliverables**: `POLICE_SHIFT_BRIEFING_TEMPLATE.md` • Bottleneck Formula Specification
* **Consumer Roles**: UI/UX Designer • Developer

```markdown
Formulate the operational metrics and briefing specifications for municipal police commanders:
1. Operational Peak Windows: Define Morning Peak (08:00 - 11:00 AM) and Evening Peak (05:00 - 08:00 PM).
2. Mathematical Bottleneck Index Formula:
   Bi = [ (Speed_free - Speed_current) / Speed_free ] * [ Volume / Capacity ] * Recurrence_Weight
   Classify an intersection as a Tier-1 Recurrent Bottleneck if congestion exceeds 70% for >= 30 sustained minutes across >= 3 days per week.
3. Police Shift Briefing Handover: Create a sanitized, print-ready markdown template capturing: active shift sector status, high-priority gridlock locations, deployed patrol units, and signal preemption overrides.
```

---

# Section 2: UI/UX Designer Prompts
> **Role Mandate**: Designs command center layout, visual design tokens, interactive map symbology, responsive tablet viewports, and high-fidelity modal states. Ensures 48x48px touch ergonomics for rugged patrol tablets.

### Prompt UI-1: Tactical Dark Command Center & Police MFA Wireframes
* **Associated Tickets**: `MOB-8`, `MOB-40`
* **Target Sprint**: Sprint 1 & 2
* **Primary Deliverables**: Login wireframes • Color design tokens • MFA modal states
* **Consumer Roles**: Developer

```markdown
Design the tactical dark-mode visual system for MobiliiQ:
1. Palette: Deep obsidian canvas (#0B0F19), glassmorphic card surfaces (#111827 with 1px solid #1E293B border and backdrop-filter: blur(12px)), high-contrast text (#F8FAFC).
2. Traffic Status Accents:
   - Free Flow (0-30%): Neon Emerald Green (#10B981)
   - Moderate (31-60%): Vivid Amber (#F59E0B)
   - Congested (61-80%): Hot Orange-Red (#F97316)
   - Gridlock (81-100%): Pulsating Crimson (#EF4444) with radar animation
3. Hardened Police Login Screen:
   - Department Crest header, Badge ID input, Division Precinct selector, and Gov SSO button.
   - 6-digit TOTP Verification Modal with individual box auto-focus styling and 60-second countdown.
   - Account Locked Banner: High-contrast crimson alert with countdown timer.
```

---

### Prompt UI-2: Sliding Telemetry Drawer & 24-Hour Temporal Scrubber HUD
* **Associated Tickets**: `MOB-45`, `MOB-24`, `MOB-30`
* **Target Sprint**: Sprint 3 & 4
* **Primary Deliverables**: Drawer UI specifications • Temporal Scrubber HUD component styles
* **Consumer Roles**: Developer

```markdown
Design the sliding inspector drawer and bottom temporal control bar for command monitors:
1. Sliding Junction Telemetry Drawer:
   - 420px right-hand slide-over panel with smooth easing.
   - Live CCTV video snapshot container with camera ID and timestamp overlay.
   - Radial Speedometer gauge comparing current speed against free-flow speed.
   - "Dispatch Field Unit" tactical action button with officer assignment badge.
2. 24-Hour Temporal Scrubber HUD:
   - Bottom floating glass bar with 24-hour track and 15-minute tick marks.
   - Embedded background mini-histogram displaying aggregate city congestion intensity with rush hour peaks (08:30-10:30 AM and 17:30-20:00 PM).
   - Play/Pause toggle button, playback speed pills (1x / 2x / 4x), and "Snap to Live" button.
3. Top Recurring Bottlenecks Leaderboard:
   - Ranked list showing Severity Pill, Recurrence Rate, Delay Minutes, and 1-click focus trigger.
```

---

### Prompt UI-3: Enterprise SaaS Light Theme Refactoring & Tablet Ergonomics
* **Associated Tickets**: `MOB-49` & SaaS Design System Transformation
* **Target Sprint**: Sprint 5
* **Primary Deliverables**: `styles.css` light theme tokens • Responsive tablet breakpoints
* **Consumer Roles**: Developer • QA Analyst

```markdown
Refactor MobiliiQ into a crisp, modern Enterprise SaaS UI (Light Mode) optimized for police patrol tablets:
1. Color Tokens: Canvas #F8FAFC, Surface #FFFFFF with fine #E2E8F0 borders, Professional Navy sidebar #0C192C with Royal Blue #2563EB active indicators.
2. Field Tablet Ergonomics:
   - Strict adherence to minimum 48x48 CSS pixel touch targets for all interactive buttons and chips.
   - High-contrast anti-glare typography for direct outdoor sunlight readability.
   - Out-of-Precinct Watermark Badge: Prominent amber pill ("PRECINCT CENTRAL SCOPED - OUT-OF-PRECINCT RESTRICTED") displayed when an officer inspects external junctions.
```

---

# Section 3: Developer Prompts
> **Role Mandate**: Builds client application logic, Leaflet GIS integration, multi-coordinate road corridor vectors, 24-hr temporal playback loop, bottleneck calculation engine, and client-side CSV/PDF exports.

### Prompt DEV-1: Authentication State Engine & Lockout Timer
* **Associated Tickets**: `MOB-9` & Security Compliance Spec
* **Target Sprint**: Sprint 1
* **Primary Deliverables**: `app.js` authentication module • Session inactivity timer
* **Consumer Roles**: QA Analyst

```markdown
Implement the client-side authentication and session security engine in app.js:
1. Credential Check: Validate Badge ID against mock police directory.
2. Brute-Force Lockout: Maintain failed attempt counter in localStorage. Trigger 15-minute countdown on 5th consecutive failure and render the account locked banner.
3. MFA TOTP: Auto-advance cursor across 6 input boxes on digit entry; handle backspace auto-reverse; manage 60-second resend countdown.
4. Session Timeout: Initialize 30-minute JWT session token. Detect user idle state (mouse/keyboard events); at minute 28, trigger the un-dismissible 120-second warning modal. Redirect to login on expiration.
```

---

### Prompt DEV-2: GIS Leaflet Map, Pulsating Radar & Road Polylines
* **Associated Tickets**: `MOB-41`, `MOB-7` (Vector Polylines), `MOB-46`
* **Target Sprint**: Sprint 2 & 3
* **Primary Deliverables**: Leaflet GIS layer manager • Vector polyline flow renderer • Drawer bindings
* **Consumer Roles**: QA Analyst

```markdown
Implement the full-viewport GIS map and real road congestion corridors in app.js:
1. Leaflet Initialization: Render dark vector basemap (Carto Dark / Mapbox) with bounded pan/zoom.
2. Junction Radar Pins: Inject custom SVG divIcons. If congestion > 80%, attach CSS pulsating radar keyframe.
3. Google Maps Style Road Corridors:
   - Define multi-coordinate polylines for real arterial corridors (MG Road, Outer Ring Road, Central Bus Stand / Railway Station approach, Richmond Road, Airport Expressway, Hosur Road).
   - Dynamically color polylines: Crimson (#DC2626) for < 15 km/h, Amber (#F59E0B) for 15-35 km/h, Emerald (#10B981) for > 40 km/h.
4. Fullscreen Mode: Connect 'F' key and icon button to toggle 100vw x 100vh viewport with map.invalidateSize().
5. Sliding Drawer: Wire click event on junction markers to slide open the 420px telemetry drawer and bind CCTV data.
```

---

### Prompt DEV-3: Temporal Scrubber Loop & Bottleneck Ranking Engine
* **Associated Tickets**: `MOB-25`, `MOB-31`, `MOB-33`
* **Target Sprint**: Sprint 4 & 5
* **Primary Deliverables**: `app.js` temporal simulation engine • Dynamic CSV/Print export triggers
* **Consumer Roles**: QA Analyst

```markdown
Build the 24-hour temporal playback scrubber and bottleneck computation algorithms:
1. Scrubber Loop:
   - 96 distinct 15-minute time-slices (00:00 to 23:45).
   - Play/Pause requestAnimationFrame simulation loop with 1x/2x/4x multipliers.
   - Synchronously recompute pin colors, polyline flow vectors, and telemetry metrics as the slider moves.
2. Bottleneck Ranking Engine:
   - Compute Bottleneck Index (Bi) across all 20 junctions.
   - Sort table dynamically by Score, Name, Severity, or Recurrence with interactive column headers.
3. Reporting Engines:
   - Client-side RFC-4180 dynamic CSV export without external dependencies.
   - Formatted printable Police Shift Briefing trigger via window.print().
```

---

# Section 4: QA Analyst / Tester Prompts
> **Role Mandate**: Validates security boundaries, brute-force lockout logic, GIS coordinate accuracy, temporal scrubber synchronization, field tablet ergonomics, and end-to-end regression. Executes the QA Test Matrix.

### Prompt QA-1: Security Compliance, MFA & Lockout Verification Suite
* **Associated Tickets**: `MOB-10` & `QA_TEST_EXECUTION_MATRIX.md`
* **Target Sprint**: Sprint 1 Review Gate
* **Primary Deliverable**: `QA_TEST_EXECUTION_MATRIX.md` (Security Section)
* **Handoff Target**: Business Analyst (Lead) Sign-Off

```markdown
You are the Lead QA Security Analyst for MobiliiQ. Write the comprehensive test execution cases for police security:
1. Test Case SEC-01 (Lockout Boundary): Simulate 4 failed logins followed by 1 valid login -> verify account remains unlocked. Simulate 5 consecutive failed logins -> verify account locks for exactly 15 minutes, login button is disabled, and countdown timer renders.
2. Test Case SEC-02 (TOTP Verification): Test 6-digit auto-focus, paste functionality, non-numeric character rejection, and expired 60-second code resend behavior.
3. Test Case SEC-03 (Session Inactivity): Fast-forward client timer to 28 minutes -> verify 120-second warning modal appears. Verify session renewal button resets timer. Verify un-renewed session clears token and redirects to login.
```

---

### Prompt QA-2: GIS Map Performance, Tile Latency & Vector Sync Testing
* **Associated Tickets**: `MOB-42`, `MOB-47`, `MOB-26`
* **Target Sprint**: Sprint 2 & 3 Review Gate
* **Primary Deliverable**: GIS & Performance Verification Log
* **Handoff Target**: Developer Bug Fixes

```markdown
Develop test scripts and validation checklists for GIS and temporal data integrity:
1. Test Case GIS-01 (Tile Latency & Map Invalidation): Measure cold-start tile load time. Trigger full-screen toggle ('F') and verify map canvas fills 100vw x 100vh with zero gray tiles or rendering artifacts.
2. Test Case GIS-02 (Road Corridor Polyline Sync): Scrub the 24-hour slider from 03:00 (off-peak) to 09:00 (morning peak). Verify arterial polylines transition smoothly from Green (#10B981) to Crimson (#DC2626) without latency or memory leakage.
3. Test Case TEL-01 (Sliding Drawer Inspection): Click each of the 20 junction pins. Verify drawer slides out smoothly without page reload, and that assigned officer, speed gauge, and CCTV snapshot populate accurately.
```

---

### Prompt QA-3: Field Tablet Usability Audit & Shift Briefing Acceptance
* **Associated Tickets**: `MOB-32`, `MOB-50` & Production Sign-Off
* **Target Sprint**: Sprint 5 (Final Acceptance Gate)
* **Primary Deliverable**: Final UAT Sign-Off Report
* **Handoff Target**: Final Stakeholder Demo & Production Release

```markdown
Execute the final production acceptance and usability audit for municipal police deployment:
1. Field Tablet Usability Audit:
   - Emulate 1024x768 and 1280x800 rugged police tablet viewports.
   - Audit interactive tap targets using Chrome DevTools: confirm every button, filter chip, and slider handle meets or exceeds 48x48 CSS pixels.
   - Verify out-of-precinct security warning banner displays correctly when logged in under Field Patrol role.
2. Shift Briefing Print Gate:
   - Trigger "Police Shift Briefing" generation.
   - Verify print layout renders clean black-and-white executive summary, excludes navigation bars and map controls, and formats data tables without page break clipping.
```
