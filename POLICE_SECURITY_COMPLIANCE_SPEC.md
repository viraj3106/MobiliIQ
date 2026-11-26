# MobiliQ: Police Security Compliance & Governance Specification
### Associated Jira Tickets: `MOB-6`, `MOB-7`, `MOB-34`
**Author**: Business Analyst (Lead)  
**Status**: APPROVED & BASELINED  
**Target Sprint**: Sprint 1

---

## 1. Statutory Security & Compliance Policy (`MOB-6`)

### 1.1 Password & Credential Complexity
1. **Minimum Length**: 12 characters.
2. **Character Requirements**: Must contain at least:
   - 1 uppercase letter (`A-Z`)
   - 1 lowercase letter (`a-z`)
   - 1 number (`0-9`)
   - 1 special character (`!@#$%^&*()_+-=[]{}|;:,.<>?`)
3. **Password Expiry & History**: Passwords expire every 90 days. Users cannot reuse their previous 5 passwords.
4. **Hashing Standard**: Passwords must be hashed using `Argon2id` (memory cost 64MB, 3 iterations, parallelism 4) with cryptographic salting.

### 1.2 Rate Limiting & Account Lockout
1. **Trigger Condition**: 5 consecutive failed login attempts within a rolling 5-minute window per Badge ID or IP address.
2. **Lockout Action**:
   - The account is locked for **15 minutes**.
   - An automated alert email/SMS is sent to the registered officer.
   - An event of type `AUTH_LOCKOUT_TRIGGERED` is logged in the immutable security audit log.
3. **Early Unlock**: Only an authorized Division Administrator or Security Officer can trigger an emergency unlock before the 15-minute window expires.

### 1.3 Session Management & Inactivity Timeouts
1. **Session Lifetime**: Standard session token (JWT) is valid for 30 minutes.
2. **Inactivity Detection**: If no user interaction (mouse move, keypress, API query) occurs for **28 minutes**, a prominent 120-second renewal countdown modal appears.
3. **Automatic Termination**: At minute 30, if not renewed, the token is revoked, client storage is cleared, and the user is redirected to `/login?session_expired=true`.
4. **Cookie Security**: Auth cookies must be marked `Secure`, `HttpOnly`, and `SameSite=Strict`.

---

## 2. Department Hierarchy Role-Based Access Control (RBAC) (`MOB-7`)

```
                          ┌──────────────────────────┐
                          │   SuperAdmin / GovHQ     │
                          └─────────────┬────────────┘
                                        │
                         ┌──────────────┴──────────────┐
                         ▼                             ▼
              ┌─────────────────────┐       ┌─────────────────────┐
              │ CommandHQ_Commander │       │   Traffic_Analyst   │
              └──────────┬──────────┘       └─────────────────────┘
                         │
                         ▼
              ┌─────────────────────┐
              │   Division_Chief    │
              └──────────┬──────────┘
                         │
                         ▼
              ┌─────────────────────┐
              │ Field_Patrol_Officer│
              └─────────────────────┘
```

| Role Key | Hierarchy Level | Spatial Query Scope | Permitted Actions |
| :--- | :---: | :--- | :--- |
| `SuperAdmin` | Level 0 | Unrestricted (State / All Cities) | User provisioning, role assignment, system config, global audit log review. |
| `CommandHQ_Commander` | Level 1 | Metropolitan Entire City | Full real-time map, corridor priority overrides, emergency vehicle routing, dispatch broadcast. |
| `Division_Chief` | Level 2 | Division / Zone Scoped (e.g., North, South, Central) | Live density view for assigned division, shift scheduling, dispatch patrol units. |
| `Field_Patrol_Officer` | Level 3 | Precinct Bounding Box Only | Sector junction view, active incident confirmation, quick clearance reports. |
| `Traffic_Analyst` | Staff | Metropolitan City-Wide (Historical Data) | Temporal time-scrubber playback, historical bottleneck comparisons, CSV/PDF shift report export. |

---

## 3. Precinct Data Access Governance & Security Audit Logging (`MOB-34`)

### 3.1 Spatial Bounding Box Governance
1. Requests from `Field_Patrol_Officer` are validated against their precinct bounding box GeoJSON polygon.
2. If an officer pans or queries outside their assigned precinct, the map renders a watermark pill: `"OUT-OF-PRECINCT: VIEW RESTRICTED"`.
3. Out-of-precinct query attempts are logged as security audit anomalies.

### 3.2 Audit Log Specification & Schema
All security-relevant actions must be dispatched to an append-only audit log storage. Audit records cannot be modified or deleted by application users.

```json
{
  "event_id": "aud_9f8c12a4",
  "timestamp": "2026-10-23T10:15:00.000Z",
  "officer_badge_id": "B-4921",
  "officer_name": "Insp. R. Sharma",
  "role": "Field_Patrol_Officer",
  "precinct_id": "PRECINCT_CENTRAL_01",
  "event_type": "LOGIN_SUCCESS",
  "ip_address": "192.168.1.104",
  "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0",
  "details": {
    "auth_method": "BADGE_MFA_TOTP",
    "mfa_verified": true
  }
}
```

### 3.3 Statutory Retention
- Retention Period: **180 Days** minimum online searchable archive.
- Quarterly archive to immutable cold storage (WORM compliant) for 3 years.
