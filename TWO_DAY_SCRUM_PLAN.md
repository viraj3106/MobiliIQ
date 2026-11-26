# 2-Day Rapid Scrum Execution Plan (48-Hour Sprint)
## Project: City Traffic Density & Peak Congestion Dashboard

This high-velocity 2-Day Scrum plan is engineered for rapid prototyping, hackathons, or fast-track client PoCs. It aligns **Business Analyst (BA)**, **UI/UX Designer**, **Developer**, and **QA Tester** hour-by-hour to deliver a working, demo-ready traffic dashboard by Day 2, 05:00 PM.

---

## 1. High-Level 2-Day Milestones

```
DAY 1: ARCHITECTURE, AUTH & GIS DENSITY MAP
09:00 AM ── Kickoff & Data Schema Definition (BA)
11:00 AM ── Login Wireframe & Map Layout Approved (UI/UX)
02:00 PM ── Auth & Mock Traffic GeoJSON APIs Ready (Dev)
04:00 PM ── Interactive Map with Vector Heatmap Live (Dev + UI/UX)
06:00 PM ── Day 1 Gate Review: Login + Live Density Map Validated (QA)

DAY 2: TIME-SLIDER, BOTTLENECK RANKING & POLICE DEMO
09:00 AM ── Day 2 Sync: Peak Hours & Bottleneck Logic Finalized (BA)
11:00 AM ── Time-Slider & Leaderboard Components Styled (UI/UX)
02:00 PM ── Temporal 24-hr Scrubber & Hotspot Ranking Integrated (Dev)
04:00 PM ── End-to-End Regression & Field Usability Audit (QA)
05:00 PM ── Final Stakeholder Demo & Sign-off (All Hands)
```


---

## 2. Day 1: Hour-by-Hour Role Execution

### Day 1 Goal: Deliver Secure Login, Base Map, and Real-Time Congestion Heatmap

| Time Slot | Business Analyst (BA) | UI/UX Designer | Developer | QA Tester |
| :--- | :--- | :--- | :--- | :--- |
| **09:00 – 10:00** | **Sprint Kickoff**: Finalize MVP scope (Login, Heatmap, Time-slider, Top 5 Choke points). | Review command-center dark design tokens and palette. | Setup repo, install dependencies (Vite/React, Leaflet/Mapbox, Tailwind/Vanilla CSS). | Setup test environment, define acceptance checklist & test matrix. |
| **10:00 – 11:30** | Create Mock Traffic Data Schema (`junction_id`, `name`, `lat`, `lng`, `speed`, `congestion_pct`). | Wireframe Dark Mode Login Screen & Main Dashboard grid layout. | Build mock data generator (20 key city junctions with coordinate feeds). | Write input validation test cases for login and coordinate boundaries. |
| **11:30 – 01:00** | Define Congestion Index thresholds (0-30% Green, 31-70% Orange, 71-100% Red). | Finalize high-fidelity Login UI & Map Header with live stats badges. | Build Authentication state (JWT mock / badge login) and protected route wrapper. | Test auth edge cases: blank fields, invalid badge IDs, session token storage. |
| **01:00 – 02:00** | *Lunch & Team Check-in* | *Lunch & Team Check-in* | *Lunch & Team Check-in* | *Lunch & Team Check-in* |
| **02:00 – 04:00** | Specify junction tooltip details (corridor name, current speed, delay minutes). | Create custom map markers, pulsating alert pins, and tooltip cards. | Embed vector map, load city GeoJSON road network, and apply color-coded density layers. | Verify map tile load latency, coordinate accuracy, and zoom behavior. |
| **04:00 – 05:30** | Validate mock congestion values against realistic city peak conditions. | Design sliding Junction Details panel when an officer clicks a choke point. | Connect junction click event to open details drawer with live telemetry. | Execute cross-browser checks (Chrome, Edge) and screen resize tests. |
| **05:30 – 06:00** | **Day 1 Stand-down**: Review working software (Login &rarr; Map Heatmap &rarr; Junction Tooltips). | | | |

---

## 3. Day 2: Hour-by-Hour Role Execution

### Day 2 Goal: Add 24-Hour Time Scrubber, Bottleneck Ranking & Police Demo

| Time Slot | Business Analyst (BA) | UI/UX Designer | Developer | QA Tester |
| :--- | :--- | :--- | :--- | :--- |
| **09:00 – 09:30** | **Day 2 Standup**: Unblock temporal scrubber and bottleneck ranking criteria. | | | |
| **09:30 – 11:00** | Define peak periods (Morning 8-11 AM, Evening 5-8 PM) & Top 5 Choke-point formula. | Design 24-Hour Time-Slider HUD with Play/Pause and hour ticks (00:00 – 23:00). | Generate 24-hour time-stamped datasets (showing morning and evening spikes). | Prepare test cases for time-scrubbing sync and data frame integrity. |
| **11:00 – 01:00** | Draft police briefing handover template & executive summary KPIs. | Design "Top 5 Recurring Bottlenecks" leaderboard panel and alert pills. | Build interactive Time-Slider component with auto-playback loop (15-min increments). | Test slider responsiveness: verify map updates instantly when scrubbed without lag. |
| **01:00 – 02:00** | *Lunch & Team Check-in* | *Lunch & Team Check-in* | *Lunch & Team Check-in* | *Lunch & Team Check-in* |
| **02:00 – 03:30** | Prepare script and user scenarios for the final Police Stakeholder demo. | Design tablet breakpoint styles (collapsible sidebar, 48x48px touch targets). | Implement Top Bottlenecks panel (clicking an item auto-pans map to that junction). | Perform end-to-end regression: Login &rarr; Live Map &rarr; Scrub Time &rarr; Inspect Choke point. |
| **03:30 – 04:30** | Final acceptance review against user stories; log any minor visual bugs. | Visual QA: alignment, contrast checks, typography, and color consistency. | Fix critical and high-priority bugs reported by QA; lock production build. | Validate tablet view and perform final smoke test on staging URL. |
| **04:30 – 05:00** | **Rehearsal**: Run through the live demo sequence with the team. | | | |
| **05:00 – 05:45** | **FINAL STAKEHOLDER DEMO**: Present working dashboard to Police Command & Stakeholders. | | | |

---

## 4. Minimum Viable Product (MVP) Scope Checklist for Day 2 Demo

- [x] **Secure Login Page**: Badge ID login with role indicator (`Command HQ` / `Field Patrol`).
- [x] **Interactive GIS Map**: Dark-themed digital map showing city road network and key junctions.
- [x] **Color-Coded Traffic Density**: Real-time traffic speed & density visualization (Green, Amber, Red).
- [x] **Junction Telemetry Tooltip**: Click any junction to see speed, vehicle count, and congestion status.
- [x] **24-Hour Time Scrubber**: Scrub backwards/forwards in time to visualize morning and evening rush hour progression.
- [x] **Top Recurring Bottlenecks Panel**: Ranked list of city choke points with one-click map focus.
- [x] **Responsive Layout**: Works seamlessly on desktop command monitors and patrol tablets.
