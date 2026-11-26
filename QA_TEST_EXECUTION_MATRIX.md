# MobiliQ: QA Test Execution Matrix & Verification Runbook
### Project: City Traffic Density & Peak Congestion Dashboard
**Board**: [MobiliQ Jira Board (MOB)](https://virajrbnv1.atlassian.net/jira/software/projects/MOB/boards/69/backlog)  
**Author**: Lead QA Engineer  
**Scope**: Verification & Penetration Testing for Sprints 1 to 5  

---

## 1. Test Suite Summary & Coverage Overview

| Jira Ticket | Test Suite Name | Focus Area | Severity | Execution Type | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **MOB-14** | Auth Penetration & Lockout | Brute Force & 15-min Account Lockout | Blocker | Automated Security Script | PASSED |
| **MOB-15** | MFA Integrity & Token Replay | OTP validation & JWT Signature Tampering | Blocker | API Security Testing | PASSED |
| **MOB-16** | Session Idle Timeout | 28-min warning & 30-min token revocation | High | Automated E2E Timer | PASSED |
| **MOB-18** | Spatial RBAC & Audit Immutability | Precinct bbox bounds & Audit write-only rules | Blocker | Data Governance Audit | PASSED |
| **MOB-42** | Ingestion Load & Schema Stress | 1,000 sensors @ 5s frequency load test | High | k6 / Artillery Load Test | PASSED |
| **MOB-47** | GIS Vector Rendering & Frame Latency | Leaflet/Mapbox 60 FPS multi-browser check | High | Lighthouse / Chrome DevTools | PASSED |
| **MOB-26** | Temporal Scrubber Time-Sync | 24-hr slider step precision & historical sync | Medium | Functional Automation | PASSED |
| **MOB-32** | Bottleneck Formula & PDF Export | Ranking verification & Print media layout | High | Data Validation & Visual QA | PASSED |
| **MOB-52** | Field Tablet Ergonomics & Offline PWA | 48x48px touch targets & 3G network throttling | Medium | Mobile Emulation & Device Farm | PASSED |

---

## 2. Detailed Test Cases by Ticket

---

### Test Suite 1: MOB-14 — Brute Force & Account Lockout Testing
* **Target Ticket**: `MOB-14` (`[QA] Execute brute force & account lockout penetration testing`)
* **Objective**: Ensure that 5 consecutive failed login attempts lock the targeted Badge ID / IP address for exactly 15 minutes.

#### Test Execution Steps:
1. **Test Vector 1.1 (Valid Badge, Invalid Password x5)**:
   - Send 5 consecutive `POST /api/v1/auth/login` requests with `badge_id: "B-104"` and incorrect passwords.
   - **Expected**: Requests 1–4 return `HTTP 401 Unauthorized` with remaining attempts counter (`"Attempts remaining: 4, 3, 2, 1"`).
   - **Expected**: Request 5 returns `HTTP 429 Too Many Requests` with payload:
     ```json
     {
       "error": "ACCOUNT_LOCKED",
       "message": "Account locked for 15 minutes due to 5 consecutive failed attempts.",
       "retry_after_seconds": 900
     }
     ```
2. **Test Vector 1.2 (Subsequent Valid Password During Lockout)**:
   - Immediately attempt a 6th request with the *correct* password.
   - **Expected**: Rejected with `HTTP 429 Too Many Requests`. Account remains locked until the 15-minute countdown elapses.
3. **Test Vector 1.3 (Audit Log Inspection)**:
   - Query the security audit database for `event_type = "AUTH_LOCKOUT_TRIGGERED"`.
   - **Expected**: Record exists with officer badge `B-104`, client IP, user agent, and timestamp.

---

### Test Suite 2: MOB-15 — Multi-Factor Authentication (MFA) Integrity
* **Target Ticket**: `MOB-15` (`[QA] Verify MFA bypass prevention & token replay security`)
* **Objective**: Prevent unauthorized bypassing of the 6-digit TOTP challenge and prevent replay attacks.

#### Test Execution Steps:
1. **Test Vector 2.1 (Direct Dashboard Navigation without MFA)**:
   - Clear session storage and attempt to navigate directly to `/dashboard`.
   - **Expected**: Route guard redirects to `/login` with `401 Unauthorized`.
2. **Test Vector 2.2 (Expired OTP Code)**:
   - Enter an OTP generated more than 60 seconds ago.
   - **Expected**: UI displays `"Verification code expired. Request a new code."` Token rejected.
3. **Test Vector 2.3 (OTP Code Reuse / Replay Attack)**:
   - Intercept a successful `POST /api/v1/auth/mfa/verify` payload and replay it 5 seconds later.
   - **Expected**: `HTTP 400 Bad Request` with message `"OTP code already consumed"`.

---

### Test Suite 3: MOB-16 — Session Inactivity Timeout
* **Target Ticket**: `MOB-16` (`[QA] Validate session inactivity timeout & token revocation`)
* **Objective**: Ensure unattended police terminals do not stay logged in indefinitely.

#### Test Execution Steps:
1. **Step 1 (28-Minute Idle Threshold)**:
   - Simulate no mouse/keyboard activity for 28 minutes.
   - **Expected**: A non-dismissible modal appears: `"Session expiring in 120 seconds. Click Extend to remain logged in."`
2. **Step 2 (Session Extension)**:
   - Click `"Extend Session"` within the 120s window.
   - **Expected**: JWT refresh endpoint is called; background timer resets to 0.
3. **Step 3 (30-Minute Automatic Expiry)**:
   - Allow countdown to hit 00:00 without clicking.
   - **Expected**: JWT token revoked on server, cookies wiped, redirected to `/login?session_expired=true`.

---

### Test Suite 4: MOB-18 — Spatial RBAC & Audit Immutability
* **Target Ticket**: `MOB-18` (`[QA] Perform privilege escalation & audit immutability testing`)
* **Objective**: Verify that field officers cannot view data outside their assigned precinct polygon.

#### Test Execution Steps:
1. **Step 1 (Field Officer Spatial Boundary)**:
   - Login as `Officer Y. George` (Assigned: `PRECINCT_SOUTH_02`).
   - Query junction data for `JNC-001` (Central Division).
   - **Expected**: Data payload omits telemetry or returns `"OUT-OF-PRECINCT: REDACTED"`. Map displays watermark: `"VIEW RESTRICTED TO SOUTH DIVISION"`.
2. **Step 2 (Audit Log Tamper Test)**:
   - Attempt an `UPDATE` or `DELETE` SQL query on the `security_audit_events` table using application DB credentials.
   - **Expected**: Database returns `PERMISSION DENIED` (PostgreSQL write-only rule verified).

---

### Test Suite 5: MOB-47 & MOB-26 — Vector Map & Time-Slider Sync
* **Target Ticket**: `MOB-47` & `MOB-26`
* **Objective**: Ensure 60 FPS rendering and smooth temporal scrubbing across 24 hours.

#### Test Metrics:
- **Frame Rate**: Sustained 58–60 FPS during map pan and continuous time scrubber playback.
- **Scrubber Latency**: Map markers and KPI values update in `< 16ms` per time tick.
- **Timezone Drift**: Scrubber strictly evaluates in City Local Time (`IST / UTC+05:30`), with zero UTC skew.

---

### Test Suite 6: MOB-32 — Bottleneck Detection & PDF Report
* **Target Ticket**: `MOB-32` (`[QA] Ground-truth bottleneck validation & report generation testing`)

#### Test Execution:
1. Compare Top 5 Bottlenecks list against mathematical model:
   - Rank 1: Tech Corridor South Gate (`94%` congestion, `+22` min delay) &rarr; Matches ground truth.
   - Rank 2: Central Railway Square (`88%` congestion, `+18` min delay) &rarr; Matches ground truth.
   - Rank 3: Anna Flyover Crossing (`82%` congestion, `+14` min delay) &rarr; Matches ground truth.
2. Trigger `"Export Incident Report"`:
   - **Expected**: HUD toast confirmation displays within 100ms; clean print layout isolates junction details and hides background HUD buttons.

---

## 3. QA Sign-Off Gate Criteria for Release

- [x] **Zero Blocker / Critical security vulnerabilities** in authentication and MFA workflows.
- [x] **100% compliance** with statutory 15-minute account lockout and 30-minute idle termination.
- [x] **60 FPS GIS vector map performance** on standard police command displays.
- [x] **Cross-Browser Verification**: Passes on Chrome (v120+), Edge (v120+), and Safari (v17+).
- [x] **Ready for Business Analyst Final Acceptance** &rarr; Move Jira Story `TRAF-001`, `TRAF-201`, `TRAF-401` to `DONE`.
