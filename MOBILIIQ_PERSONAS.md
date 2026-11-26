# MobiliiQ: Operational & Buyer Personas Specification
### Comprehensive Architectural Guide to Department User Roles, Ergonomics & Buying Personas
**Document ID**: `DOC-PERSONAS-2026-MOB-V1.0`  
**Classification**: `RESTRICTED // HUMAN-CENTERED DESIGN & OPERATIONAL ROLES SPECIFICATION`  
**Status**: APPROVED & BASELINED  
**Scrum Team Roles**: Business Analyst (Lead) • UI/UX Designer • Developer • QA Analyst  

---

## Document Control & Governance Sign-Off

| Team Role | Primary Ownership | Decision Status | Date Signed |
| :--- | :--- | :--- | :--- |
| **Business Analyst (Lead)** | Role Matrix, Police Governance, Acceptance Sign-off | **APPROVED** | 20-Oct-2026 |
| **UI/UX Designer** | Tablet Ergonomics (48x48px targets), Viewport Layouts | **APPROVED** | 21-Oct-2026 |
| **Developer** | RBAC Architecture, Route Guards, Permission Code | **APPROVED** | 22-Oct-2026 |
| **QA Analyst** | Boundary Security, Role Permission Test Matrix | **APPROVED** | 23-Oct-2026 |

---

## 1. Statutory Command Hierarchy & Role Architecture

Unlike generic consumer navigation applications, **MobiliiQ** is architected around the statutory rank structure and jurisdictional authority of municipal law enforcement and smart city operations:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        STATUTORY COMMAND & JURISDICTIONAL TOPOLOGY                     │
└────────────────────────────────────────────────────────────────────────────────────────┘

                           ┌──────────────────────────┐
                           │   SuperAdmin / GovHQ     │  (System Config, Audit Trail,
                           └─────────────┬────────────┘   Security Governance)
                                         │
                          ┌──────────────┴──────────────┐
                          ▼                             ▼
               ┌─────────────────────┐       ┌─────────────────────┐
               │ CommandHQ_Commander │       │   Traffic_Analyst   │ (Longitudinal Trends,
               │ (City-Wide Command) │       │ (Read-Only Insights)│  Bottleneck Modeling)
               └──────────┬──────────┘       └─────────────────────┘
                          │
                          ▼
               ┌─────────────────────┐
               │   Division_Chief    │  (Tactical Sector Supervision,
               │ (Native Precinct)   │   Patrol Kiosk Assignments)
               └──────────┬──────────┘
                          │
                          ▼
               ┌─────────────────────┐
               │ Field_Patrol_Officer│  (On-Scene Inspection, Mobile Tablet,
               │ (Sub-Precinct Touch)│   Obstruction Clearance)
               └─────────────────────┘
