# MobiliQ: End-to-End Jira Execution & Role Transition Playbook
### Project: City Traffic Density & Peak Congestion Dashboard (MobiliQ)
**Jira Board**: [https://virajrbnv1.atlassian.net/jira/software/projects/MOB/boards/69/backlog](https://virajrbnv1.atlassian.net/jira/software/projects/MOB/boards/69/backlog)

This document provides the definitive, step-by-step operational workflow for the 4 core team roles. It specifies **what gets built**, **which role owns each ticket**, and **exact conditions for moving tickets from `To Do` ➔ `In Progress` ➔ `Done`**.

---

## 1. High-Level Role Lifecycle & Handoff Diagram

```
┌────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   STEP-BY-STEP HANDOFF CHAIN                                   │
└────────────────────────────────────────────────────────────────────────────────────────────────┘

  [1. Business Analyst (Lead)] ──▶ [2. UI/UX Designer] ──▶ [3. Developer] ──▶ [4. QA Analyst] ──▶ [BA Lead Sign-Off]
       Spec & Data Schema               Wireframe & UI          Code & Build        Test & Verify         Acceptance (UAT)
  (To Do ➔ In Prog ➔ Done)      (To Do ➔ In Prog ➔ Done) (To Do ➔ In Prog ➔ Done) (To Do ➔ In Prog ➔ Done) (Stories & Epic ➔ Done)
```

---

## 2. Team Role Responsibilities & Permissions

| Role | Primary Ownership | What They Move to `IN PROGRESS` | What They Move to `DONE` | Approves / Handoff To |
| :--- | :--- | :--- | :--- | :--- |
| **1. Business Analyst (Lead)** | Scope, Data Schema, Governance, Acceptance & Sign-off | Subtasks starting with `[BA]` | Subtasks starting with `[BA]`, plus final Parent **Stories** and **Epics** | Hands off approved specs to UI/UX & Developer |
| **2. UI/UX Designer** | Layouts, Design Tokens, Map Themes, User Experience | Subtasks starting with `[UI/UX]` | Subtasks starting with `[UI/UX]` | Hands off high-fidelity designs & tokens to Developer |
| **3. Developer** | Frontend (React/CSS/Map), Backend Microservices, APIs | Subtasks starting with `[DEV]` | Subtasks starting with `[DEV]` | Hands off working feature code to QA Analyst |
| **4. QA Analyst** | Functional, Performance, Security & Boundary Testing | Subtasks starting with `[QA]` | Subtasks starting with `[QA]` | Hands off verified test reports to BA Lead |

---

## 3. Step-by-Step Execution Workflow (From Start to End)

---

### Step 0: Sprint Planning & Activation
* **Primary Role**: 📋 **Business Analyst (Lead)**
* **When to Execute**: At the start of every sprint cycle.
* **Actions Required**:
  1. Open [MobiliQ Jira Backlog](https://virajrbnv1.atlassian.net/jira/software/projects/MOB/boards/69/backlog).
  2. Click **Create Sprint** (e.g., `Sprint 1: Authentication, RBAC & Base Architecture`).
  3. Drag the target Epic, Stories, and Subtasks into the sprint container.
  4. Click **Start Sprint** with defined start/end dates.

---

### Step 1: Requirements, Data Schemas & Governance Specification
* **Primary Role**: 📋 **Business Analyst (Lead)**
* **Handoff Target**: 🎨 UI/UX Designer & 💻 Developer

#### Jira Status Transition Rules:
| Ticket Key | Summary | When to move to `IN PROGRESS` | When to move to `DONE` |
| :--- | :--- | :--- | :--- |
| **MOB-6** | `[BA]` Document police security compliance, password & lockout policies | Kickoff of Sprint 1 | When password complexity, 15-min lockout, and session timeout policies are finalized and shared with Dev/QA. |
| **MOB-7** | `[BA]` Map department hierarchy roles to permission boundaries | After MOB-6 begins | When role mapping (`Command HQ`, `Division Chief`, `Field Patrol`, `Analyst`) matrix is approved. |
| **MOB-34**| `[BA]` Document precinct data access governance & audit log specs | Following MOB-7 | When geospatial bounding-box restrictions and 180-day audit retention specs are signed off. |
| **MOB-39**| `[BA]` Document traffic sensor feeds and data dictionary | Kickoff of Sprint 2 | When JSON schema for sensor inputs (`junction_id`, `speed`, `volume`, `congestion_pct`) is documented. |
| **MOB-44**| `[BA]` Specify junction metadata fields & police operational requirements | Kickoff of Sprint 3 | When junction detail drawer specs (CCTV links, Division contact, historical speed) are completed. |
| **MOB-23**| `[BA]` Define operational peak period windows and baseline metrics | Kickoff of Sprint 4 | When peak windows (Morning 8-11 AM, Evening 5-8 PM) and historical comparison formulas are defined. |
| **MOB-29**| `[BA]` Define mathematical bottleneck formula & executive report KPIs | Kickoff of Sprint 5 | When bottleneck recurrence formula (>70% congestion sustained >30 min on >=3 days/wk) is finalized. |
| **MOB-49**| `[BA]` Conduct user walkthroughs with field officers for ergonomics | Kickoff of Sprint 5 | When field officer tablet feedback (minimum 48x48px tap targets, glare reduction) is compiled. |

> **Handoff Condition**: Once BA marks these subtasks **`DONE`**, UI/UX can begin high-fidelity styling and Developers can begin data modeling.

---

### Step 2: UI/UX Wireframing, Theming & Design System
* **Primary Role**: 🎨 **UI/UX Designer**
* **Prerequisite**: BA specs (`[BA]` subtasks) completed or in review.
* **Handoff Target**: 💻 Developer

#### Jira Status Transition Rules:
| Ticket Key | Summary | When to move to `IN PROGRESS` | When to move to `DONE` |
| :--- | :--- | :--- | :--- |
| **MOB-8** | `[UI/UX]` Design command-center dark theme Login screen & SSO flow | When BA finishes MOB-6 | When high-fidelity dark mode Login UI mockup with Badge ID input is approved. |
| **MOB-9** | `[UI/UX]` Design MFA OTP verification screen & countdown timer | Parallel with MOB-8 | When 6-digit OTP verification screen and resend countdown UI are finalized. |
| **MOB-10**| `[UI/UX]` Design session timeout warning modal & locked account UI | Parallel with MOB-8 | When 120-second warning modal and locked state screen designs are signed off. |
| **MOB-35**| `[UI/UX]` Design out-of-precinct access indicator & Audit Log Viewer UI | After MOB-8 completes | When audit log data table layout and out-of-bounds warning badge are styled. |
| **MOB-40**| `[UI/UX]` Define density color scales and visual legend | When BA finishes MOB-39 | When accessible color palette (Green, Amber, Crimson, Deep Purple) & legend tokens are defined. |
| **MOB-45**| `[UI/UX]` High-fidelity dark mode command center map UI design | When BA finishes MOB-44 | When map layout, pulsing junction pins, and sliding detail drawer styles are finalized. |
| **MOB-24**| `[UI/UX]` Design interactive time scrubber with activity density histogram | When BA finishes MOB-23 | When time scrubber HUD with mini congestion histogram and Play/Pause controls is designed. |
| **MOB-30**| `[UI/UX]` Design leaderboard cards and printable PDF shift report | When BA finishes MOB-29 | When Top Bottlenecks leaderboard cards and print-ready PDF shift handover layouts are styled. |
| **MOB-50**| `[UI/UX]` Touch-optimized tablet UI & high-glare contrast testing | When BA finishes MOB-49 | When tablet layout (collapsible drawers, 48px touch targets, WCAG AA contrast) is validated. |

> **Handoff Condition**: Once UI/UX marks these subtasks **`DONE`**, Developers have approved assets, CSS variables, and layout specs to code against.

---

### Step 3: Frontend & Backend Implementation
* **Primary Role**: 💻 **Developer**
* **Prerequisite**: BA specifications & UI/UX designs approved.
* **Handoff Target**: 🧪 QA Analyst

#### Jira Status Transition Rules:
| Ticket Key | Summary | When to move to `IN PROGRESS` | When to move to `DONE` |
| :--- | :--- | :--- | :--- |
| **MOB-11**| `[DEV]` Implement OAuth2/OIDC & Argon2id auth backend service | When BA finishes MOB-7 | When auth microservice successfully validates credentials and issues signed JWT tokens. |
| **MOB-12**| `[DEV]` Implement TOTP/SMS MFA endpoints & Redis rate limiting | After MOB-11 starts | When OTP verification works and 5 consecutive failed attempts trigger temporary lockout. |
| **MOB-13**| `[DEV]` Build frontend Login page, MFA challenge & token refresh | When UI/UX finishes MOB-8/9 | When user can type Badge ID, solve MFA challenge, and authenticate into the dashboard. |
| **MOB-36**| `[DEV]` Implement RBAC middleware with precinct-scoped queries | After MOB-11 completes | When API automatically restricts map data to officer's assigned precinct boundary. |
| **MOB-37**| `[DEV]` Build append-only security audit logging service | Parallel with MOB-36 | When all login, export, and privilege check events write immutably to audit storage. |
| **MOB-41**| `[DEV]` Build streaming ingestion pipeline & PostGIS schema | When BA finishes MOB-39 | When GeoJSON sensor pipeline ingests traffic records and stores coordinates in spatial DB. |
| **MOB-46**| `[DEV]` Mapbox GL vector layer & spatial bounding box query integration | When UI/UX finishes MOB-45 | When interactive vector map renders color-coded density roads at 60 FPS with click tooltips. |
| **MOB-25**| `[DEV]` Build playback animation engine and historical time-bucket queries | When UI/UX finishes MOB-24 | When 24-hr time scrubber successfully animates traffic progression and filters historical timestamps. |
| **MOB-31**| `[DEV]` Implement recurrent choke-point algorithm & PDF export service | When UI/UX finishes MOB-30 | When Top Bottlenecks panel auto-ranks worst junctions and PDF shift report downloads correctly. |
| **MOB-51**| `[DEV]` Frontend bundle optimization & Service Worker PWA caching | When UI/UX finishes MOB-50 | When tablet bundle loads in <2s and base map tiles are cached offline via Service Worker. |

> **Handoff Condition**: Once Developer marks subtasks **`DONE`** (or moves to `IN REVIEW / READY FOR TEST`), code is deployed to the test environment for QA verification.

---

### Step 4: Quality Assurance, Verification & Security Audit
* **Primary Role**: 🧪 **QA Analyst**
* **Prerequisite**: Developer code deployed to test environment.
* **Handoff Target**: 📋 Business Analyst (Lead)

#### Jira Status Transition Rules:
| Ticket Key | Summary | When to move to `IN PROGRESS` | When to move to `DONE` |
| :--- | :--- | :--- | :--- |
| **MOB-14**| `[QA]` Execute brute force & account lockout penetration testing | When Dev finishes MOB-12 | When test script confirms 5 failed attempts locks login for exactly 15 minutes. |
| **MOB-15**| `[QA]` Verify MFA bypass prevention & token replay security | When Dev finishes MOB-13 | When direct URL tampering, expired OTP reuse, and replay attacks are verified blocked. |
| **MOB-16**| `[QA]` Validate session inactivity timeout & token revocation | When Dev finishes MOB-13 | When 30-min idle timer terminates session and revokes JWT token successfully. |
| **MOB-18**| `[QA]` Perform privilege escalation & audit immutability testing | When Dev finishes MOB-36/37 | When verified that field officers cannot view out-of-precinct data and audit logs cannot be edited. |
| **MOB-42**| `[QA]` Create automated schema validation and load test suites | When Dev finishes MOB-41 | When automated tests confirm malformed GPS records are rejected and pipeline handles peak loads. |
| **MOB-47**| `[QA]` Map rendering performance and multi-browser validation | When Dev finishes MOB-46 | When map renders without tile latency across Chrome, Edge, Safari, and Firefox. |
| **MOB-26**| `[QA]` Temporal query accuracy, playback sync, and timezone testing | When Dev finishes MOB-25 | When historical scrubber time sync is accurate without frame lag or timezone offset bugs. |
| **MOB-32**| `[QA]` Ground-truth bottleneck validation & report generation testing | When Dev finishes MOB-31 | When top bottleneck ranking matches test ground-truth data and PDF export formats properly. |
| **MOB-52**| `[QA]` Mobile tablet viewport & network throttling testing | When Dev finishes MOB-51 | When mobile responsiveness passes across touchscreens under simulated 3G/4G throttling. |

> **Handoff Condition**: Once QA verifies test criteria with zero open blockers and marks subtasks **`DONE`**, the feature is ready for final acceptance.

---

### Step 5: User Acceptance Testing (UAT) & Epic Sign-off
* **Primary Role**: 📋 **Business Analyst (Lead)**
* **Prerequisite**: All child subtasks for a Story are marked `DONE`.
* **Actions Required**:
  1. Review deployed features against original Acceptance Criteria.
  2. Move Parent User Story from `In Progress` ➔ **`DONE`**:
     - **`MOB-5`** (`[TRAF-001]` Secure Login & MFA) ➔ **`DONE`**
     - **`MOB-17`** (`[TRAF-020]` Geospatial RBAC & Audit Log) ➔ **`DONE`**
     - **`MOB-38`** (`[TRAF-101]` Ingestion Engine) ➔ **`DONE`**
     - **`MOB-43`** (`[TRAF-201]` Vector Map & Density Heatmap) ➔ **`DONE`**
     - **`MOB-22`** (`[TRAF-301]` Temporal Scrubber & 24-hr Playback) ➔ **`DONE`**
     - **`MOB-28`** (`[TRAF-401]` Bottleneck Leaderboard & Reports) ➔ **`DONE`**
     - **`MOB-48`** (`[TRAF-501]` Responsive Field Tablet View) ➔ **`DONE`**
  3. Once all stories within an Epic are done, mark the Epic **`DONE`**:
     - `MOB-4` (`EPIC-0: Auth & Security`) ➔ **`DONE`**
     - `MOB-19` (`EPIC-1: Data Ingestion`) ➔ **`DONE`**
     - `MOB-20` (`EPIC-2: GIS Heatmap`) ➔ **`DONE`**
     - `MOB-21` (`EPIC-3: Temporal Scrubber`) ➔ **`DONE`**
     - `MOB-27` (`EPIC-4: Bottleneck Analytics`) ➔ **`DONE`**
     - `MOB-33` (`EPIC-5: Field Tablet`) ➔ **`DONE`**
  4. Click **Complete Sprint** in Jira to officially close the sprint!

---

## 4. Daily Standup Quick Transition Matrix

Use this quick-reference table in your daily sync:

```
┌─────────────────────┬─────────────────────────────────────────────────────────────┐
│ If you are...       │ Your immediate trigger to change status in Jira:            │
├─────────────────────┼─────────────────────────────────────────────────────────────┤
│ 📋 BA (Lead)        │ • Start of phase ➔ Move [BA] subtasks to IN PROGRESS.        │
│                     │ • Spec finalized ➔ Move [BA] subtask to DONE.                │
│                     │ • All subtasks done ➔ Move Parent Story/Epic to DONE.        │
├─────────────────────┼─────────────────────────────────────────────────────────────┤
│ 🎨 UI/UX Designer   │ • BA spec done ➔ Move [UI/UX] subtasks to IN PROGRESS.       │
│                     │ • Wireframes/styles approved ➔ Move [UI/UX] subtask to DONE. │
├─────────────────────┼─────────────────────────────────────────────────────────────┤
│ 💻 Developer        │ • UI/UX & BA done ➔ Move [DEV] subtasks to IN PROGRESS.     │
│                     │ • Code deployed to test ➔ Move [DEV] subtask to DONE.       │
├─────────────────────┼─────────────────────────────────────────────────────────────┤
│ 🧪 QA Analyst       │ • Dev code ready ➔ Move [QA] subtasks to IN PROGRESS.        │
│                     │ • Tests pass 100% ➔ Move [QA] subtask to DONE.              │
└─────────────────────┴─────────────────────────────────────────────────────────────┘
```
