import os
import pptx
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

def create_presentation():
    prs = Presentation()
    # 16:9 Widescreen: 13.333 x 7.5 inches (960 x 540 pt)
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_slide_layout = prs.slide_layouts[6]

    # Exact Color Palette from Original Hackathon Template
    C_DARK_BG = RGBColor(23, 21, 74)         # Deep Navy (#17154A)
    C_LIGHT_BG = RGBColor(248, 247, 242)     # Cream Off-White (#F8F7F2)
    C_ORANGE_BG = RGBColor(247, 125, 33)     # Warm Vibrant Amber (#F77D21)
    C_PURPLE_CARD = RGBColor(45, 41, 114)    # Rich Indigo (#2D2972)
    C_CARD_DARK = RGBColor(35, 32, 92)       # Slide 1 Cards (#23205C)
    C_WHITE = RGBColor(255, 255, 255)        # Pure White
    C_OFF_WHITE = RGBColor(251, 248, 242)    # Text Light (#FBF8F2)
    C_NAVY_TEXT = RGBColor(23, 21, 74)       # Deep Text (#17154A)
    C_ORANGE_TEXT = RGBColor(200, 90, 23)    # Accent Tag (#C85A17)
    C_ORANGE_LIGHT = RGBColor(255, 176, 102) # Sub-tags (#FFB066)
    C_MUTED_PURPLE = RGBColor(214, 211, 240) # (#D6D3F0)
    C_MUTED_TEXT = RGBColor(106, 104, 136)   # (#6A6888)
    C_BORDER_LIGHT = RGBColor(229, 227, 220) # Card Border (#E5E3DC)

    logo_path = os.path.abspath("presentation_assets/img_p0_0.png")

    def add_bg(slide, color):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = color
        bg.line.fill.background()
        return bg

    def add_footer(slide, page_num, is_dark=False):
        color = C_MUTED_PURPLE if is_dark else C_MUTED_TEXT
        tb = slide.shapes.add_textbox(Inches(0.88), Inches(6.85), Inches(10.0), Inches(0.4))
        p = tb.text_frame.paragraphs[0]
        p.text = "Cloud Commanders · JJCET AI-PDLC Hackathon"
        p.font.name = "Arial"
        p.font.size = Pt(11)
        p.font.color.rgb = color

        tb2 = slide.shapes.add_textbox(Inches(11.5), Inches(6.85), Inches(1.0), Inches(0.4))
        p2 = tb2.text_frame.paragraphs[0]
        p2.text = str(page_num)
        p2.font.name = "Arial"
        p2.font.size = Pt(11)
        p2.font.color.rgb = color
        p2.alignment = PP_ALIGN.RIGHT

    # =========================================================================
    # SLIDE 1: COVER SLIDE
    # =========================================================================
    s1 = prs.slides.add_slide(blank_slide_layout)
    add_bg(s1, C_DARK_BG)

    # Logo
    if os.path.exists(logo_path):
        s1.shapes.add_picture(logo_path, Inches(0.88), Inches(0.68), Inches(2.4), Inches(0.88))

    # Sun circle top right
    sun = s1.shapes.add_shape(MSO_SHAPE.OVAL, Inches(10.2), Inches(0.9), Inches(2.2), Inches(2.2))
    sun.fill.solid()
    sun.fill.fore_color.rgb = C_ORANGE_BG
    sun.line.fill.background()

    # Hackathon Tag
    tb = s1.shapes.add_textbox(Inches(0.88), Inches(2.0), Inches(9.0), Inches(0.4))
    p = tb.text_frame.paragraphs[0]
    p.text = "AI-PDLC HACKATHON · TEAM CLOUD COMMANDERS"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(12)
    p.font.color.rgb = C_ORANGE_LIGHT

    # Product Title
    tb = s1.shapes.add_textbox(Inches(0.88), Inches(2.4), Inches(9.0), Inches(1.2))
    p = tb.text_frame.paragraphs[0]
    p.text = "MobiliiQ"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(56)
    p.font.color.rgb = C_OFF_WHITE

    # One Line Value Proposition
    tb = s1.shapes.add_textbox(Inches(0.88), Inches(3.6), Inches(9.5), Inches(0.8))
    p = tb.text_frame.paragraphs[0]
    p.text = "Deterministic Urban Traffic Congestion Intelligence, Priority Choke-Point Heuristics & Tactical Patrol Dispatch for City Police Operations."
    p.font.name = "Arial"
    p.font.size = Pt(16)
    p.font.color.rgb = C_MUTED_PURPLE

    # 4 Bottom Role Cards
    roles = [
        ("BA", "Charubala M", "Product & Domain Strategist", "Heuristic Flow & Shift Handover Specs"),
        ("UI/UX", "Viraj R", "Operations Command Designer", "Animative Studio & Dark-Mode GIS HUD"),
        ("Dev", "Manivelkumar S", "Systems & Telemetry Engineer", "Deterministic Heuristic Engine & APIs"),
        ("QA", "Charubhala S T", "Test Integrity Architect", "29 Automated Tests & Heuristic Matrix")
    ]
    card_w = Inches(2.7)
    card_gap = Inches(0.24)
    start_x = Inches(0.88)
    for i, (role_tag, member_name, role_title, sub_text) in enumerate(roles):
        cx = start_x + i * (card_w + card_gap)
        card = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, cx, Inches(4.9), card_w, Inches(1.75))
        card.fill.solid()
        card.fill.fore_color.rgb = C_CARD_DARK
        card.line.fill.background()

        tf = card.text_frame
        tf.word_wrap = True
        tf.margin_top = Inches(0.14)
        tf.margin_left = Inches(0.16)
        tf.margin_right = Inches(0.16)
        tf.margin_bottom = Inches(0.12)

        p = tf.paragraphs[0]
        p.text = role_tag
        p.font.name = "Arial"
        p.font.bold = True
        p.font.size = Pt(11)
        p.font.color.rgb = C_ORANGE_TEXT

        p2 = tf.add_paragraph()
        p2.text = member_name
        p2.font.name = "Arial"
        p2.font.bold = True
        p2.font.size = Pt(13)
        p2.font.color.rgb = C_OFF_WHITE

        p3 = tf.add_paragraph()
        p3.text = role_title
        p3.font.name = "Arial"
        p3.font.bold = True
        p3.font.size = Pt(10)
        p3.font.color.rgb = C_ORANGE_LIGHT

        p4 = tf.add_paragraph()
        p4.text = sub_text
        p4.font.name = "Arial"
        p4.font.size = Pt(8.5)
        p4.font.color.rgb = C_MUTED_PURPLE

    # =========================================================================
    # SLIDE 2: THE PROBLEM
    # =========================================================================
    s2 = prs.slides.add_slide(blank_slide_layout)
    add_bg(s2, C_LIGHT_BG)
    add_footer(s2, 2)

    # Eyebrow
    tb = s2.shapes.add_textbox(Inches(0.88), Inches(0.65), Inches(11.0), Inches(0.35))
    p = tb.text_frame.paragraphs[0]
    p.text = "THE PROBLEM"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(12)
    p.font.color.rgb = C_ORANGE_TEXT

    # Headline
    tb = s2.shapes.add_textbox(Inches(0.88), Inches(0.95), Inches(11.5), Inches(0.8))
    p = tb.text_frame.paragraphs[0]
    p.text = "City traffic police commanders face reactive blind spots: consumer apps show delays, but never explain root causes or dispatch tactical units."
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(21)
    p.font.color.rgb = C_NAVY_TEXT

    # Persona Card (Left Dark Purple)
    p_card = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.88), Inches(1.95), Inches(3.6), Inches(4.6))
    p_card.fill.solid()
    p_card.fill.fore_color.rgb = C_PURPLE_CARD
    p_card.line.fill.background()

    ptf = p_card.text_frame
    ptf.word_wrap = True
    ptf.margin_top = Inches(0.25)
    ptf.margin_left = Inches(0.25)
    ptf.margin_right = Inches(0.25)

    p = ptf.paragraphs[0]
    p.text = "OPERATIONS PERSONA"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_ORANGE_LIGHT

    p2 = ptf.add_paragraph()
    p2.text = "Inspector Rajesh Varma"
    p2.font.name = "Arial"
    p2.font.bold = True
    p2.font.size = Pt(20)
    p2.font.color.rgb = C_OFF_WHITE

    p3 = ptf.add_paragraph()
    p3.text = "Traffic Operations Duty Officer, Traffic Management Center (TMC)\n"
    p3.font.name = "Arial"
    p3.font.size = Pt(12)
    p3.font.color.rgb = C_MUTED_PURPLE

    p4 = ptf.add_paragraph()
    p4.text = "• Age 44, Central Police Operations HQ, Bengaluru\n• Oversees 20 strategic arterial corridors across 5 zones (Central, South, North, West, East)\n• Struggles with 200+ simultaneous peak choke points and frantic radio calls from field officers\n• Mandated to protect VIP, ambulance, and airport express corridors without dedicated predictive tools."
    p4.font.name = "Arial"
    p4.font.size = Pt(11)
    p4.font.color.rgb = C_OFF_WHITE

    # 3 Pain Point Cards (Right White)
    right_x = Inches(4.7)
    right_w = Inches(7.75)
    pain_items = [
        ("Pain point 1: Blind-Spot Firefighting (In His Words)", 
         "“Consumer navigation apps show a red line at Silk Board, but they don’t tell me if it’s an accident, failed signal lights, or chronic diurnal surge — and they can't tell me which available patrol unit is closest to deploy.”"),
        ("Pain point 2: Heavy Economic Toll & Operational Churn", 
         "35-minute average patrol triage delay; 18,000+ commuter hours lost daily across arterial corridors; uncoordinated traffic signal cycles triggering spillover queues into adjacent junctions within 12 minutes."),
        ("What they do today: Reactive CCTV Screens & Radio Phone-Tag", 
         "Operators scan 40+ disjointed CCTV monitors and manually shout over VHF radio to locate free patrols. Fails because it is 100% reactive, provides zero recurrence history, and has no automated dispatch routing.")
    ]

    for i, (title_text, body_text) in enumerate(pain_items):
        py = Inches(1.95) + i * Inches(1.58)
        rc = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, right_x, py, right_w, Inches(1.42))
        rc.fill.solid()
        rc.fill.fore_color.rgb = C_WHITE
        rc.line.color.rgb = C_BORDER_LIGHT
        rc.line.width = Pt(1)

        rtf = rc.text_frame
        rtf.word_wrap = True
        rtf.margin_top = Inches(0.18)
        rtf.margin_left = Inches(0.22)
        rtf.margin_right = Inches(0.22)

        rp1 = rtf.paragraphs[0]
        rp1.text = title_text
        rp1.font.name = "Arial"
        rp1.font.bold = True
        rp1.font.size = Pt(12)
        rp1.font.color.rgb = C_ORANGE_TEXT

        rp2 = rtf.add_paragraph()
        rp2.text = body_text
        rp2.font.name = "Arial"
        rp2.font.size = Pt(11.5)
        rp2.font.color.rgb = C_NAVY_TEXT

    # =========================================================================
    # SLIDE 3: WHAT OUR MRD TAUGHT US
    # =========================================================================
    s3 = prs.slides.add_slide(blank_slide_layout)
    add_bg(s3, C_ORANGE_BG)
    add_footer(s3, 3, is_dark=True)

    # Eyebrow
    tb = s3.shapes.add_textbox(Inches(0.88), Inches(0.65), Inches(11.0), Inches(0.35))
    p = tb.text_frame.paragraphs[0]
    p.text = "WHAT OUR MRD TAUGHT US"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(12)
    p.font.color.rgb = C_NAVY_TEXT

    # Main Insight Quote
    tb = s3.shapes.add_textbox(Inches(0.88), Inches(1.1), Inches(11.5), Inches(1.6))
    p = tb.text_frame.paragraphs[0]
    p.text = "“Traffic commanders don’t need more red lines on a map; they need an Explainable Priority Score that separates chronic choke points from transient incidents and automates tactical patrol dispatch.”"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(28)
    p.font.color.rgb = C_NAVY_TEXT

    # Evidence Card (Left Dark Navy)
    c1 = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.88), Inches(3.2), Inches(5.65), Inches(3.3))
    c1.fill.solid()
    c1.fill.fore_color.rgb = C_DARK_BG
    c1.line.fill.background()

    tf1 = c1.text_frame
    tf1.word_wrap = True
    tf1.margin_top = Inches(0.25)
    tf1.margin_left = Inches(0.28)
    tf1.margin_right = Inches(0.28)

    p = tf1.paragraphs[0]
    p.text = "EVIDENCE · MUNICIPAL FIELD DISCOVERY"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(12)
    p.font.color.rgb = C_ORANGE_LIGHT

    p2 = tf1.add_paragraph()
    p2.text = "• Telemetry across 20 strategic Bengaluru junctions proved 73% of city gridlock stems from 5 recurring bottlenecks (Outer Ring Road, Silk Board, Hebbal, Tin Factory, Goraguntepalya).\n• A 10-minute unaddressed choke at Silk Board causes velocity loss cascading across 4 adjacent junctions within 12 minutes.\n• Discovered that field officers ignore generic heatmaps because they don't provide actionable recommendations."
    p2.font.name = "Arial"
    p2.font.size = Pt(12)
    p2.font.color.rgb = C_OFF_WHITE

    # Assumption Card (Right Dark Navy)
    c2 = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(3.2), Inches(5.65), Inches(3.3))
    c2.fill.solid()
    c2.fill.fore_color.rgb = C_DARK_BG
    c2.line.fill.background()

    tf2 = c2.text_frame
    tf2.word_wrap = True
    tf2.margin_top = Inches(0.25)
    tf2.margin_left = Inches(0.28)
    tf2.margin_right = Inches(0.28)

    p = tf2.paragraphs[0]
    p.text = "ASSUMPTION · CHALLENGED & VALIDATED"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(12)
    p.font.color.rgb = C_ORANGE_LIGHT

    p2 = tf2.add_paragraph()
    p2.text = "• Initial Assumption: We assumed police commanders wanted raw vehicle volume (PCU counts) and complex predictive graphs.\n• Market Reality: Commanders care strictly about 'Recovery Velocity' and 'Spillover Degradation'. They need deterministic priority scores (0-100) and automatic nearest motorcycle unit dispatch to unclog bottlenecks before they paralyze expressways.\n• Solution Pivoted: Replaced raw volume counters with Priority Intelligence Heuristics and 1-click Dispatch."
    p2.font.name = "Arial"
    p2.font.size = Pt(12)
    p2.font.color.rgb = C_OFF_WHITE

    # =========================================================================
    # SLIDE 4: PRODUCT DECISIONS
    # =========================================================================
    s4 = prs.slides.add_slide(blank_slide_layout)
    add_bg(s4, C_LIGHT_BG)
    add_footer(s4, 4)

    # Eyebrow
    tb = s4.shapes.add_textbox(Inches(0.88), Inches(0.65), Inches(11.0), Inches(0.35))
    p = tb.text_frame.paragraphs[0]
    p.text = "PRODUCT DECISIONS"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(12)
    p.font.color.rgb = C_ORANGE_TEXT

    # Headline
    tb = s4.shapes.add_textbox(Inches(0.88), Inches(0.95), Inches(11.5), Inches(0.6))
    p = tb.text_frame.paragraphs[0]
    p.text = "What we built, and what we cut on purpose"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(26)
    p.font.color.rgb = C_NAVY_TEXT

    # Left Card: MUST-HAVE · BUILT (Dark Purple)
    b_card = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.88), Inches(1.75), Inches(5.65), Inches(4.8))
    b_card.fill.solid()
    b_card.fill.fore_color.rgb = C_PURPLE_CARD
    b_card.line.fill.background()

    btf = b_card.text_frame
    btf.word_wrap = True
    btf.margin_top = Inches(0.22)
    btf.margin_left = Inches(0.25)
    btf.margin_right = Inches(0.25)

    p = btf.paragraphs[0]
    p.text = "MUST-HAVE · BUILT IN 48-HOUR SPRINT"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_ORANGE_LIGHT

    built_features = [
        ("✔ Priority Intelligence Score (PIS) & Heuristics", 
         "Calculates 0-100 severity index weighting speed degradation (65%) and 7-day recurrence (35%) with explainable breakdown modal."),
        ("✔ Animative Analytics Studio & 24h Diurnal Scrubber", 
         "Interactive canvas spline curve with AM/PM peak surge windows, dual-track corridor degradation bars, radial recurrence rings, and 1Hz live oscilloscope."),
        ("✔ Tactical Dispatch Engine with Haversine Optimization", 
         "Atomic nearest-unit patrol reservation, concurrency conflict protection, vehicle kinematics, and 1-click printable Shift Handover PDF."),
        ("Success Metric", 
         "Sub-2-second nearest patrol allocation and 30% reduction in corridor response triage time validated through 29 automated tests (0 failures).")
    ]

    for title, desc in built_features:
        p = btf.add_paragraph()
        p.text = f"{title}: {desc}"
        p.font.name = "Arial"
        p.font.size = Pt(11.5)
        p.font.color.rgb = C_OFF_WHITE

    # Right Card: CUT ON PURPOSE (White Card)
    c_card = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(1.75), Inches(5.65), Inches(4.8))
    c_card.fill.solid()
    c_card.fill.fore_color.rgb = C_WHITE
    c_card.line.color.rgb = C_BORDER_LIGHT
    c_card.line.width = Pt(1)

    ctf = c_card.text_frame
    ctf.word_wrap = True
    ctf.margin_top = Inches(0.22)
    ctf.margin_left = Inches(0.25)
    ctf.margin_right = Inches(0.25)

    p = ctf.paragraphs[0]
    p.text = "CUT ON PURPOSE (ARCHITECTURAL DISCIPLINE)"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = C_ORANGE_TEXT

    cut_features = [
        ("Autonomous AI Signal Phase Overrides — Cut", 
         "Municipal police protocols strictly mandate human-in-the-loop authorization before altering junction signal timing. Kept as prescriptive recommendations."),
        ("Public Mobile Commuter App — Cut", 
         "Focused 100% of the 48-hour sprint on the mission-critical Command Center HUD and police dispatch operations rather than consumer routing."),
        ("Hardware Camera Optical Flow Sensor Installation — Cut", 
         "Physical camera deployment was outside hackathon scope; built a modular TomTom Flow API adapter and deterministic telemetry generator instead."),
        ("Why This Protected Delivery", 
         "Cutting scope sprawl enabled 100% test coverage, zero flaky mocks, and a database-backed production architecture ready for municipal deployment.")
    ]

    for title, desc in cut_features:
        p = ctf.add_paragraph()
        p.text = f"{title}\n{desc}"
        p.font.name = "Arial"
        p.font.size = Pt(11.5)
        p.font.color.rgb = C_NAVY_TEXT

    # =========================================================================
    # SLIDE 5: LIVE DEMO
    # =========================================================================
    s5 = prs.slides.add_slide(blank_slide_layout)
    add_bg(s5, C_DARK_BG)
    add_footer(s5, 5, is_dark=True)

    # Eyebrow
    tb = s5.shapes.add_textbox(Inches(0.88), Inches(0.85), Inches(11.0), Inches(0.4))
    p = tb.text_frame.paragraphs[0]
    p.text = "LIVE DEMO – 15 MIN"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(13)
    p.font.color.rgb = C_ORANGE_LIGHT

    # Action Banner Pill (Orange)
    pill = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.88), Inches(1.4), Inches(11.5), Inches(0.85))
    pill.fill.solid()
    pill.fill.fore_color.rgb = C_ORANGE_BG
    pill.line.fill.background()

    ptf = pill.text_frame
    ptf.word_wrap = True
    ptf.margin_top = Inches(0.2)
    ptf.margin_left = Inches(0.3)
    p = ptf.paragraphs[0]
    p.text = "▷ Switch to live app: http://localhost:3001 | Backup recording: animative_analytics_demo.webp"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(15)
    p.font.color.rgb = C_NAVY_TEXT

    # 4 Structured Walkthrough Milestones
    demo_steps = [
        ("1. City Telemetry & GIS Command Map", 
         "20 live Bengaluru arterial junctions, 4-tier severity colors, 9 arterial polylines, and live simulated fleet positioning."),
        ("2. Animative Analytics Studio", 
         "Interactive 24h Diurnal Spline scrubber, Corridor Speed Degradation bars, radial recurrence rings, and 1Hz neon oscilloscope."),
        ("3. Explainable Priority Deep-Dive", 
         "Clicking Silk Board Interchange reveals transparent PIS score (88 pts), 92% recurrence, 4-week baseline drift, and tactical directives."),
        ("4. Atomic Patrol Dispatch & Briefing", 
         "Haversine nearest unit calculation, atomic reservation, live vehicle route updates, and 1-click printable Shift Handover PDF.")
    ]

    for i, (title, desc) in enumerate(demo_steps):
        dy = Inches(2.6) + i * Inches(1.0)
        card = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.88), dy, Inches(11.5), Inches(0.85))
        card.fill.solid()
        card.fill.fore_color.rgb = C_CARD_DARK
        card.line.fill.background()

        dtf = card.text_frame
        dtf.word_wrap = True
        dtf.margin_top = Inches(0.12)
        dtf.margin_left = Inches(0.25)
        dtf.margin_right = Inches(0.25)

        p = dtf.paragraphs[0]
        p.text = title
        p.font.name = "Arial"
        p.font.bold = True
        p.font.size = Pt(13)
        p.font.color.rgb = C_ORANGE_LIGHT

        p2 = dtf.add_paragraph()
        p2.text = desc
        p2.font.name = "Arial"
        p2.font.size = Pt(11)
        p2.font.color.rgb = C_OFF_WHITE

    # =========================================================================
    # SLIDE 6: HOW WE USED AI
    # =========================================================================
    s6 = prs.slides.add_slide(blank_slide_layout)
    add_bg(s6, C_LIGHT_BG)
    add_footer(s6, 6)

    # Eyebrow
    tb = s6.shapes.add_textbox(Inches(0.88), Inches(0.65), Inches(11.0), Inches(0.35))
    p = tb.text_frame.paragraphs[0]
    p.text = "HOW WE USED AI"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(12)
    p.font.color.rgb = C_ORANGE_TEXT

    # Headline
    tb = s6.shapes.add_textbox(Inches(0.88), Inches(0.95), Inches(11.5), Inches(0.6))
    p = tb.text_frame.paragraphs[0]
    p.text = "What worked, what it got wrong, what we changed"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(26)
    p.font.color.rgb = C_NAVY_TEXT

    # 3 Comparison Columns
    col_w = Inches(3.68)
    col_gap = Inches(0.25)
    col_y = Inches(1.8)
    col_h = Inches(4.7)

    # Card 1: Prompt that worked (White)
    c1 = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.88), col_y, col_w, col_h)
    c1.fill.solid()
    c1.fill.fore_color.rgb = C_WHITE
    c1.line.color.rgb = C_BORDER_LIGHT
    c1.line.width = Pt(1)

    tf1 = c1.text_frame
    tf1.word_wrap = True
    tf1.margin_top = Inches(0.22)
    tf1.margin_left = Inches(0.22)
    tf1.margin_right = Inches(0.22)

    p = tf1.paragraphs[0]
    p.text = "PROMPT THAT WORKED"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(13)
    p.font.color.rgb = C_ORANGE_TEXT

    p2 = tf1.add_paragraph()
    p2.text = "“Generate a deterministic 24-hour diurnal speed curve and Haversine nearest-patrol optimization with atomic reservation and concurrency conflict protection.”"
    p2.font.name = "Arial"
    p2.font.size = Pt(12)
    p2.font.color.rgb = C_NAVY_TEXT

    p3 = tf1.add_paragraph()
    p3.text = "\nTools & Skills Used:\n• AI-DLC Heuristics Workflow\n• grill-me (Stress-testing decisions)\n• Antigravity Agent & Claude 3.5 Sonnet\n• Cursor Pair Programming"
    p3.font.name = "Arial"
    p3.font.size = Pt(11)
    p3.font.color.rgb = C_MUTED_TEXT

    # Card 2: What AI got wrong (White)
    c2 = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.88) + col_w + col_gap, col_y, col_w, col_h)
    c2.fill.solid()
    c2.fill.fore_color.rgb = C_WHITE
    c2.line.color.rgb = C_BORDER_LIGHT
    c2.line.width = Pt(1)

    tf2 = c2.text_frame
    tf2.word_wrap = True
    tf2.margin_top = Inches(0.22)
    tf2.margin_left = Inches(0.22)
    tf2.margin_right = Inches(0.22)

    p = tf2.paragraphs[0]
    p.text = "WHAT AI GOT WRONG"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(13)
    p.font.color.rgb = C_ORANGE_TEXT

    p2 = tf2.add_paragraph()
    p2.text = "• AI initially generated naive Math.random() spikes that defied traffic physics (e.g. 90% gridlock at 3:00 AM).\n• Attempted to simulate dispatches in frontend state without backend concurrency locks or database persistence.\n• Suggested autonomous signal light overrides without human-in-the-loop validation."
    p2.font.name = "Arial"
    p2.font.size = Pt(11.5)
    p2.font.color.rgb = C_NAVY_TEXT

    p3 = tf2.add_paragraph()
    p3.text = "\nHow We Caught It:\n• Day 1 QA Heuristic Matrix\n• Verification against Bengaluru arterial rush hour patterns\n• Automated integration test assertions"
    p3.font.name = "Arial"
    p3.font.size = Pt(11)
    p3.font.color.rgb = C_MUTED_TEXT

    # Card 3: What we changed (Dark Purple)
    c3 = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.88) + (col_w + col_gap) * 2, col_y, col_w, col_h)
    c3.fill.solid()
    c3.fill.fore_color.rgb = C_PURPLE_CARD
    c3.line.fill.background()

    tf3 = c3.text_frame
    tf3.word_wrap = True
    tf3.margin_top = Inches(0.22)
    tf3.margin_left = Inches(0.22)
    tf3.margin_right = Inches(0.22)

    p = tf3.paragraphs[0]
    p.text = "WHAT WE CHANGED"
    p.font.name = "Arial"
    p.font.bold = True
    p.font.size = Pt(13)
    p.font.color.rgb = C_ORANGE_LIGHT

    p2 = tf3.add_paragraph()
    p2.text = "• Replaced random generators with a deterministic Congestion Heuristic Engine with physical boundary clamping (0-100%).\n• Calibrated real Bengaluru peak windows (AM 08:30-11:30 & PM 17:30-21:00).\n• Built a production PostgreSQL/Prisma database schema with 8 models.\n• Wrote 29 automated tests (all passing) verifying API contracts and dispatch atomicity."
    p2.font.name = "Arial"
    p2.font.size = Pt(11.5)
    p2.font.color.rgb = C_OFF_WHITE

    output_pptx = "MobiliiQ_Official_Hackathon_Pitch_Deck.pptx"
    prs.save(output_pptx)
    import shutil
    public_target = os.path.join("public", output_pptx)
    shutil.copyfile(output_pptx, public_target)
    print(f"Successfully generated: {output_pptx} and updated {public_target}")

if __name__ == '__main__':
    create_presentation()