```

---

## 2. Detailed Operational User Personas

### 1. Joint Commissioner / Command HQ Commander (Strategic Multi-Division Command)
* **Role Identifier**: `CommandHQ_Commander` (Tier 1)
* **Work Environment**: Central Traffic Management Center (TMC) wall display (`100vw × 100vh`) and desktop workstation.
* **Primary Mission**: Macro situational awareness across all 5 municipal divisions (*Central, North, South, East, West*).
* **Critical Actions**:
  * City-wide spatial monitoring via full-viewport GIS map.
  * Inter-division unit re-balancing and emergency green-wave clearance for ambulances/VIP convoys.
  * Automated generation of the daily executive **Police Shift Briefing Handover Report**.
* **Key Frustrations Solved**: Eliminates information overload from 200+ raw CCTV monitors with automated pulsating radar alerts.
* **Access Boundary**: **City-Wide Unrestricted** (Full Read/Write across all 5 divisions with cross-boundary override).

---

### 2. Division Chief — DCP / ACP Traffic (Tactical Sector Operations)
* **Role Identifier**: `Division_Chief` (Tier 2)
* **Work Environment**: Sector Command Station with dual 27-inch monitors (`1920×1080`).
* **Primary Mission**: Keep vehicular speeds above 25 km/h across 15–30 major arterial junctions in their assigned geographic division.
* **Critical Actions**:
  * Inspect 420px sliding junction drawer with live speedometers and CCTV snapshots.
  * Execute 1-click **"Dispatch Field Unit"** to deploy interceptor officers (e.g., *Insp. K. Varma, Badge B-104*).
  * Monitor top recurring bottlenecks within native division.
* **Key Frustrations Solved**: Eliminates verbal radio congestion that previously delayed officer arrival confirmations by 18+ minutes.
* **Access Boundary**: **Scoped strictly to Native Division** (Cross-precinct queries display a prominent security watermark: *"PRECINCT CENTRAL SCOPED — OUT-OF-PRECINCT RESTRICTED"*).

---

### 3. Field Patrol Officer — Inspector / Sub-Inspector (On-Ground Tactical Interceptor)
* **Role Identifier**: `Field_Patrol_Officer` (Tier 3)
* **Work Environment**: Interceptor patrol vehicle or intersection kiosk with a 10.1-inch rugged Android/Windows tablet.
* **Primary Mission**: On-scene incident clearance, physical lane obstruction removal, and intersection queue relief.
* **Critical Actions**:
  * Receive real-time digital incident dispatch alerts.
  * Inspect localized feeder road speeds and queue density.
  * Acknowledge physical obstruction clearance directly on the tablet HUD.
* **Ergonomics & Usability Standards**:
  * **Strict Minimum 48×48px Touch Targets** for all buttons and interactive chips to accommodate duty patrol gloves.
  * High-contrast anti-glare dark HUD styling for direct outdoor sunlight readability.
* **Access Boundary**: **Assigned Sub-Precinct Intersection Radius** (Administrative and global signal controls hidden).

---

### 4. Senior Traffic Data Analyst (Civilian ITS Specialist / Urban Planner)
* **Role Identifier**: `Traffic_Analyst` (Analytical Tier)
* **Work Environment**: Smart City Analytics Lab / Urban Planning Directorate (`2560×1440` analytical display).
* **Primary Mission**: Long-term arterial capacity modeling, signal timing optimization, and infrastructure ROI justification.
* **Critical Actions**:
  * Scrub 24-hour temporal progression across 15-minute intervals to detect rush-hour onset.
  * Correlate recurring bottleneck scores via the continuous mathematical formula ($B_i$).
  * Export RFC-4180 client-side CSV telemetry datasets for external predictive modeling.
* **Key Frustrations Solved**: Replaces tedious manual spreadsheet collation with automated longitudinal trend analytics.
* **Access Boundary**: **City-Wide Read-Only** (Historical scrubber and CSV export unlocked; field dispatch disabled).

---

### 5. SuperAdmin / GovHQ Systems Officer (Security Governance & Infrastructure Admin)
* **Role Identifier**: `SuperAdmin` (Governance Tier)
* **Work Environment**: Division IT & Security Operations Center (Hardened secure terminal).
* **Primary Mission**: Departmental user provisioning, MFA token resets, emergency unlock approvals, immutable audit log verification.
* **Critical Actions**:
  * Manage 15-minute brute-force lockout overrides.
  * Audit 180-day WORM immutable logs in compliance with police evidence standards.
* **Access Boundary**: **Sovereign Administrative Authority** (Full audit & provisioning rights; hardware token MFA mandated).

---

## 3. Institutional Buyer Personas & Procurement Decision Hierarchy

| Buyer Persona | Official Title | Core Evaluation Criteria | MobiliiQ Winning Proof Point |
| :--- | :--- | :--- | :--- |
| **The Executive Sponsor** | Commissioner of Police / CEO, Smart City Mission SPV | Measurable reduction in citizen commute delays, public approval, zero audit liability, high ROI. | Documented **30% faster clearance** of arterial bottlenecks and automated shift briefings. |
| **The Technical Evaluator** | Chief Information Officer (CIO) / General Manager (IT) | Interoperability with NTCIP/JSON standards, low deployment latency, air-gapped sovereign cloud option. | Zero-dependency lightweight SPA client, standard NTCIP/JSON schema, MeitY GovCloud ready. |
| **The Security & Compliance Officer** | Director of Police Telecommunications / Legal Counsel | Statutory data privacy compliance (DPDP), role-based jurisdiction limits, tamper-proof audit trails. | Argon2id cryptographic hashing, 15-minute brute-force lockout, 6-digit TOTP MFA, 180-day WORM logs. |

---

## 4. Operational RACI Permissions & Governance Matrix

| Operational Capability | Command HQ | Division Chief | Field Patrol | Data Analyst | SuperAdmin |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **View Multi-Division GIS Map** | **Unrestricted** | **Native Only** | **Sub-Precinct** | **City-Wide** | **Full View** |
| **Dispatch Field Patrol Officers** | **Any Sector** | **Native Sector** | *Disabled* | *Disabled* | *Disabled* |
| **Emergency Green-Wave Preemption** | **Authorized** | *Escalate Req* | *Disabled* | *Disabled* | **Authorized** |
| **24-Hr Scrubber & Simulation** | **Full Access** | **Full Access** | *Hidden* | **Primary Tool** | **Full Access** |
| **Client-Side CSV & Shift PDF Export**| **Authorized** | **Native Sector** | *Disabled* | **CSV Only** | **Full Audit** |
| **User Provisioning & Lockout Override**| *Disabled* | *Disabled* | *Disabled* | *Disabled* | **Exclusive** |
