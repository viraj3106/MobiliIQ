# MobiliiQ: Master UI Generation Prompt
### Project: City Traffic Density & Peak Congestion Dashboard
**Application Name**: `MobiliiQ`  
**Brand Identity**: *Urban Traffic Intelligence & Spatial Command Center*

---

## 1. Complete Copy-Paste UI Generation Prompt

```markdown
Generate a high-fidelity, production-ready Command Center Web UI for "MobiliiQ" – a real-time City Traffic Density & Peak Congestion Dashboard built for Municipal Authorities and Traffic Police.

### 1. Visual Aesthetics & Design System
- Theme: Deep tactical dark mode (#0B0F19 background, #111827 card surfaces, #1E293B borders) with subtle glassmorphism (backdrop-filter: blur(12px)) and high-contrast glowing accents.
- Typography: Inter or Outfit for clean HUD telemetry metrics, with JetBrains Mono / Space Mono for coordinates, speeds, and timestamps.
- Traffic Status Color Palette:
  - Free Flow (0-30%): Neon Emerald Green (#10B981)
  - Moderate (31-60%): Vivid Amber (#F59E0B)
  - Congested (61-80%): Hot Orange-Red (#F97316)
  - Gridlock (81-100%): Pulsating Crimson (#EF4444)
  - Critical Bottleneck: Electric Purple (#8B5CF6)

---

### 2. Required Screen 1: Hardened Police Login & MFA Verification
1. Header: "MobiliiQ // Municipal Traffic Police Command HQ" with official crest badge and SSL/Gov-compliant encryption shield.
2. Credentials Card:
   - Badge ID / Police Email Input with icon.
   - Password Input with show/hide toggle.
   - Precinct Dropdown Selector: [Command HQ (City-Wide), North Division, South Division, Central Division, West Division, East Division].
   - "Department Single Sign-On (SAML / Gov SSO)" secondary button.
3. MFA Challenge Modal (Pops up upon credential validation):
   - 6-digit TOTP verification boxes with auto-focus and auto-advance.
   - 60-second resend countdown timer.
4. Security Modals:
   - Inactivity Timeout Warning: Floating glass HUD modal showing "Session expiring in 120s – Extend Session / Logout".
   - Account Locked State: Red alert banner: "Account Locked after 5 failed attempts. Contact Division IT or wait 15:00 minutes".

---

### 3. Required Screen 2: Interactive GIS Command Center Map & Live Telemetry
1. Full-Height Dark GIS Map (Leaflet / Mapbox dark vector tiles) with smooth zoom, pan, and 20 city junction markers:
   - Pulsating radar glow on junctions exceeding 80% congestion.
   - Clickable junction pins that open a floating glass telemetry tooltip:
     - Junction Name (e.g., "Central Railway Square – JNC-001")
     - Current Speed (e.g., "12 km/h" vs Free Flow "50 km/h")
     - Congestion Meter (Percentage bar with color transition)
     - Delay in Minutes & Vehicle Throughput
     - Assigned Patrol Officer (e.g., "Insp. K. Varma, Badge: B-104")
2. Sliding Junction Details Drawer (Slides from right on junction selection):
   - Full telemetry breakdown, CCTV live snapshot placeholder, corridor arterial graph, and "Dispatch Field Unit" action button.
3. Out-of-Precinct Watermark Badge (when role is Field Officer):
   - Pill indicator: "PRECINCT CENTRAL SCOPED – OUT-OF-PRECINCT QUERIES RESTRICTED".

---

### 4. Required Screen 3: 24-Hour Temporal Scrubber HUD
1. Bottom Floating Control Bar:
   - 24-Hour Time Slider with 15-minute tick marks (00:00 to 23:45).
   - Embedded Mini-Histogram directly behind the slider track displaying aggregate city congestion intensity peaks (clearly showing morning 08:30–10:30 AM and evening 17:30–20:00 PM rush hour spikes).
   - Playback Controls:
     - Play / Pause toggle with smooth timeline progression.
     - Playback Speed selector: [1x, 2x, 4x, 8x].
     - Date Picker & "Compare Today vs 4-Week Average" toggle pill.

---

### 5. Required Screen 4: Top Recurring Bottlenecks Leaderboard
1. Left Collapsible Sidebar:
   - Top KPI Ribbon: Average City Speed (26.4 km/h), Active Gridlocks (3), Congestion Index (64%).
   - Leaderboard Table: Top 5 recurring choke points ranked by severity:
     - Rank #1: Tech Corridor South Gate (94% congestion, +22 min delay)
     - Rank #2: Central Railway Square (88% congestion, +18 min delay)
     - Rank #3: Anna Flyover Crossing (82% congestion, +14 min delay)
   - One-Click Map Fly-To: Clicking any row smoothly centers and zooms the map to that specific intersection.
   - "Export PDF Shift Report" button triggering an executive print layout.

---

### 6. Responsive Tablet Mode (Field Patrol Vehicle Mount)
- High-contrast sunlight readability mode.
- Minimized touch target size: 48x48px for all interactive buttons.
- Collapsible sidebars leaving maximum screen space for the vector map.
```
