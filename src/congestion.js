/**
 * MobiliiQ — Congestion Intelligence Engine
 * Deterministic, rule-based traffic congestion analysis and priority scoring.
 * 
 * NOTE: All traffic metrics, recurrence models, and priority scores
 * are rule-based simulation outputs for hackathon demonstration.
 */

// Initial 20 Hotspots across 5 City Divisions (Central, South, North, East, West)
const INITIAL_HOTSPOTS = [
  {
    id: "HOTSPOT-01",
    junction_id: "JNC-001",
    name: "Silk Board Interchange",
    corridor: "Outer Ring Road (Tech Corridor)",
    corridorId: "CORR-03",
    division: "South",
    precinct: "South-01",
    lat: 12.9175,
    lng: 77.6250,
    baseCongestion: 86,
    congestionScore: 88,
    previousScore: 86,
    densityPct: 92,
    avgSpeedKmh: 11,
    freeFlowSpeedKmh: 50,
    recurrenceIndex: 94,
    trend: "Worsening",
    severity: "Critical",
    priorityScore: 90,
    delayMinutes: 24,
    deteriorationPct: 14.8,
    dataConfidencePct: 98.6,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    mlForecast30m: 92,
    recommendedAction: "Signal phase extension + Motorcycle patrol deployment to HSR approach.",
    evidencePoints: [
      "Arterial saturation at 92% across all 4 quadrants.",
      "Recurrent bottleneck on 6 of 7 days during morning & evening peaks.",
      "+14.8% congestion drift compared to 4-week rolling baseline.",
      "Primary gateway link between ORR Tech Corridor and Electronic City."
    ],
    peakHourLabel: "8:30 AM – 11:30 AM & 5:30 PM – 9:00 PM",
    reason: "Severe arterial bottleneck connecting HSR, BTM, and Electronic City.",
    history: [84, 85, 85, 86, 86, 87, 88],
    hourlyProfile: [20, 18, 15, 14, 18, 32, 55, 78, 89, 92, 85, 70, 65, 68, 72, 79, 86, 94, 91, 84, 68, 52, 38, 26],
    simulated: true
  },
  {
    id: "HOTSPOT-02",
    junction_id: "JNC-002",
    name: "MG Road - Brigade Rd Junction",
    corridor: "MG Road Arterial Corridor",
    corridorId: "CORR-01",
    division: "Central",
    precinct: "Central-01",
    lat: 12.9740,
    lng: 77.6030,
    baseCongestion: 82,
    congestionScore: 84,
    previousScore: 81,
    densityPct: 88,
    avgSpeedKmh: 14,
    freeFlowSpeedKmh: 45,
    recurrenceIndex: 86,
    trend: "Worsening",
    severity: "Critical",
    priorityScore: 85,
    delayMinutes: 19,
    deteriorationPct: 12.4,
    dataConfidencePct: 98.1,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    mlForecast30m: 88,
    recommendedAction: "Deploy interceptor bike to Brigade Rd merge; manual cycle override.",
    evidencePoints: [
      "Heavy pedestrian crossing volume intersecting arterial metro feeder.",
      "High commercial curb-parking causing 1-lane vehicular restriction.",
      "+12.4% deterioration rate over trailing 4 weeks.",
      "Priority corridor for emergency transit toward Bowring Hospital."
    ],
    peakHourLabel: "11:00 AM – 2:00 PM & 6:00 PM – 9:30 PM",
    reason: "High pedestrian volume and metro feeder crossover congestion.",
    history: [79, 80, 81, 81, 82, 83, 84],
    hourlyProfile: [22, 19, 16, 15, 18, 25, 42, 68, 80, 84, 82, 85, 86, 81, 78, 82, 87, 89, 86, 82, 71, 55, 40, 28],
    simulated: true
  },
  {
    id: "HOTSPOT-03",
    junction_id: "JNC-003",
    name: "Sony World Signal Koramangala",
    corridor: "Outer Ring Road (Tech Corridor)",
    corridorId: "CORR-03",
    division: "South",
    precinct: "South-02",
    lat: 12.9345,
    lng: 77.6275,
    baseCongestion: 74,
    congestionScore: 76,
    previousScore: 75,
    densityPct: 78,
    avgSpeedKmh: 18,
    freeFlowSpeedKmh: 45,
    recurrenceIndex: 80,
    trend: "Stable",
    severity: "High",
    priorityScore: 77,
    delayMinutes: 15,
    deteriorationPct: 3.2,
    dataConfidencePct: 97.5,
    isRecurring: true,
    recurringDays: ["Tue", "Wed", "Thu", "Fri", "Sat"],
    mlForecast30m: 78,
    recommendedAction: "Curbside tow truck dispatch + signal timing adjustment.",
    evidencePoints: [
      "Frequent commercial double-parking along 80 Feet Road entrance.",
      "High density of e-commerce delivery two-wheelers.",
      "Recurrent pattern confirmed on 5 weekdays.",
      "Moderate delay impacting connecting 100ft Road corridor."
    ],
    peakHourLabel: "5:00 PM – 8:30 PM",
    reason: "Commercial high-density district with frequent curbside double-parking.",
    history: [75, 75, 76, 75, 76, 75, 76],
    hourlyProfile: [15, 12, 10, 10, 14, 20, 36, 60, 72, 75, 68, 65, 66, 68, 70, 75, 82, 84, 82, 76, 62, 45, 30, 20],
    simulated: true
  },
  {
    id: "HOTSPOT-04",
    junction_id: "JNC-004",
    name: "Richmond Circle Flyover Incline",
    corridor: "Richmond Road & Residency Corridor",
    corridorId: "CORR-02",
    division: "Central",
    precinct: "Central-02",
    lat: 12.9640,
    lng: 77.5970,
    baseCongestion: 66,
    congestionScore: 68,
    previousScore: 71,
    densityPct: 70,
    avgSpeedKmh: 24,
    freeFlowSpeedKmh: 50,
    recurrenceIndex: 64,
    trend: "Improving",
    severity: "High",
    priorityScore: 67,
    delayMinutes: 12,
    deteriorationPct: -5.4,
    dataConfidencePct: 99.1,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Thu", "Fri"],
    mlForecast30m: 64,
    recommendedAction: "Maintain ramp metering; clear flyover disabled vehicle shoulder.",
    evidencePoints: [
      "Lane merging on flyover ramp causing intermittent queue spillback.",
      "Recent signal coordination improved throughput by 5.4%.",
      "Stable sensor health across 4 inductive loop detectors.",
      "Corridor links residential central zones to IT hubs."
    ],
    peakHourLabel: "5:00 PM – 8:00 PM",
    reason: "Lane merging on flyover ramp causing intermittent queue spillback.",
    history: [73, 72, 72, 71, 70, 69, 68],
    hourlyProfile: [18, 14, 12, 10, 12, 22, 40, 65, 74, 72, 64, 60, 62, 64, 66, 71, 78, 80, 74, 66, 52, 38, 26, 20],
    simulated: true
  },
  {
    id: "HOTSPOT-05",
    junction_id: "JNC-005",
    name: "Tin Factory Junction (KR Puram Link)",
    corridor: "Outer Ring Road (Tech Corridor)",
    corridorId: "CORR-03",
    division: "East",
    precinct: "East-01",
    lat: 12.9985,
    lng: 77.6740,
    baseCongestion: 85,
    congestionScore: 89,
    previousScore: 88,
    densityPct: 94,
    avgSpeedKmh: 9,
    freeFlowSpeedKmh: 50,
    recurrenceIndex: 91,
    trend: "Stable",
    severity: "Critical",
    priorityScore: 90,
    delayMinutes: 28,
    deteriorationPct: 8.7,
    dataConfidencePct: 98.4,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    mlForecast30m: 91,
    recommendedAction: "Traffic police team deployment for manual bus queue segregation.",
    evidencePoints: [
      "Interstate bus boarding and auto-rickshaw queue bottlenecks.",
      "Chronic systemic hotspot occurring 7 days a week.",
      "Average transit speed under 10 km/h during 6 hours daily.",
      "Critical pinch-point for Whitefield and IT corridor freight."
    ],
    peakHourLabel: "8:00 AM – 11:30 AM & 5:00 PM – 9:30 PM",
    reason: "Major bus transit hub convergence with narrow carriageway width.",
    history: [86, 87, 87, 88, 88, 89, 89],
    hourlyProfile: [25, 20, 18, 16, 22, 38, 62, 84, 91, 93, 86, 76, 74, 75, 80, 86, 92, 95, 93, 87, 74, 58, 42, 30],
    simulated: true
  },
  {
    id: "HOTSPOT-06",
    junction_id: "JNC-006",
    name: "Dairy Circle (Hosur Road)",
    corridor: "Hosur Road Expressway Link",
    corridorId: "CORR-04",
    division: "South",
    precinct: "South-03",
    lat: 12.9340,
    lng: 77.6040,
    baseCongestion: 56,
    congestionScore: 54,
    previousScore: 56,
    densityPct: 58,
    avgSpeedKmh: 31,
    freeFlowSpeedKmh: 50,
    recurrenceIndex: 62,
    trend: "Improving",
    severity: "Moderate",
    priorityScore: 57,
    delayMinutes: 9,
    deteriorationPct: -3.8,
    dataConfidencePct: 97.9,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    mlForecast30m: 53,
    recommendedAction: "Monitor automated adaptive signal timings.",
    evidencePoints: [
      "Signal cycle wait-time reduced via adaptive phase sync.",
      "Consistent 30+ km/h flow during mid-day troughs.",
      "Moderate morning peak from Bannerghatta Road cross-traffic."
    ],
    peakHourLabel: "8:00 AM – 10:00 AM",
    reason: "Signal cycle wait-time elevated due to heavy cross-traffic from Bannerghatta Rd.",
    history: [58, 57, 57, 56, 55, 55, 54],
    hourlyProfile: [14, 11, 9, 8, 12, 18, 35, 62, 70, 68, 56, 52, 54, 55, 58, 64, 72, 74, 69, 58, 45, 32, 22, 16],
    simulated: true
  },
  {
    id: "HOTSPOT-07",
    junction_id: "JNC-007",
    name: "Hebbal Flyover (Airport Rd Entry)",
    corridor: "Bellary Road (Airport Expressway)",
    corridorId: "CORR-05",
    division: "North",
    precinct: "North-01",
    lat: 13.0350,
    lng: 77.5890,
    baseCongestion: 42,
    congestionScore: 45,
    previousScore: 43,
    densityPct: 46,
    avgSpeedKmh: 42,
    freeFlowSpeedKmh: 60,
    recurrenceIndex: 38,
    trend: "Stable",
    severity: "Moderate",
    priorityScore: 43,
    delayMinutes: 6,
    deteriorationPct: 1.5,
    dataConfidencePct: 99.4,
    isRecurring: false,
    recurringDays: ["Mon", "Fri"],
    mlForecast30m: 46,
    recommendedAction: "Expressway patrol speed enforcement.",
    evidencePoints: [
      "Expressway merge point with high volumetric throughput.",
      "Deceleration waves during VIP movement and weekend airport rush.",
      "High data confidence with ANPR camera verification."
    ],
    peakHourLabel: "7:00 AM – 9:30 AM & 6:00 PM – 8:30 PM",
    reason: "Expressway merge point; high throughput with occasional deceleration waves.",
    history: [41, 42, 42, 43, 44, 44, 45],
    hourlyProfile: [16, 12, 10, 12, 18, 28, 48, 66, 64, 54, 46, 44, 45, 48, 52, 58, 66, 68, 62, 52, 40, 30, 24, 18],
    simulated: true
  },
  {
    id: "HOTSPOT-08",
    junction_id: "JNC-008",
    name: "Yelahanka Bypass Checkpoint",
    corridor: "Bellary Road (Airport Expressway)",
    corridorId: "CORR-05",
    division: "North",
    precinct: "North-02",
    lat: 13.0780,
    lng: 77.6010,
    baseCongestion: 22,
    congestionScore: 24,
    previousScore: 23,
    densityPct: 26,
    avgSpeedKmh: 54,
    freeFlowSpeedKmh: 60,
    recurrenceIndex: 20,
    trend: "Stable",
    severity: "Low",
    priorityScore: 23,
    delayMinutes: 2,
    deteriorationPct: -0.8,
    dataConfidencePct: 98.8,
    isRecurring: false,
    recurringDays: [],
    mlForecast30m: 25,
    recommendedAction: "Routine radar speed tracking active.",
    evidencePoints: [
      "Free-flowing expressway sector; speed averaging 54 km/h.",
      "Minimal queuing throughout all 24 hours.",
      "Serves as benchmark green corridor for North division."
    ],
    peakHourLabel: "Off-Peak Corridor",
    reason: "Free-flowing multi-lane corridor with minimal vehicle queuing.",
    history: [25, 24, 24, 23, 23, 24, 24],
    hourlyProfile: [10, 8, 6, 6, 8, 14, 22, 34, 38, 32, 26, 24, 25, 26, 28, 30, 35, 36, 32, 28, 22, 18, 14, 12],
    simulated: true
  },
  {
    id: "HOTSPOT-09",
    junction_id: "JNC-009",
    name: "Majestic Central Bus Station",
    corridor: "MG Road Arterial Corridor",
    corridorId: "CORR-01",
    division: "Central",
    precinct: "Central-03",
    lat: 12.9775,
    lng: 77.5710,
    baseCongestion: 84,
    congestionScore: 86,
    previousScore: 83,
    densityPct: 90,
    avgSpeedKmh: 12,
    freeFlowSpeedKmh: 45,
    recurrenceIndex: 88,
    trend: "Worsening",
    severity: "Critical",
    priorityScore: 87,
    delayMinutes: 22,
    deteriorationPct: 11.2,
    dataConfidencePct: 98.2,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    mlForecast30m: 89,
    recommendedAction: "Dedicated bus rapid exit lane enforcement; officer post at Gubbi Thotadappa Rd.",
    evidencePoints: [
      "Convergence of BMTC, KSRTC, and Metro inter-modal passenger traffic.",
      "Pedestrian jaywalking spillover reducing road capacity by 35%.",
      "Persistent bottleneck observed on 7 out of 7 days."
    ],
    peakHourLabel: "7:30 AM – 10:30 AM & 5:00 PM – 9:00 PM",
    reason: "Intermodal transit core with heavy mixed bus and pedestrian volumes.",
    history: [81, 82, 83, 83, 84, 85, 86],
    hourlyProfile: [28, 22, 18, 16, 25, 45, 68, 88, 92, 88, 80, 78, 82, 80, 82, 86, 92, 94, 90, 85, 76, 60, 44, 32],
    simulated: true
  },
  {
    id: "HOTSPOT-10",
    junction_id: "JNC-010",
    name: "Goraguntepalya / Peenya Junction",
    corridor: "Tumkur Road Industrial Corridor",
    corridorId: "CORR-06",
    division: "West",
    precinct: "West-01",
    lat: 13.0280,
    lng: 77.5410,
    baseCongestion: 83,
    congestionScore: 85,
    previousScore: 82,
    densityPct: 89,
    avgSpeedKmh: 13,
    freeFlowSpeedKmh: 55,
    recurrenceIndex: 89,
    trend: "Worsening",
    severity: "Critical",
    priorityScore: 86,
    delayMinutes: 21,
    deteriorationPct: 9.8,
    dataConfidencePct: 97.6,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    mlForecast30m: 88,
    recommendedAction: "Freight truck restriction enforcement + flyover lane clear.",
    evidencePoints: [
      "Multi-axle industrial freight trucks converging with city commuter cars.",
      "High accident risk zone near Peenya Industrial Estate gates.",
      "+9.8% congestion drift during evening shift transitions."
    ],
    peakHourLabel: "8:00 AM – 11:00 AM & 6:00 PM – 9:30 PM",
    reason: "Major northwest gateway combining industrial freight and commuter traffic.",
    history: [80, 81, 81, 82, 83, 84, 85],
    hourlyProfile: [26, 20, 16, 15, 20, 36, 60, 84, 90, 86, 78, 74, 76, 78, 81, 85, 91, 93, 89, 82, 70, 54, 40, 30],
    simulated: true
  },
  {
    id: "HOTSPOT-11",
    junction_id: "JNC-011",
    name: "Marathahalli Bridge Junction",
    corridor: "Outer Ring Road (Tech Corridor)",
    corridorId: "CORR-03",
    division: "East",
    precinct: "East-02",
    lat: 12.9560,
    lng: 77.7010,
    baseCongestion: 81,
    congestionScore: 83,
    previousScore: 80,
    densityPct: 86,
    avgSpeedKmh: 15,
    freeFlowSpeedKmh: 50,
    recurrenceIndex: 84,
    trend: "Worsening",
    severity: "Critical",
    priorityScore: 83,
    delayMinutes: 18,
    deteriorationPct: 10.3,
    dataConfidencePct: 98.3,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    mlForecast30m: 86,
    recommendedAction: "Signal pre-emption for tech park shuttle buses; clear service road.",
    evidencePoints: [
      "Service road bottleneck entering HAL & IT corridors.",
      "Heavy IT company bus queuing during morning shift ingress.",
      "High recurrence index (84%) across all working weekdays."
    ],
    peakHourLabel: "8:30 AM – 11:30 AM & 5:30 PM – 9:00 PM",
    reason: "Arterial tech corridor merge point with high private bus density.",
    history: [78, 79, 80, 80, 81, 82, 83],
    hourlyProfile: [18, 14, 12, 10, 16, 30, 56, 82, 90, 88, 76, 70, 72, 74, 78, 84, 91, 94, 90, 82, 66, 48, 32, 22],
    simulated: true
  },
  {
    id: "HOTSPOT-12",
    junction_id: "JNC-012",
    name: "Iblur Junction / Sarjapur Gate",
    corridor: "Outer Ring Road (Tech Corridor)",
    corridorId: "CORR-03",
    division: "South",
    precinct: "South-04",
    lat: 12.9230,
    lng: 77.6690,
    baseCongestion: 79,
    congestionScore: 81,
    previousScore: 78,
    densityPct: 84,
    avgSpeedKmh: 16,
    freeFlowSpeedKmh: 50,
    recurrenceIndex: 82,
    trend: "Worsening",
    severity: "Critical",
    priorityScore: 81,
    delayMinutes: 17,
    deteriorationPct: 7.9,
    dataConfidencePct: 98.7,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    mlForecast30m: 84,
    recommendedAction: "Deploy traffic police at Sarjapur left turn slip-lane.",
    evidencePoints: [
      "Severe right-turn queue from Sarjapur Road onto ORR.",
      "Recurrent peak between Bellandur tech parks and residential HSR.",
      "+7.9% deterioration compared to prior 30 days."
    ],
    peakHourLabel: "8:30 AM – 11:00 AM & 6:00 PM – 9:00 PM",
    reason: "Intersection between Sarjapur residential link and Bellandur IT corridor.",
    history: [76, 77, 77, 78, 79, 80, 81],
    hourlyProfile: [16, 12, 10, 10, 14, 28, 54, 80, 88, 85, 72, 66, 68, 70, 74, 80, 88, 92, 88, 80, 64, 46, 30, 20],
    simulated: true
  },
  {
    id: "HOTSPOT-13",
    junction_id: "JNC-013",
    name: "Rajajinagar 1st Block Navrang",
    corridor: "West Chord Road Corridor",
    corridorId: "CORR-07",
    division: "West",
    precinct: "West-02",
    lat: 12.9960,
    lng: 77.5540,
    baseCongestion: 68,
    congestionScore: 70,
    previousScore: 69,
    densityPct: 72,
    avgSpeedKmh: 22,
    freeFlowSpeedKmh: 45,
    recurrenceIndex: 66,
    trend: "Stable",
    severity: "High",
    priorityScore: 69,
    delayMinutes: 12,
    deteriorationPct: 2.1,
    dataConfidencePct: 97.8,
    isRecurring: true,
    recurringDays: ["Mon", "Wed", "Fri"],
    mlForecast30m: 72,
    recommendedAction: "Phase optimization for Dr. Rajkumar Road cross-traffic.",
    evidencePoints: [
      "Metro station feeder traffic creating localized queues.",
      "High auto-rickshaw drop-off activity near Navrang theatre.",
      "Moderate delay with manageable spillover."
    ],
    peakHourLabel: "5:30 PM – 8:30 PM",
    reason: "Key arterial connecting West Chord Road with Dr. Rajkumar Road.",
    history: [68, 68, 69, 69, 70, 70, 70],
    hourlyProfile: [14, 10, 8, 8, 12, 20, 38, 64, 72, 68, 60, 58, 60, 62, 65, 70, 78, 82, 76, 68, 54, 40, 26, 18],
    simulated: true
  },
  {
    id: "HOTSPOT-14",
    junction_id: "JNC-014",
    name: "Yeshwantpur Circle & Market",
    corridor: "Tumkur Road Industrial Corridor",
    corridorId: "CORR-06",
    division: "West",
    precinct: "West-03",
    lat: 13.0230,
    lng: 77.5500,
    baseCongestion: 73,
    congestionScore: 75,
    previousScore: 72,
    densityPct: 77,
    avgSpeedKmh: 19,
    freeFlowSpeedKmh: 45,
    recurrenceIndex: 75,
    trend: "Worsening",
    severity: "High",
    priorityScore: 75,
    delayMinutes: 14,
    deteriorationPct: 6.4,
    dataConfidencePct: 98.0,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    mlForecast30m: 77,
    recommendedAction: "Traffic warden deployment to control wholesale market loading.",
    evidencePoints: [
      "Wholesale APMC market truck loading on primary carriageway.",
      "Yeshwantpur Railway Station pickup bottleneck.",
      "High recurrence index on 6 days weekly."
    ],
    peakHourLabel: "6:00 AM – 9:30 AM & 5:00 PM – 8:30 PM",
    reason: "Wholesale APMC market and railway passenger confluence.",
    history: [71, 71, 72, 73, 73, 74, 75],
    hourlyProfile: [22, 18, 16, 20, 35, 55, 78, 86, 82, 70, 64, 62, 65, 66, 68, 74, 82, 84, 80, 72, 58, 44, 32, 24],
    simulated: true
  },
  {
    id: "HOTSPOT-15",
    junction_id: "JNC-015",
    name: "Whitefield ITPL Main Gate",
    corridor: "Whitefield Tech Radial Corridor",
    corridorId: "CORR-08",
    division: "East",
    precinct: "East-03",
    lat: 12.9860,
    lng: 77.7310,
    baseCongestion: 76,
    congestionScore: 78,
    previousScore: 76,
    densityPct: 80,
    avgSpeedKmh: 17,
    freeFlowSpeedKmh: 45,
    recurrenceIndex: 82,
    trend: "Stable",
    severity: "High",
    priorityScore: 79,
    delayMinutes: 16,
    deteriorationPct: 4.8,
    dataConfidencePct: 98.5,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    mlForecast30m: 81,
    recommendedAction: "Extend ITPL green phase; direct private cabs to designated bays.",
    evidencePoints: [
      "Concentrated tech park shift-end departure traffic.",
      "Cab staging along roadside impeding through-traffic.",
      "Recurrent pattern during weekday 5:30 PM - 8:30 PM."
    ],
    peakHourLabel: "8:30 AM – 11:00 AM & 5:30 PM – 9:00 PM",
    reason: "Core IT cluster entrance with heavy taxi and employee transit.",
    history: [75, 75, 76, 76, 77, 77, 78],
    hourlyProfile: [14, 10, 8, 8, 12, 22, 48, 78, 86, 84, 70, 64, 66, 68, 72, 78, 86, 90, 86, 78, 62, 44, 28, 18],
    simulated: true
  },
  {
    id: "HOTSPOT-16",
    junction_id: "JNC-016",
    name: "Banashankari Bus Terminal",
    corridor: "Kanakapura Road Radial Link",
    corridorId: "CORR-09",
    division: "South",
    precinct: "South-05",
    lat: 12.9150,
    lng: 77.5730,
    baseCongestion: 64,
    congestionScore: 66,
    previousScore: 67,
    densityPct: 68,
    avgSpeedKmh: 25,
    freeFlowSpeedKmh: 50,
    recurrenceIndex: 68,
    trend: "Stable",
    severity: "High",
    priorityScore: 67,
    delayMinutes: 11,
    deteriorationPct: -1.2,
    dataConfidencePct: 98.2,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    mlForecast30m: 65,
    recommendedAction: "Enforce bus lane entry protocol; monitor Kanakapura flyover merge.",
    evidencePoints: [
      "Major southern suburban commuter bus interchange.",
      "Metro feeder passenger crossing delay.",
      "Stable sensor data with balanced signal cycle."
    ],
    peakHourLabel: "8:00 AM – 10:30 AM & 5:30 PM – 8:30 PM",
    reason: "Suburban bus terminal convergence with Kanakapura Road radial.",
    history: [67, 67, 66, 66, 66, 66, 66],
    hourlyProfile: [14, 10, 8, 8, 12, 22, 42, 68, 76, 70, 58, 54, 56, 58, 62, 68, 76, 78, 74, 64, 50, 36, 24, 16],
    simulated: true
  },
  {
    id: "HOTSPOT-17",
    junction_id: "JNC-017",
    name: "Mekhri Circle / Palace Grounds",
    corridor: "Bellary Road (Airport Expressway)",
    corridorId: "CORR-05",
    division: "North",
    precinct: "North-03",
    lat: 13.0080,
    lng: 77.5840,
    baseCongestion: 58,
    congestionScore: 60,
    previousScore: 57,
    densityPct: 62,
    avgSpeedKmh: 30,
    freeFlowSpeedKmh: 55,
    recurrenceIndex: 55,
    trend: "Worsening",
    severity: "High",
    priorityScore: 58,
    delayMinutes: 8,
    deteriorationPct: 3.8,
    dataConfidencePct: 98.9,
    isRecurring: false,
    recurringDays: ["Fri", "Sat", "Sun"],
    mlForecast30m: 62,
    recommendedAction: "Event traffic management protocol when Palace Grounds active.",
    evidencePoints: [
      "Underpass bottleneck during peak airport transit windows.",
      "Event-driven spikes during weekend exhibitions at Palace Grounds.",
      "High free-flow capacity during off-peak hours."
    ],
    peakHourLabel: "8:30 AM – 10:30 AM & 6:00 PM – 8:30 PM",
    reason: "Crucial central-north gateway underpass linking Jayamahal and Bellary Road.",
    history: [56, 56, 57, 57, 58, 59, 60],
    hourlyProfile: [16, 12, 10, 10, 14, 24, 44, 68, 74, 66, 54, 52, 54, 56, 60, 66, 74, 76, 70, 60, 46, 34, 24, 18],
    simulated: true
  },
  {
    id: "HOTSPOT-18",
    junction_id: "JNC-018",
    name: "Nagawara Junction / Manyata Tech Park",
    corridor: "Bellary Road (Airport Expressway)",
    corridorId: "CORR-05",
    division: "North",
    precinct: "North-04",
    lat: 13.0450,
    lng: 77.6210,
    baseCongestion: 75,
    congestionScore: 77,
    previousScore: 74,
    densityPct: 80,
    avgSpeedKmh: 18,
    freeFlowSpeedKmh: 50,
    recurrenceIndex: 78,
    trend: "Worsening",
    severity: "High",
    priorityScore: 77,
    delayMinutes: 15,
    deteriorationPct: 8.5,
    dataConfidencePct: 98.4,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    mlForecast30m: 80,
    recommendedAction: "Deploy traffic wardens to Manyata Gate 1 & 2 for queue diversion.",
    evidencePoints: [
      "100,000+ tech park workforce transit peak.",
      "Flyover slip-road bottleneck during evening exodus.",
      "Deterioration rate +8.5% over 4 weeks."
    ],
    peakHourLabel: "8:30 AM – 11:00 AM & 5:30 PM – 9:00 PM",
    reason: "Primary entry and exit interchange for Manyata Embassy Business Park.",
    history: [72, 73, 74, 74, 75, 76, 77],
    hourlyProfile: [15, 12, 10, 10, 14, 26, 50, 78, 86, 82, 68, 62, 64, 66, 70, 78, 88, 92, 86, 76, 60, 42, 28, 18],
    simulated: true
  },
  {
    id: "HOTSPOT-19",
    junction_id: "JNC-019",
    name: "KR Market Flyover / Town Hall",
    corridor: "MG Road Arterial Corridor",
    corridorId: "CORR-01",
    division: "Central",
    precinct: "Central-04",
    lat: 12.9630,
    lng: 77.5780,
    baseCongestion: 78,
    congestionScore: 80,
    previousScore: 77,
    densityPct: 84,
    avgSpeedKmh: 16,
    freeFlowSpeedKmh: 45,
    recurrenceIndex: 82,
    trend: "Worsening",
    severity: "Critical",
    priorityScore: 81,
    delayMinutes: 17,
    deteriorationPct: 7.2,
    dataConfidencePct: 97.4,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    mlForecast30m: 83,
    recommendedAction: "Tow unauthorized flower vendors from flyover ramp; traffic bike patrol.",
    evidencePoints: [
      "Heavy commercial wholesale flower and vegetable market activity.",
      "Narrow heritage carriageway with intense two-wheeler volume.",
      "Recurrent congestion index 82% spanning all 7 days."
    ],
    peakHourLabel: "5:00 AM – 9:00 AM & 5:00 PM – 8:30 PM",
    reason: "Historic wholesale market with heavy early morning freight and pedestrian flow.",
    history: [75, 76, 77, 77, 78, 79, 80],
    hourlyProfile: [28, 24, 22, 35, 58, 80, 88, 85, 76, 68, 62, 60, 64, 66, 70, 76, 82, 85, 82, 74, 62, 48, 36, 28],
    simulated: true
  },
  {
    id: "HOTSPOT-20",
    junction_id: "JNC-020",
    name: "Hoodi Junction",
    corridor: "Whitefield Tech Radial Corridor",
    corridorId: "CORR-08",
    division: "East",
    precinct: "East-04",
    lat: 12.9930,
    lng: 77.7150,
    baseCongestion: 69,
    congestionScore: 71,
    previousScore: 70,
    densityPct: 73,
    avgSpeedKmh: 21,
    freeFlowSpeedKmh: 45,
    recurrenceIndex: 72,
    trend: "Stable",
    severity: "High",
    priorityScore: 71,
    delayMinutes: 13,
    deteriorationPct: 3.5,
    dataConfidencePct: 98.1,
    isRecurring: true,
    recurringDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    mlForecast30m: 73,
    recommendedAction: "Optimize railway level-crossing adjacent signal timing.",
    evidencePoints: [
      "Railway flyover merge creating 1-lane constriction.",
      "High density of auto-rickshaws and IT feeder cabs.",
      "Consistent 71-73% peak congestion on weekdays."
    ],
    peakHourLabel: "8:30 AM – 10:30 AM & 6:00 PM – 8:30 PM",
    reason: "Connecting nexus between KR Puram and Whitefield ITPL.",
    history: [69, 69, 70, 70, 71, 71, 71],
    hourlyProfile: [15, 12, 10, 10, 14, 24, 46, 74, 82, 78, 64, 60, 62, 64, 68, 74, 82, 86, 80, 70, 56, 40, 26, 18],
    simulated: true
  }
];

