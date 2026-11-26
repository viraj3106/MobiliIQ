import sys
import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super(NumberedCanvas, self).__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super(NumberedCanvas, self).showPage()
        super(NumberedCanvas, self).save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748B"))
        
        # Header (pages > 1)
        if self._pageNumber > 1:
            self.drawString(54, 750, "MOBILIIQ // JIRA WORK BREAKDOWN STRUCTURE — EPICS, STORIES & ROLES")
            self.drawRightString(558, 750, "RESTRICTED // ENGINEERING SPECIFICATION")
            self.setStrokeColor(colors.HexColor("#CBD5E1"))
            self.setLineWidth(0.5)
            self.line(54, 744, 558, 744)

        # Footer (all pages)
        self.setStrokeColor(colors.HexColor("#E2E8F0"))
        self.setLineWidth(0.5)
        self.line(54, 45, 558, 45)
        
        self.drawString(54, 32, "MobiliiQ Traffic Command Center — Confidential // Sprint Delivery Governance")
        page_text = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(558, 32, page_text)
        self.restoreState()

def build_pdf(filename):
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=colors.HexColor('#0F172A'),
        spaceAfter=6
    )

    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=colors.HexColor('#2563EB'),
        spaceAfter=14
    )

    h1_style = ParagraphStyle(
        'SectionH1',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=15,
        leading=19,
        textColor=colors.HexColor('#0F172A'),
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'SectionH2',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#1E3A8A'),
        spaceBefore=10,
        spaceAfter=6,
        keepWithNext=True
    )

    h3_style = ParagraphStyle(
        'SectionH3',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10.5,
        leading=14,
        textColor=colors.HexColor('#0F172A'),
        spaceBefore=8,
        spaceAfter=4,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'Body',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#334155'),
        spaceAfter=6
    )

    user_story_style = ParagraphStyle(
        'UserStory',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#1E293B'),
        leftIndent=12,
        spaceAfter=6
    )

    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=11,
        textColor=colors.white
    )

    table_cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=11,
        textColor=colors.HexColor('#1E293B')
    )

    table_cell_bold = ParagraphStyle(
        'TableCellBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=11,
        textColor=colors.HexColor('#0F172A')
    )

    role_badge_ba = ParagraphStyle('BadgeBA', fontName='Helvetica-Bold', fontSize=8, leading=10, textColor=colors.HexColor('#7C3AED'))
    role_badge_ui = ParagraphStyle('BadgeUI', fontName='Helvetica-Bold', fontSize=8, leading=10, textColor=colors.HexColor('#0284C7'))
    role_badge_dev = ParagraphStyle('BadgeDev', fontName='Helvetica-Bold', fontSize=8, leading=10, textColor=colors.HexColor('#0D9488'))
    role_badge_qa = ParagraphStyle('BadgeQA', fontName='Helvetica-Bold', fontSize=8, leading=10, textColor=colors.HexColor('#E11D48'))

    story = []

    # Title Banner
    story.append(Spacer(1, 10))
    story.append(Paragraph("MobiliiQ: Tactical Command & Spatial Platform", title_style))
    story.append(Paragraph("Master Jira Work Breakdown Structure: Epics, User Stories & Role-Based Delivery Guide", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#2563EB'), spaceBefore=2, spaceAfter=14))

    # Document Control Metadata Box
    meta_data = [
        [
            Paragraph("<b>Document ID:</b> DOC-JIRA-MOB-2026-V1.0", table_cell_style),
            Paragraph("<b>Classification:</b> RESTRICTED // ENGINEERING SPEC", table_cell_style)
        ],
        [
            Paragraph("<b>Target Roles:</b> BA, UI/UX, Dev, QA Lead", table_cell_style),
            Paragraph("<b>Status:</b> BASELINED // SPRINTS 1–5 ACTIVE (DONE)", table_cell_style)
        ],
        [
            Paragraph("<b>Project Key:</b> MOB / TRAF", table_cell_style),
            Paragraph("<b>Architecture:</b> Signal-to-Street Loop GIS", table_cell_style)
        ]
    ]
    t_meta = Table(meta_data, colWidths=[250, 254])
    t_meta.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_meta)
    story.append(Spacer(1, 14))

    # Executive Overview
    story.append(Paragraph("1. Executive Summary & Team Roles", h1_style))
    story.append(Paragraph(
        "This specification establishes the full <b>Jira Work Breakdown Structure (WBS)</b> for the MobiliiQ City Traffic Intelligence & Peak Density Platform. Every Epic is decomposed into production-ready User Stories with concrete Acceptance Criteria and distinct <b>Role-Based Subtasks</b> tailored to four core cross-functional engineering disciplines:",
        body_style
    ))

    # 4 Roles Summary Cards
    roles_table_data = [
        [
            Paragraph("<b>Role</b>", table_header_style),
            Paragraph("<b>Primary Discipline Ownership</b>", table_header_style),
            Paragraph("<b>Key Deliverables</b>", table_header_style)
        ],
        [
            Paragraph("<b>Business Analyst (Lead)</b>", role_badge_ba),
            Paragraph("Functional scoping, statutory police compliance, RACI matrix, KPI formulas, data dictionaries, and operational acceptance sign-offs.", table_cell_style),
            Paragraph("Security specs, PIS bottleneck formula, briefing templates.", table_cell_style)
        ],
        [
            Paragraph("<b>UI/UX Designer</b>", role_badge_ui),
            Paragraph("Design tokens, dark command-center HUD, WCAG sunlight contrast, Leaflet vector markers, and sliding diagnostic drawers.", table_cell_style),
            Paragraph("Figma tokens, responsive tablet layouts, HUD wireframes.", table_cell_style)
        ],
        [
            Paragraph("<b>Developer (Lead)</b>", role_badge_dev),
            Paragraph("Node.js / Express microservices, WebSockets, PostGIS spatial schemas, kinematics movement engine, and real-time GIS rendering.", table_cell_style),
            Paragraph("REST APIs, WebSocket stream, Leaflet dynamic layers, auto-dispatch.", table_cell_style)
        ],
        [
            Paragraph("<b>QA Analyst</b>", role_badge_qa),
            Paragraph("Automated test matrices, penetration/MFA bypass tests, 60 FPS GIS performance benchmarks, and regression suites.", table_cell_style),
            Paragraph("Security audit logs, rate-limit testing, fallback resilience.", table_cell_style)
        ]
    ]
    t_roles = Table(roles_table_data, colWidths=[110, 244, 150])
    t_roles.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#0F172A')),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_roles)
    story.append(Spacer(1, 14))

    # 5 Sprints Roadmap Summary
    story.append(Paragraph("2. Sprint Delivery Roadmap", h1_style))
    roadmap_data = [
        [Paragraph("<b>Sprint</b>", table_header_style), Paragraph("<b>Phase & Focus</b>", table_header_style), Paragraph("<b>Primary Milestone</b>", table_header_style), Paragraph("<b>Status</b>", table_header_style)],
        [Paragraph("Sprint 1", table_cell_bold), Paragraph("Security, Login, SSO & Role Access (EPIC-0)", table_cell_style), Paragraph("Auth & Security compliance verified", table_cell_style), Paragraph("<font color='#059669'><b>DONE</b></font>", table_cell_style)],
        [Paragraph("Sprint 2", table_cell_bold), Paragraph("Ingestion & Spatial Preprocessing (EPIC-1)", table_cell_style), Paragraph("Data schema & throughput validated", table_cell_style), Paragraph("<font color='#059669'><b>DONE</b></font>", table_cell_style)],
        [Paragraph("Sprint 3", table_cell_bold), Paragraph("Core GIS & Dynamic Spatial Heatmap (EPIC-2)", table_cell_style), Paragraph("60 FPS vector map & road corridors", table_cell_style), Paragraph("<font color='#059669'><b>DONE</b></font>", table_cell_style)],
        [Paragraph("Sprint 4", table_cell_bold), Paragraph("Temporal Playback & Peak Detection (EPIC-3)", table_cell_style), Paragraph("24-hr scrubber & historical deltas", table_cell_style), Paragraph("<font color='#059669'><b>DONE</b></font>", table_cell_style)],
        [Paragraph("Sprint 5", table_cell_bold), Paragraph("Bottlenecks, Field Tablet & Police UAT (EPIC-4, 5)", table_cell_style), Paragraph("Leaderboard, PDF shift export & field sign-off", table_cell_style), Paragraph("<font color='#059669'><b>DONE</b></font>", table_cell_style)]
    ]
    t_road = Table(roadmap_data, colWidths=[60, 240, 144, 60])
    t_road.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1E3A8A')),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_road)

    story.append(PageBreak())

    # 3. Complete Breakdown of Epics, Stories & Roles
    story.append(Paragraph("3. Detailed Epics, Stories & Role-Based Work Breakdown", h1_style))

    epics_data = [
        {
            "id": "EPIC-0",
            "title": "Secure Police Authentication, Multi-Factor Auth (MFA) & RBAC",
            "goal": "Provide a hardened, compliant login and authorization portal tailored to police personnel across hierarchy ranks (Command HQ, Division Chiefs, Field Officers).",
            "stories": [
                {
                    "key": "TRAF-001",
                    "title": "Police Department Secure Login, SSO & Multi-Factor Authentication",
                    "statement": "As a Police Department Officer or Command Staff, I want to securely authenticate using Department ID / Police SSO with MFA, so that unauthorized personnel cannot access sensitive live city surveillance.",
                    "ac": [
                        "Supports Badge ID/Email + Password and Department SSO (SAML 2.0 / OpenID Connect).",
                        "Mandatory MFA via TOTP Authenticator app or Gov SMS/Email OTP with 60s countdown.",
                        "Brute-force protection: Account locks for 15 minutes after 5 consecutive failed attempts.",
                        "Session timeout after 30 minutes of inactivity with a 2-minute renewal prompt."
                    ],
                    "tasks": [
                        ("BA", "TRAF-002: Define police security compliance rules, password complexity, and lockout policies."),
                        ("BA", "TRAF-003: Map department hierarchy roles to permission boundaries (SuperAdmin, CommandHQ, DivisionChief, FieldPatrol)."),
                        ("UI/UX", "TRAF-004: Design command-center dark theme Login screen with Department branding and SSO button."),
                        ("UI/UX", "TRAF-005: Design 6-digit MFA OTP verification modal with auto-focus digit inputs and resend timer."),
                        ("UI/UX", "TRAF-006: Design Inactivity Warning Modal ('Session Expiring in 120s') and Locked Account error screen."),
                        ("Dev", "TRAF-007: Build Auth Microservice supporting OAuth2 / OIDC and Argon2id password hashing."),
                        ("Dev", "TRAF-008: Implement TOTP / SMS OTP verification endpoints with token rotation and Redis rate-limiting."),
                        ("Dev", "TRAF-009: Build frontend Login page, MFA challenge screen, and silent token refresh interceptor."),
                        ("QA", "TRAF-010: Perform brute-force penetration testing to ensure lockout triggers after 5 invalid attempts."),
                        ("QA", "TRAF-011: Verify MFA bypass prevention (direct URL manipulation, expired OTP reuse, replay attacks)."),
                        ("QA", "TRAF-012: Validate session inactivity timeout and token revocation upon logout.")
                    ]
                },
                {
                    "key": "TRAF-020",
                    "title": "Role-Based Geospatial Access Control & Security Audit Logging",
                    "statement": "As a Police Internal Security Auditor, I want the system to restrict map views according to officer precinct assignments and log every login and export event, so that audit trails are maintained for statutory compliance.",
                    "ac": [
                        "Field Patrol Officers strictly scoped to assigned precinct bounding box with visual watermark.",
                        "Command HQ Commander has system-wide unrestricted visibility across all 5 divisions.",
                        "Every login, password reset, and PDF/CSV export logged with IP, timestamp, and Officer ID in an immutable log."
                    ],
                    "tasks": [
                        ("BA", "TRAF-021: Document precinct-level data access governance rules and statutory 180-day audit retention."),
                        ("UI/UX", "TRAF-022: Design 'Access Restricted / Out-of-Precinct' watermark banner and Audit Log Viewer UI."),
                        ("Dev", "TRAF-023: Implement RBAC middleware enforcing precinct-scoped spatial queries (WHERE precinct = :user_precinct)."),
                        ("Dev", "TRAF-024: Build asynchronous audit logging service recording all security-relevant transactions into append-only log."),
                        ("QA", "TRAF-025: Verify horizontal privilege escalation prevention and ensure audit logs are immutable.")
                    ]
                }
            ]
        },
        {
            "id": "EPIC-1",
            "title": "Traffic Data Ingestion & Spatial Preprocessing",
            "goal": "Establish continuous ingestion, normalization, and geographic aggregation of traffic speed, volume, and sensor/GPS probe telemetry.",
            "stories": [
                {
                    "key": "TRAF-101",
                    "title": "Multi-Source Traffic Data Normalization & Ingestion Engine",
                    "statement": "As a System Architect, I want to ingest sensor feeds, GPS probes, and camera counting feeds into a unified spatial schema, so that location and density metrics can be plotted consistently across intersections.",
                    "ac": [
                        "Ingestion pipeline handles at least 1,500 records/sec with < 2 second latency.",
                        "Geo-coordinates adhere to standard WGS84 (lat, lng).",
                        "Outputs normalized 4-tier density: Free Flow (0-25%), Moderate (26-50%), Congested (51-75%), Gridlock (76-100%)."
                    ],
                    "tasks": [
                        ("BA", "TRAF-102: Document traffic sensor feed specifications (loop detectors, GPS probes, CCTV cameras)."),
                        ("BA", "TRAF-103: Define business rules for calculating Congestion Index from speed vs. capacity limits."),
                        ("UI/UX", "TRAF-104: Define standardized color tokens and visual scales for density thresholds."),
                        ("Dev", "TRAF-105: Implement streaming ingestion pipeline and PostGIS spatial database schema with GIST indexing."),
                        ("Dev", "TRAF-106: Develop RESTful/WebSocket microservice emitting aggregated traffic density frames."),
                        ("QA", "TRAF-107: Write automated schema validation tests for incoming malformed GPS records and burst load tests.")
                    ]
                }
            ]
        },
        {
            "id": "EPIC-2",
            "title": "Interactive GIS Heatmap & Density Visualization",
            "goal": "Provide traffic police with an interactive, multi-layer GIS map rendering real-time and clustered traffic densities across city arterial corridors.",
            "stories": [
                {
                    "key": "TRAF-201",
                    "title": "High-Performance Vector Map with Dynamic Density Heatmap Layer",
                    "statement": "As a Traffic Police Command Officer, I want an interactive digital map that renders density overlays and color-coded road segments, so that I can immediately pinpoint which sectors and junctions are gridlocked.",
                    "ac": [
                        "Map renders smoothly at 60 FPS during zoom, pan, and layer toggles.",
                        "Color-coded road vectors update within 3 seconds of new data arrival.",
                        "Clicking any road segment displays a tooltip with corridor name, average speed, congestion level, and active vehicle count."
                    ],
                    "tasks": [
                        ("BA", "TRAF-202: Specify operational junction metadata required by field officers (Junction ID, Division, CCTV links)."),
                        ("BA", "TRAF-203: Map out priority arterial roads and critical emergency corridors."),
                        ("UI/UX", "TRAF-204: Design dark mode command-center map interface with high-contrast road styling and radar pins."),
                        ("UI/UX", "TRAF-205: Create micro-interactions for hover states, tooltip cards, and selected junction details drawer."),
                        ("Dev", "TRAF-206: Integrate Leaflet/Mapbox vector layers with custom coordinate geometry rendering."),
                        ("Dev", "TRAF-207: Implement viewport bounding box queries (ST_Contains) to load only visible geometries."),
                        ("QA", "TRAF-208: Verify cross-browser rendering performance and test map coordinate drift across zoom levels.")
                    ]
                }
            ]
        },
        {
            "id": "EPIC-3",
            "title": "Temporal Analysis & Congestion Time-Slider",
            "goal": "Empower traffic managers to scrub through time, analyze recurring hourly cycles, and identify peak congestion windows.",
            "stories": [
                {
                    "key": "TRAF-301",
                    "title": "Temporal Scrubber & 24-Hour Congestion Playback",
                    "statement": "As a Traffic Planning Analyst, I want to scrub backward through time across hours and specific dates, so that I can observe when congestion starts forming and which bottlenecks trigger downstream gridlock.",
                    "ac": [
                        "Interactive time-slider supports 15-minute granular steps across 24 hours (00:00 to 23:45).",
                        "Includes Play/Pause simulation loop with 1x, 2x, 4x variable playback speeds.",
                        "Supports comparison mode: Weekday Morning Peak (08:00 - 11:00) vs. Evening Peak (17:00 - 20:00)."
                    ],
                    "tasks": [
                        ("BA", "TRAF-302: Define default peak operational windows (Morning Rush, Evening Rush, Weekend late night)."),
                        ("BA", "TRAF-303: Document requirements for historical comparison metrics (Congestion Delta vs. 4-Week Moving Baseline)."),
                        ("UI/UX", "TRAF-304: Design interactive time scrubber HUD with mini-histogram showing city congestion volume behind slider."),
                        ("UI/UX", "TRAF-305: Design Playback HUD controls (Play/Pause, speed cycle buttons, digital clock badge)."),
                        ("Dev", "TRAF-306: Build timeline playback controller with frame caching to prevent network stuttering during scrub."),
                        ("Dev", "TRAF-307: Develop historical time-bucket SQL aggregations (date_trunc('minute', timestamp))."),
                        ("QA", "TRAF-308: Perform temporal accuracy testing: verify that historical data corresponds exactly to selected timestamp.")
                    ]
                }
            ]
        },
        {
            "id": "EPIC-4",
            "title": "Recurring Bottleneck Identification & Executive Analytics",
            "goal": "Automatically compute, rank, and report recurring choke points to optimize traffic police deployment and signal phase pre-emption.",
            "stories": [
                {
                    "key": "TRAF-401",
                    "title": "Automated Recurring Bottleneck Detection & Ranking Leaderboard",
                    "statement": "As a Traffic Police Commissioner / DCP Traffic, I want an automated leaderboard of top recurring congestion zones with duration metrics, so that I can assign patrol officers and adjust signal timings before peak hours begin.",
                    "ac": [
                        "Leaderboard automatically sorts hotspots by Priority Intelligence Score (PIS).",
                        "Displays recurrence frequency (e.g. 6/7 days), average delay duration, and peak congestion window.",
                        "One-click action focuses the hotspot directly on the GIS map with fly-to animation.",
                        "One-click export of executive police shift handover reports in printable format."
                    ],
                    "tasks": [
                        ("BA", "TRAF-402: Define mathematical bottleneck formula: PIS = (Congestion * 0.45) + (Recurrence * 0.35) + (Deterioration * 0.20)."),
                        ("BA", "TRAF-403: Draft report structure and KPIs required for daily police shift handovers."),
                        ("UI/UX", "TRAF-404: Design summary KPI cards (Avg City Speed, Active Gridlocks, Peak Onset Time, PIS breakdown)."),
                        ("UI/UX", "TRAF-405: Design printable PDF layout for executive police shift handover reports with sanitized styling."),
                        ("Dev", "TRAF-406: Implement recurrent choke-point algorithm and rolling 7-day and 30-day temporal aggregations."),
                        ("Dev", "TRAF-407: Build frontend Hotspot Leaderboard component with multi-column sorting and flyTo map integration."),
                        ("Dev", "TRAF-408: Implement client-side CSV export engine and printable shift briefing generator."),
                        ("QA", "TRAF-409: Validate mathematical ranking against ground-truth datasets and test print dialog rendering.")
                    ]
                }
            ]
        },
        {
            "id": "EPIC-5",
            "title": "Field Usability & Tablet Deployment",
            "goal": "Ensure field tablet responsiveness and reliable touch operation for traffic officers on motorcycle or interceptor patrol.",
            "stories": [
                {
                    "key": "TRAF-501",
                    "title": "Responsive Field Tablet View & Touch Ergonomics",
                    "statement": "As a Field Traffic Inspector on patrol, I want a responsive tablet-optimized interface with access limited to my specific traffic zone, so that I can quickly check my sector's traffic state on mobile patrol without visual clutter.",
                    "ac": [
                        "Touch-friendly controls with minimal tap targets of at least 48x48px on touchscreens.",
                        "Page load time < 2.0 seconds over 4G/LTE mobile networks.",
                        "High-contrast sunlight visibility conforming to WCAG 2.1 AA standards."
                    ],
                    "tasks": [
                        ("BA", "TRAF-502: Conduct user walkthroughs with field officers to validate patrol vehicle dashboard mounts and ergonomics."),
                        ("UI/UX", "TRAF-503: Create responsive tablet layout adaptations with collapsible control panels and high-glare contrast."),
                        ("Dev", "TRAF-504: Optimize frontend bundle size and configure offline caching for map tiles."),
                        ("QA", "TRAF-505: Execute mobile/tablet responsiveness testing across varying viewport dimensions and 4G throttling.")
                    ]
                }
            ]
        }
    ]

    for epic in epics_data:
        story.append(Paragraph(f"<b>{epic['id']}: {epic['title']}</b>", h2_style))
        story.append(Paragraph(f"<b>Epic Goal:</b> {epic['goal']}", body_style))
        story.append(Spacer(1, 4))

        for story_item in epic['stories']:
            story_block = []
            story_block.append(Paragraph(f"<b>Story {story_item['key']}: {story_item['title']}</b>", h3_style))
            story_block.append(Paragraph(f"<i>User Story:</i> {story_item['statement']}", user_story_style))
            
            # Acceptance Criteria
            ac_text = "<b>Acceptance Criteria:</b><br/>" + "<br/>".join([f"• {ac}" for ac in story_item['ac']])
            story_block.append(Paragraph(ac_text, body_style))
            story_block.append(Spacer(1, 4))

            # Role tasks table
            tasks_data = [[
                Paragraph("<b>Role</b>", table_header_style),
                Paragraph("<b>Task Key & Description</b>", table_header_style),
                Paragraph("<b>Status</b>", table_header_style)
            ]]
            for role_name, task_desc in story_item['tasks']:
                badge_style = role_badge_ba if role_name == 'BA' else (
                    role_badge_ui if role_name == 'UI/UX' else (
                        role_badge_dev if role_name == 'Dev' else role_badge_qa
                    )
                )
                tasks_data.append([
                    Paragraph(f"<b>{role_name}</b>", badge_style),
                    Paragraph(task_desc, table_cell_style),
                    Paragraph("<font color='#059669'><b>DONE</b></font>", table_cell_bold)
                ])

            t_tasks = Table(tasks_data, colWidths=[65, 385, 54])
            t_tasks.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#334155')),
                ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
                ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
                ('TOPPADDING', (0,0), (-1,-1), 3),
                ('BOTTOMPADDING', (0,0), (-1,-1), 3),
                ('LEFTPADDING', (0,0), (-1,-1), 5),
                ('RIGHTPADDING', (0,0), (-1,-1), 5),
            ]))
            story_block.append(t_tasks)
            story_block.append(Spacer(1, 8))

            story.append(KeepTogether(story_block))

        story.append(Spacer(1, 6))

    story.append(PageBreak())

    # 4. Master Jira Import & Traceability Table
    story.append(Paragraph("4. Master Jira Issues & Role Traceability Matrix", h1_style))
    story.append(Paragraph(
        "Complete traceability table mapping all Epics, User Stories, and Engineering Subtasks to their respective functional role, story point estimation, sprint allocation, and verified completion status.",
        body_style
    ))

    master_table_data = [
        [
            Paragraph("<b>Issue Key</b>", table_header_style),
            Paragraph("<b>Issue Type</b>", table_header_style),
            Paragraph("<b>Summary Description</b>", table_header_style),
            Paragraph("<b>Assignee Role</b>", table_header_style),
            Paragraph("<b>Pts</b>", table_header_style),
            Paragraph("<b>Sprint</b>", table_header_style),
            Paragraph("<b>Status</b>", table_header_style)
        ]
    ]

    # Sample rows from the complete 40+ tickets in JIRA_IMPLEMENTATION_PLAN.md
    raw_tickets = [
        ("EPIC-0", "Epic", "Secure Police Auth, MFA & Role-Based Access Control", "Security Lead", "-", "Sprint 1", "DONE"),
        ("TRAF-001", "Story", "Police Department Secure Login, SSO & MFA", "Security Dev", "8", "Sprint 1", "DONE"),
        ("TRAF-002", "Subtask", "Document police security compliance, password & lockout rules", "Business Analyst", "3", "Sprint 1", "DONE"),
        ("TRAF-003", "Subtask", "Map department hierarchy roles to permission boundaries", "Business Analyst", "2", "Sprint 1", "DONE"),
        ("TRAF-004", "Subtask", "Design command-center dark theme Login screen & SSO flow", "UI/UX Designer", "3", "Sprint 1", "DONE"),
        ("TRAF-005", "Subtask", "Design MFA OTP verification modal with countdown timer", "UI/UX Designer", "2", "Sprint 1", "DONE"),
        ("TRAF-006", "Subtask", "Design session timeout warning modal & locked account UI", "UI/UX Designer", "2", "Sprint 1", "DONE"),
        ("TRAF-007", "Subtask", "Implement OAuth2/OIDC & Argon2id auth backend service", "Developer", "5", "Sprint 1", "DONE"),
        ("TRAF-008", "Subtask", "Implement TOTP/SMS MFA endpoints & Redis rate limiting", "Developer", "5", "Sprint 1", "DONE"),
        ("TRAF-009", "Subtask", "Build frontend Login page, MFA challenge & token refresh", "Developer", "5", "Sprint 1", "DONE"),
        ("TRAF-010", "Subtask", "Execute brute force & account lockout penetration testing", "QA Tester", "3", "Sprint 1", "DONE"),
        ("TRAF-011", "Subtask", "Verify MFA bypass prevention & token replay security", "QA Tester", "3", "Sprint 1", "DONE"),
        ("TRAF-012", "Subtask", "Validate session inactivity timeout & token revocation", "QA Tester", "2", "Sprint 1", "DONE"),
        ("TRAF-020", "Story", "Role-Based Geospatial Access Control & Security Audit Logging", "Fullstack Dev", "8", "Sprint 1", "DONE"),
        ("TRAF-021", "Subtask", "Document precinct data access governance & audit log specs", "Business Analyst", "2", "Sprint 1", "DONE"),
        ("TRAF-022", "Subtask", "Design out-of-precinct access indicator & Audit Log Viewer UI", "UI/UX Designer", "3", "Sprint 1", "DONE"),
        ("TRAF-023", "Subtask", "Implement RBAC middleware with precinct-scoped queries", "Developer", "5", "Sprint 1", "DONE"),
        ("TRAF-024", "Subtask", "Build append-only security audit logging service", "Developer", "3", "Sprint 1", "DONE"),
        ("TRAF-025", "Subtask", "Perform privilege escalation & audit immutability testing", "QA Tester", "3", "Sprint 1", "DONE"),
        ("EPIC-1", "Epic", "Traffic Data Ingestion & Spatial Preprocessing", "Tech Lead", "-", "Sprint 2", "DONE"),
        ("TRAF-101", "Story", "Multi-Source Traffic Data Normalization & Ingestion Engine", "Tech Lead", "8", "Sprint 2", "DONE"),
        ("TRAF-102", "Subtask", "Document traffic sensor feeds and data dictionary", "Business Analyst", "3", "Sprint 2", "DONE"),
        ("TRAF-103", "Subtask", "Define density color scales and visual legend", "UI/UX Designer", "2", "Sprint 2", "DONE"),
        ("TRAF-104", "Subtask", "Build streaming ingestion pipeline & PostGIS schema", "Developer", "5", "Sprint 2", "DONE"),
        ("TRAF-105", "Subtask", "Create automated schema validation and load test suites", "QA Tester", "3", "Sprint 2", "DONE"),
        ("EPIC-2", "Epic", "Interactive GIS Heatmap & Density Visualization", "Frontend Lead", "-", "Sprint 3", "DONE"),
        ("TRAF-201", "Story", "High-Performance Vector Map with Dynamic Density Heatmap", "Fullstack Dev", "8", "Sprint 3", "DONE"),
        ("TRAF-202", "Subtask", "Specify junction metadata fields & police operational needs", "Business Analyst", "2", "Sprint 3", "DONE"),
        ("TRAF-203", "Subtask", "High-fidelity dark mode command center map UI design", "UI/UX Designer", "5", "Sprint 3", "DONE"),
        ("TRAF-204", "Subtask", "Mapbox/Leaflet vector layer & spatial bounding box queries", "Developer", "8", "Sprint 3", "DONE"),
        ("TRAF-205", "Subtask", "Map rendering 60 FPS performance and multi-browser testing", "QA Tester", "3", "Sprint 3", "DONE"),
        ("EPIC-3", "Epic", "Temporal Analysis & Congestion Time-Slider", "Fullstack Dev", "-", "Sprint 4", "DONE"),
        ("TRAF-301", "Story", "Temporal Scrubber & 24-Hour Congestion Playback", "Fullstack Dev", "8", "Sprint 4", "DONE"),
        ("TRAF-302", "Subtask", "Define operational peak period windows and baseline metrics", "Business Analyst", "2", "Sprint 4", "DONE"),
        ("TRAF-303", "Subtask", "Design interactive time scrubber with activity histogram", "UI/UX Designer", "3", "Sprint 4", "DONE"),
        ("TRAF-304", "Subtask", "Build playback animation engine and temporal aggregations", "Developer", "8", "Sprint 4", "DONE"),
        ("TRAF-305", "Subtask", "Temporal query accuracy, playback sync, and timezone tests", "QA Tester", "3", "Sprint 4", "DONE"),
        ("EPIC-4", "Epic", "Recurring Bottleneck Identification & Executive Analytics", "Backend Dev", "-", "Sprint 5", "DONE"),
        ("TRAF-401", "Story", "Automated Recurring Bottleneck Detection & Leaderboard", "Fullstack Dev", "5", "Sprint 5", "DONE"),
        ("TRAF-402", "Subtask", "Define mathematical bottleneck formula & executive KPIs", "Business Analyst", "2", "Sprint 5", "DONE"),
        ("TRAF-403", "Subtask", "Design leaderboard cards and printable PDF shift report", "UI/UX Designer", "3", "Sprint 5", "DONE"),
        ("TRAF-404", "Subtask", "Implement recurrent choke-point algorithm & PDF export", "Developer", "5", "Sprint 5", "DONE"),
        ("TRAF-405", "Subtask", "Ground-truth bottleneck validation & report testing", "QA Tester", "3", "Sprint 5", "DONE"),
        ("EPIC-5", "Epic", "Field Usability & Tablet Deployment", "Fullstack Dev", "-", "Sprint 5", "DONE"),
        ("TRAF-501", "Story", "Responsive Field Tablet View & Touch Ergonomics", "Fullstack Dev", "5", "Sprint 5", "DONE"),
        ("TRAF-502", "Subtask", "Conduct user walkthroughs with field officers for ergonomics", "Business Analyst", "2", "Sprint 5", "DONE"),
        ("TRAF-503", "Subtask", "Touch-optimized tablet UI & high-glare contrast testing", "UI/UX Designer", "3", "Sprint 5", "DONE"),
        ("TRAF-504", "Subtask", "Frontend bundle optimization & Service Worker caching", "Developer", "5", "Sprint 5", "DONE"),
        ("TRAF-505", "Subtask", "Mobile tablet viewport & network throttling testing", "QA Tester", "3", "Sprint 5", "DONE")
    ]

    for key, itype, summary, role, pts, sprint, status in raw_tickets:
        is_epic = itype == "Epic"
        is_story = itype == "Story"

        c_style = table_cell_bold if (is_epic or is_story) else table_cell_style
        
        # Color role
        if "Analyst" in role:
            r_style = role_badge_ba
        elif "Designer" in role:
            r_style = role_badge_ui
        elif "Dev" in role:
            r_style = role_badge_dev
        elif "QA" in role:
            r_style = role_badge_qa
        else:
            r_style = table_cell_bold

        master_table_data.append([
            Paragraph(f"<b>{key}</b>", c_style),
            Paragraph(itype, c_style),
            Paragraph(summary, c_style),
            Paragraph(role, r_style),
            Paragraph(pts, c_style),
            Paragraph(sprint, c_style),
            Paragraph(f"<font color='#059669'><b>{status}</b></font>", table_cell_bold)
        ])

    t_master = Table(master_table_data, colWidths=[52, 48, 178, 100, 24, 52, 50], repeatRows=1)
    t_master.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#0F172A')),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 4),
        ('RIGHTPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_master)

    # Build document
    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"Successfully generated: {filename}")

if __name__ == '__main__':
    output_pdf = os.path.join(os.path.dirname(__file__), "MOBILIIQ_EPICS_AND_STORIES_WITH_ROLES.pdf")
    build_pdf(output_pdf)