/**
 * Returns severity category based on Master Prompt thresholds:
 * - Low: 0–34
 * - Moderate: 35–59
 * - High: 60–79
 * - Critical: 80–100
 */
function getSeverity(score) {
  const s = clampScore(score);
  if (s <= 34) return "Low";
  if (s <= 59) return "Moderate";
  if (s <= 79) return "High";
  return "Critical";
}

/**
 * Clamps score between 0 and 100
 */
function clampScore(score) {
  if (typeof score !== 'number' || isNaN(score)) return 0;
  return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * Transparent Priority Formula:
 * priorityScore = round(congestionScore * 0.65 + recurrenceIndex * 0.35)
 * Clamped strictly to 0..100
 */
function calculatePriority(congestionScore, recurrenceIndex) {
  const c = clampScore(congestionScore);
  const r = clampScore(recurrenceIndex);
  const raw = c * 0.65 + r * 0.35;
  return clampScore(Math.round(raw));
}

/**
 * Trend Detection:
 * - Worsening: currentScore > previousScore + 2
 * - Improving: currentScore < previousScore - 2
 * - Stable: otherwise
 */
function calculateTrend(currentScore, previousScore) {
  const delta = currentScore - previousScore;
  if (delta > 2) return "Worsening";
  if (delta < -2) return "Improving";
  return "Stable";
}

/**
 * In-memory copy of hotspots
 */
let hotspots = JSON.parse(JSON.stringify(INITIAL_HOTSPOTS));

/**
 * Sorts hotspots by priority score descending, breaking ties by congestion score
 */
function sortHotspotsByPriority(list) {
  return [...list].sort((a, b) => {
    if (b.priorityScore !== a.priorityScore) {
      return b.priorityScore - a.priorityScore;
    }
    return b.congestionScore - a.congestionScore;
  });
}

/**
 * Advances congestion telemetry by 1 tick using deterministic cyclic waves
 */
function advanceCongestionEngine(tick) {
  const t = typeof tick === 'number' ? tick : Date.now() / 1000;

  hotspots.forEach((h, idx) => {
    h.previousScore = h.congestionScore;

    // Controlled sinusoidal wave (period ~60s) + subtle offset per hotspot
    const wave = Math.sin(t * 0.1 + idx * 1.3);
    const microJitter = Math.cos(t * 0.25 + idx) * 1.2;

    // Compute delta bounded between -2 and +2
    const targetScore = clampScore(Math.round(h.baseCongestion + wave * 4 + microJitter));
    
    // Smooth transition towards target
    const step = Math.sign(targetScore - h.congestionScore);
    const newScore = clampScore(h.congestionScore + step);

    h.congestionScore = newScore;
    h.severity = getSeverity(h.congestionScore);
    h.priorityScore = calculatePriority(h.congestionScore, h.recurrenceIndex);
    h.trend = calculateTrend(h.congestionScore, h.previousScore);

    // Update speed inversely related to congestion score
    const speedFraction = (100 - h.congestionScore) / 100;
    h.avgSpeedKmh = Math.max(8, Math.round(h.freeFlowSpeedKmh * (0.2 + speedFraction * 0.8)));
    h.densityPct = Math.min(99, Math.round(20 + h.congestionScore * 0.78));

    // Append to sparkline history (bounded to 20 samples)
    if (!h.history) h.history = [];
    h.history.push(h.congestionScore);
    if (h.history.length > 20) {
      h.history.shift();
    }

    h.lastUpdated = new Date().toISOString();
  });
}

/**
 * Retrieves all hotspots sorted by priority
 */
function getRankedHotspots() {
  return sortHotspotsByPriority(hotspots);
}

/**
 * Retrieves top N hotspots for the Smart Action Queue
 */
function getSmartActionQueue(limit = 5) {
  const ranked = getRankedHotspots();
  return ranked.slice(0, limit).map((h, i) => ({
    rank: i + 1,
    id: h.id,
    junction_id: h.junction_id,
    name: h.name,
    corridor: h.corridor,
    corridorId: h.corridorId,
    division: h.division,
    precinct: h.precinct,
    severity: h.severity,
    priorityScore: h.priorityScore,
    congestionScore: h.congestionScore,
    recurrenceIndex: h.recurrenceIndex,
    trend: h.trend,
    avgSpeedKmh: h.avgSpeedKmh,
    densityPct: h.densityPct,
    delayMinutes: h.delayMinutes,
    recommendedAction: h.recommendedAction,
    reason: h.reason,
    lat: h.lat,
    lng: h.lng
  }));
}

/**
 * Finds hotspot by ID or junction_id
 */
function findHotspotById(id) {
  if (!id) return null;
  const clean = id.trim();
  return hotspots.find(h => h.id === clean || h.junction_id === clean) || null;
}

/**
 * Temporal Scrubber: Computes city congestion state at a given hour (0-23)
 */
function getTemporalState(hour = 8, dayMode = 'Weekday') {
  const validHour = Math.max(0, Math.min(23, parseInt(hour, 10) || 0));
  const isWeekend = dayMode && dayMode.toLowerCase() === 'weekend';

  const temporalHotspots = hotspots.map(h => {
    let score = h.hourlyProfile && h.hourlyProfile[validHour] !== undefined
      ? h.hourlyProfile[validHour]
      : h.baseCongestion;

    // Apply weekend factor (slightly lower morning peak, shifted afternoon leisure peak)
    if (isWeekend) {
      if (validHour >= 7 && validHour <= 10) score = Math.round(score * 0.65);
      else if (validHour >= 12 && validHour <= 17) score = Math.min(95, Math.round(score * 1.15));
    }

    score = clampScore(score);
    const severity = getSeverity(score);
    const priority = calculatePriority(score, h.recurrenceIndex);
    const speedFraction = (100 - score) / 100;
    const avgSpeedKmh = Math.max(8, Math.round(h.freeFlowSpeedKmh * (0.2 + speedFraction * 0.8)));

    return {
      id: h.id,
      junction_id: h.junction_id,
      name: h.name,
      corridor: h.corridor,
      division: h.division,
      lat: h.lat,
      lng: h.lng,
      congestionScore: score,
      severity,
      priorityScore: priority,
      avgSpeedKmh,
      densityPct: Math.min(99, Math.round(20 + score * 0.78)),
      delayMinutes: Math.round((score / 100) * 26),
      hour: validHour,
      dayMode
    };
  });

  const ranked = sortHotspotsByPriority(temporalHotspots);

  return {
    hour: validHour,
    timeLabel: `${String(validHour).padStart(2, '0')}:00`,
    dayMode,
    isPeakHour: (validHour >= 8 && validHour <= 11) || (validHour >= 17 && validHour <= 21),
    peakPeriod: validHour >= 8 && validHour <= 11 ? "Morning Peak" : validHour >= 17 && validHour <= 21 ? "Evening Peak" : "Off-Peak",
    cityAverageCongestion: Math.round(temporalHotspots.reduce((sum, h) => sum + h.congestionScore, 0) / temporalHotspots.length),
    hotspots: ranked
  };
}

/**
 * 7-Day x 24-Hour Congestion Recurrence Matrix
 * Returns 7 rows (Mon-Sun) of 24 hourly averages
 */
function getWeeklyHeatmapMatrix() {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  
  const matrix = days.map((dayName, dayIndex) => {
    const isWeekend = dayIndex >= 5;
    const hourly = [];

    for (let h = 0; h < 24; h++) {
      // Calculate city-wide average for this hour on this day
      let sum = 0;
      hotspots.forEach(spot => {
        let val = spot.hourlyProfile[h] || spot.baseCongestion;
        if (isWeekend) {
          if (h >= 7 && h <= 10) val *= 0.65;
          else if (h >= 12 && h <= 18) val *= 1.12;
        } else if (dayIndex === 4) { // Friday evening surge
          if (h >= 16 && h <= 21) val *= 1.08;
        }
        sum += clampScore(val);
      });

      const avg = Math.round(sum / hotspots.length);
      hourly.push({
        hour: h,
        hourLabel: `${String(h).padStart(2, '0')}:00`,
        congestionScore: avg,
        severity: getSeverity(avg)
      });
    }

    return {
      day: dayName,
      dayIndex,
      isWeekend,
      hours: hourly
    };
  });

  return {
    city: "Bengaluru Metropolitan Area",
    totalJunctions: hotspots.length,
    generatedAt: new Date().toISOString(),
    days: matrix
  };
}

/**
 * 30-Minute ML Forecast for all hotspots
 */
function getMLPredictions() {
  return hotspots.map(h => {
    const projected = h.mlForecast30m || clampScore(h.congestionScore + (h.trend === 'Worsening' ? 4 : h.trend === 'Improving' ? -4 : 0));
    const delta = projected - h.congestionScore;
    return {
      id: h.id,
      name: h.name,
      corridor: h.corridor,
      division: h.division,
      currentScore: h.congestionScore,
      forecastScore30m: projected,
      delta: delta >= 0 ? `+${delta}` : `${delta}`,
      direction: delta > 0 ? "Worsening" : delta < 0 ? "Improving" : "Stable",
      predictedSeverity: getSeverity(projected),
      confidencePct: h.dataConfidencePct || 98.2,
      recommendedPreemption: projected >= 80 ? "Pre-empt signal cycle +30s" : "Maintain normal schedule"
    };
  });
}

/**
 * Generates police shift briefing data
 */
function getShiftBriefingData() {
  const ranked = getRankedHotspots();
  const critical = ranked.filter(h => h.severity === 'Critical');
  const high = ranked.filter(h => h.severity === 'High');

  return {
    briefingId: `BRIEF-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-SHIFT1`,
    timestamp: new Date().toISOString(),
    jurisdiction: "Bengaluru City Police — Traffic Command & Control",
    dutyOfficer: "Insp. K. Varma (Badge: B-104)",
    shift: "Morning Active Shift (07:00 – 15:00 IST)",
    summary: {
      totalMonitoredJunctions: ranked.length,
      criticalBottlenecksCount: critical.length,
      highPriorityCount: high.length,
      averageCityCongestion: Math.round(ranked.reduce((s, h) => s + h.congestionScore, 0) / ranked.length)
    },
    topCriticalHotspots: critical.slice(0, 5).map(h => ({
      id: h.id,
      name: h.name,
      corridor: h.corridor,
      division: h.division,
      priorityScore: h.priorityScore,
      congestionScore: h.congestionScore,
      delayMinutes: h.delayMinutes,
      recommendedAction: h.recommendedAction,
      evidence: h.evidencePoints[0] || h.reason
    })),
    tacticalDirectives: [
      "Prioritize ORR Tech Corridor (Silk Board, Marathahalli, Iblur) during 08:30-11:30 peak.",
      "Enforce lane clearance for emergency ambulances along Central Bowring Hospital approach.",
      "Coordinate with BMTC transit dispatch for bus bay discipline at Tin Factory & Majestic.",
      "Deploy interceptor motorcycle units to clear illegal curbside double-parking on MG Road."
    ]
  };
}

/**
 * Generates dynamic CSV content
 */
function generateCsvData() {
  const ranked = getRankedHotspots();
  const headers = [
    "Rank",
    "Hotspot ID",
    "Junction ID",
    "Name",
    "Corridor",
    "Division",
    "Priority Score",
    "Congestion Score",
    "Recurrence Index",
    "Severity",
    "Trend",
    "Avg Speed (km/h)",
    "Free Flow Speed",
    "Density %",
    "Delay (mins)",
    "Deterioration %",
    "Data Confidence %",
    "Latitude",
    "Longitude",
    "Recommended Action"
  ];

  const rows = ranked.map((h, i) => [
    i + 1,
    `"${h.id}"`,
    `"${h.junction_id}"`,
    `"${h.name}"`,
    `"${h.corridor}"`,
    `"${h.division}"`,
    h.priorityScore,
    h.congestionScore,
    h.recurrenceIndex,
    `"${h.severity}"`,
    `"${h.trend}"`,
    h.avgSpeedKmh,
    h.freeFlowSpeedKmh,
    h.densityPct,
    h.delayMinutes,
    h.deteriorationPct,
    h.dataConfidencePct,
    h.lat,
    h.lng,
    `"${(h.recommendedAction || '').replace(/"/g, '""')}"`
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

module.exports = {
  INITIAL_HOTSPOTS,
  hotspots,
  getSeverity,
  clampScore,
  calculatePriority,
  calculateTrend,
  sortHotspotsByPriority,
  advanceCongestionEngine,
  getRankedHotspots,
  getSmartActionQueue,
  findHotspotById,
  getTemporalState,
  getWeeklyHeatmapMatrix,
  getMLPredictions,
  getShiftBriefingData,
  generateCsvData
};
