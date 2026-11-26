/**
 * MOBILIIQ — CITY TRAFFIC INTELLIGENCE PLATFORM
 * Complete Reactive Frontend Engine with Full Component Interactivity
 */

// Application State
const AppState = {
  junctions: [],
  filteredJunctions: [],
  selectedJunction: null,
  activeArea: 'ALL',
  activeTag: 'ALL',
  dayMode: 'Weekday', // 'Weekday' | 'Weekend'
  timeRange: 'all',   // 'all' | 'morning' | 'evening'
  searchQuery: '',
  datePreset: '7d',
  isLiveStream: true,
  sortCol: 'score',
  sortAsc: false,
  currentPage: 1,
  pageSize: 5,
  map: null,
  markers: [],
  corridorPolylines: [],
  heatmapCircles: [],
  isRoadFlowVisible: true,
  isMarkersVisible: true,
  isHeatmapVisible: false,
  // Live Telemetry & Simulated GPS Tracker (MOB-LIVE-01)
  tacticalUnits: [],
  tacticalMarkers: new Map(),
  dispatchRoutes: [],
  isTacticalUnitsVisible: true,
  ws: null,
  wsConnected: false,
  wsReconnectTimer: null,
  localSimTimer: null,
  activeDispatches: [],
  isFullscreen: false,
  isScrubberPlaying: false,
  scrubberTimer: null,
  scrubberSpeed: 1,
  scrubberIndex: 34, // 08:30 AM
  showWeekdayLine: true,
  showWeekendLine: true,
  auth: {
    isAuthenticated: false,
    officerName: 'Insp. K. Varma',
    badgeId: 'B-104',
    role: 'DivisionChief', // 'CommandHQ' | 'DivisionChief' | 'FieldPatrol'
    precinct: 'Central',
    token: null,
    expiresAt: null,
    failedAttempts: 0,
    lockoutUntil: null,
    inactivityTimer: null,
    inactivityCountdownTimer: null,
    totpTimer: null,
    tempCredentials: null
  }
};

// Embedded Fallback Telemetry (18 Junctions matching the reference UI metrics)
const FALLBACK_JUNCTIONS = [
  {
    "junction_id": "JNC-001",
    "name": "MG Road Junction",
    "corridor": "MG Road Central Arterial",
    "division": "Central",
    "coordinates": {"lat": 12.9716, "lng": 77.5946},
    "severity": "High",
    "score": 88,
    "frequency": "6/7 days",
    "recurrence_rate": 86,
    "peak_hour": "8:00 – 10:00 AM",
    "deterioration_pct": 14.5,
    "trend": "Worsening",
    "is_recurring": true,
    "image_url": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80",
    "sparkline": [72, 75, 80, 84, 82, 86, 88],
    "bars": [80, 85, 90, 88, 92, 75, 60],
    "evidence": [
      "Morning commercial commuter surge peaking consistently between 08:00 and 10:00 AM.",
      "Outbound bus merges from secondary depot bottlenecking flyover lane ingress.",
      "Recommended Tactical Intervention: Deploy motorcycle unit to flyover merge + extend cycle by +30s."
    ]
  },
  {
    "junction_id": "JNC-002",
    "name": "Central Bus Stand",
    "corridor": "Suburban Transit Hub",
    "division": "Central",
    "coordinates": {"lat": 12.9780, "lng": 77.5720},
    "severity": "High",
    "score": 82,
    "frequency": "5/7 days",
    "recurrence_rate": 71,
    "peak_hour": "7:00 – 9:00 AM",
    "deterioration_pct": 11.8,
    "trend": "Worsening",
    "is_recurring": true,
    "image_url": "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80",
    "sparkline": [68, 70, 75, 78, 80, 80, 82],
    "bars": [75, 78, 82, 85, 84, 65, 50],
    "evidence": [
      "Regional intercity buses conflicting with arterial taxi lanes.",
      "Pedestrian crossing volume exceeding signal clearance interval.",
      "Recommended Action: Segregate bus depot outbound merge lane."
    ]
  },
  {
    "junction_id": "JNC-003",
    "name": "Railway Station Rd",
    "corridor": "Intercity Terminal Gateway",
    "division": "North",
    "coordinates": {"lat": 12.9784, "lng": 77.5670},
    "severity": "Medium",
    "score": 68,
    "frequency": "4/7 days",
    "recurrence_rate": 57,
    "peak_hour": "6:00 – 9:00 AM",
    "deterioration_pct": 2.1,
    "trend": "Stable",
    "is_recurring": true,
    "image_url": "https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=600&auto=format&fit=crop&q=80",
    "sparkline": [65, 66, 68, 67, 69, 68, 68],
    "bars": [65, 68, 70, 68, 72, 55, 45],
    "evidence": [
      "Heavy train arrival passenger disembarkation causing curb queueing.",
      "Station auto-rickshaw bays operating at 110% capacity."
    ]
  },
  {
    "junction_id": "JNC-004",
    "name": "Lake View Road",
    "corridor": "Scenic Boulevard",
    "division": "South",
    "coordinates": {"lat": 12.9345, "lng": 77.6101},
    "severity": "Medium",
    "score": 62,
    "frequency": "3/7 days",
    "recurrence_rate": 43,
    "peak_hour": "5:00 – 8:00 PM",
    "deterioration_pct": -6.4,
    "trend": "Improving",
    "is_recurring": false,
    "image_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80",
    "sparkline": [68, 66, 65, 64, 63, 62, 62],
    "bars": [40, 45, 50, 55, 65, 75, 70],
    "evidence": [
      "Weekend recreation influx showing progressive easing with new bypass.",
      "Trend improving -6.4% compared to 4-week moving baseline."
    ]
  },
  {
    "junction_id": "JNC-005",
    "name": "Airport Road",
    "corridor": "Expressway Corridor",
    "division": "North",
    "coordinates": {"lat": 13.0450, "lng": 77.5920},
    "severity": "Low",
    "score": 45,
    "frequency": "2/7 days",
    "recurrence_rate": 28,
    "peak_hour": "7:00 – 9:00 AM",
    "deterioration_pct": 0.5,
    "trend": "Stable",
    "image_url": "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600&auto=format&fit=crop&q=80",
    "sparkline": [42, 43, 44, 45, 46, 45, 45],
    "bars": [45, 40, 42, 44, 50, 48, 40],
    "evidence": [
      "Expressway flows smoothly with electronic toll lane automation."
    ]
  },
  {
    "junction_id": "JNC-006",
    "name": "Tech Corridor South Gate",
    "corridor": "Outer Ring Expressway",
    "division": "South",
    "coordinates": {"lat": 12.9180, "lng": 77.6250},
    "severity": "High",
    "score": 86,
    "frequency": "6/7 days",
    "recurrence_rate": 86,
    "peak_hour": "8:30 – 10:30 AM",
    "deterioration_pct": 13.2,
    "trend": "Worsening",
    "is_recurring": true,
    "image_url": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80",
    "sparkline": [78, 80, 82, 85, 84, 85, 86],
    "bars": [82, 85, 88, 87, 90, 70, 55],
    "evidence": [
      "Corporate tech campus ingress surges with shift timings.",
      "Recommended: Synchronize Green Wave on South IT corridor."
    ]
  },
  {
    "junction_id": "JNC-007",
    "name": "Market Square Cross",
    "corridor": "Old City Wholesale Sector",
    "division": "Central",
    "coordinates": {"lat": 12.9640, "lng": 77.5800},
    "severity": "High",
    "score": 84,
    "frequency": "6/7 days",
    "recurrence_rate": 86,
    "peak_hour": "9:00 – 11:30 AM",
    "deterioration_pct": 12.0,
    "trend": "Worsening",
    "is_recurring": true,
    "image_url": "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=600&auto=format&fit=crop&q=80",
    "sparkline": [76, 78, 80, 82, 82, 83, 84],
    "bars": [80, 82, 85, 86, 88, 72, 60],
    "evidence": ["Freight loading double-parking blocking arterial lane."]
  },
  {
    "junction_id": "JNC-008",
    "name": "Industrial Estate Flyover",
    "corridor": "West Manufacturing Belt",
    "division": "West",
    "coordinates": {"lat": 12.9820, "lng": 77.5350},
    "severity": "High",
    "score": 81,
    "frequency": "5/7 days",
    "recurrence_rate": 71,
    "peak_hour": "7:30 – 9:30 AM",
    "deterioration_pct": 9.5,
    "trend": "Worsening",
    "is_recurring": true,
    "image_url": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&auto=format&fit=crop&q=80",
    "sparkline": [74, 76, 77, 79, 80, 80, 81],
    "bars": [76, 78, 82, 83, 85, 60, 48],
    "evidence": ["Shift egress clustering from factories requiring staggered release."]
  },
  {
    "junction_id": "JNC-009",
    "name": "Civic Hospital Circle",
    "corridor": "Emergency Health Corridor",
    "division": "Central",
    "coordinates": {"lat": 12.9610, "lng": 77.5900},
    "severity": "High",
    "score": 79,
    "frequency": "5/7 days",
    "recurrence_rate": 71,
    "peak_hour": "8:00 – 10:30 AM",
    "deterioration_pct": 8.0,
    "trend": "Worsening",
    "is_recurring": true,
    "image_url": "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&auto=format&fit=crop&q=80",
    "sparkline": [72, 74, 75, 77, 78, 78, 79],
    "bars": [75, 77, 80, 81, 82, 65, 52],
    "evidence": ["Priority ambulance lane maintained with pre-emption overrides."]
  },
  {
    "junction_id": "JNC-010",
    "name": "University Gate Junction",
    "corridor": "Academic & Research Belt",
    "division": "West",
    "coordinates": {"lat": 12.9550, "lng": 77.5180},
    "severity": "Medium",
    "score": 66,
    "frequency": "4/7 days",
    "recurrence_rate": 57,
    "peak_hour": "8:00 – 9:30 AM",
    "deterioration_pct": 1.5,
    "trend": "Stable",
    "is_recurring": true,
    "image_url": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&auto=format&fit=crop&q=80",
    "sparkline": [64, 65, 66, 67, 66, 65, 66],
    "bars": [62, 65, 68, 67, 70, 50, 40],
    "evidence": ["Student pedestrian volume peaks at 08:30 AM."]
  },
  {
    "junction_id": "JNC-011",
    "name": "Financial District Radial",
    "corridor": "Banking Hub Express",
    "division": "Central",
    "coordinates": {"lat": 12.9750, "lng": 77.6050},
    "severity": "Medium",
    "score": 65,
    "frequency": "4/7 days",
    "recurrence_rate": 57,
    "peak_hour": "9:00 – 10:30 AM",
    "deterioration_pct": 2.0,
    "trend": "Stable",
    "is_recurring": true,
    "image_url": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80",
    "sparkline": [62, 63, 65, 66, 65, 64, 65],
    "bars": [60, 64, 67, 68, 69, 52, 42],
    "evidence": ["Executive vehicle garage queueing monitored by wardens."]
  },
  {
    "junction_id": "JNC-012",
    "name": "Outer Ring North Cloverleaf",
    "corridor": "Highway Junction",
    "division": "North",
    "coordinates": {"lat": 13.0280, "lng": 77.5750},
    "severity": "Medium",
    "score": 60,
    "frequency": "3/7 days",
    "recurrence_rate": 43,
    "peak_hour": "8:00 – 9:30 AM",
    "deterioration_pct": -1.2,
    "trend": "Improving",
    "is_recurring": false,
    "image_url": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80",
    "sparkline": [64, 63, 62, 61, 60, 60, 60],
    "bars": [58, 60, 62, 63, 64, 48, 38],
    "evidence": ["Highway ramp metering maintaining free-flow speeds."]
  },
  {
    "junction_id": "JNC-013",
    "name": "East Port Overpass",
    "corridor": "Freight Arterial",
    "division": "East",
    "coordinates": {"lat": 12.9800, "lng": 77.6600},
    "severity": "Medium",
    "score": 58,
    "frequency": "3/7 days",
    "recurrence_rate": 43,
    "peak_hour": "10:00 – 12:00 PM",
    "deterioration_pct": 0.8,
    "trend": "Stable",
    "is_recurring": false,
    "image_url": "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=600&auto=format&fit=crop&q=80",
    "sparkline": [57, 58, 59, 58, 58, 59, 58],
    "bars": [55, 57, 60, 61, 62, 45, 35],
    "evidence": ["Overnight heavy trailer restrictions functioning well."]
  },
  {
    "junction_id": "JNC-014",
    "name": "Botanical Gardens Gate",
    "corridor": "Parkway Promenade",
    "division": "South",
    "coordinates": {"lat": 12.9500, "lng": 77.5850},
    "severity": "Medium",
    "score": 52,
    "frequency": "2/7 days",
    "recurrence_rate": 28,
    "peak_hour": "4:00 – 7:00 PM",
    "deterioration_pct": -3.5,
    "trend": "Improving",
    "is_recurring": false,
    "image_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80",
    "sparkline": [55, 54, 53, 53, 52, 52, 52],
    "bars": [35, 38, 40, 42, 50, 68, 65],
    "evidence": ["Weekend tourist traffic handled via dedicated marshals."]
  },
  {
    "junction_id": "JNC-015",
    "name": "Suburban Metro Terminal",
    "corridor": "Commuter Rail Junction",
    "division": "West",
    "coordinates": {"lat": 12.9900, "lng": 77.5100},
    "severity": "Medium",
    "score": 48,
    "frequency": "2/7 days",
    "recurrence_rate": 28,
    "peak_hour": "7:30 – 9:00 AM",
    "deterioration_pct": -2.0,
    "trend": "Improving",
    "is_recurring": false,
    "image_url": "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80",
    "sparkline": [52, 51, 50, 49, 49, 48, 48],
    "bars": [45, 46, 48, 49, 52, 38, 30],
    "evidence": ["Metro feeder bus bays operational with minimal dwell time."]
  },
  {
    "junction_id": "JNC-016",
    "name": "East Lake Bypass",
    "corridor": "Eastern Peripheral Way",
    "division": "East",
    "coordinates": {"lat": 12.9650, "lng": 77.6800},
    "severity": "Low",
    "score": 36,
    "frequency": "1/7 days",
    "recurrence_rate": 14,
    "peak_hour": "6:00 – 7:30 PM",
    "deterioration_pct": -4.0,
    "trend": "Improving",
    "is_recurring": false,
    "image_url": "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600&auto=format&fit=crop&q=80",
    "sparkline": [40, 39, 38, 37, 37, 36, 36],
    "bars": [30, 32, 34, 35, 38, 42, 35],
    "evidence": ["Radar speed enforcement preserving smooth flow."]
  },
  {
    "junction_id": "JNC-017",
    "name": "North Hill Overlook",
    "corridor": "Ridge Route",
    "division": "North",
    "coordinates": {"lat": 13.0600, "lng": 77.5600},
    "severity": "Low",
    "score": 32,
    "frequency": "1/7 days",
    "recurrence_rate": 14,
    "peak_hour": "5:00 – 7:00 PM",
    "deterioration_pct": -1.5,
    "trend": "Stable",
    "is_recurring": false,
    "image_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80",
    "sparkline": [35, 34, 33, 33, 32, 32, 32],
    "bars": [25, 26, 28, 30, 32, 38, 40],
    "evidence": ["Low density scenic route, no systemic bottlenecks."]
  },
  {
    "junction_id": "JNC-018",
    "name": "Sports Complex South",
    "corridor": "Arena Boulevard",
    "division": "South",
    "coordinates": {"lat": 12.9250, "lng": 77.5950},
    "severity": "Low",
    "score": 28,
    "frequency": "1/7 days",
    "recurrence_rate": 14,
    "peak_hour": "6:00 – 9:00 PM",
    "deterioration_pct": 0.0,
    "trend": "Stable",
    "is_recurring": false,
    "image_url": "https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=600&auto=format&fit=crop&q=80",
    "sparkline": [30, 29, 28, 28, 28, 28, 28],
    "bars": [20, 22, 24, 25, 28, 45, 35],
    "evidence": ["Pre-programmed event signal timing executed on match days."]
  }
];

// Document Initialization
document.addEventListener('DOMContentLoaded', () => {
  initAuthSystem();
  initializeData();
  initializeMap();
  initializeHeatmapMatrix();
  initializeLiveTelemetry();
  setupDocumentClickListeners();
  setupFullscreenKeyListeners();
  showToast('MobiliiQ Command System Initialized', 'Loaded 18 telemetry beacons & 8 real road flow corridors', 'toast-success');
});

// Load Dataset
async function initializeData() {
  try {
    const res = await fetch('data/traffic_junctions_mock.json');
    if (res.ok) {
      const data = await res.json();
      AppState.junctions = data.junctions || FALLBACK_JUNCTIONS;
    } else {
      AppState.junctions = FALLBACK_JUNCTIONS;
    }
  } catch (err) {
    console.warn('Using embedded fallback telemetry data:', err);
    AppState.junctions = FALLBACK_JUNCTIONS;
  }

  AppState.filteredJunctions = [...AppState.junctions];
  AppState.selectedJunction = AppState.junctions[0];

  renderTop5Table();
  renderMasterTable();
  renderRecurringList();
  renderLocationDetails(AppState.selectedJunction);
  renderMapMarkers();
  renderRoadCorridors();
}

// Initialize Leaflet Map with OpenStreetMap Standard Tiles
function initializeMap() {
  const mapElem = document.getElementById('leafletMap');
  if (!mapElem) return;

  AppState.map = L.map('leafletMap', {
    zoomControl: false,
    attributionControl: false
  }).setView([12.9716, 77.5946], 12);

  // Clean OpenStreetMap standard tiles (no API key required)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    subdomains: ['a', 'b', 'c']
  }).addTo(AppState.map);

  L.control.zoom({ position: 'topleft' }).addTo(AppState.map);
}

// Render Map Markers
function renderMapMarkers() {
  if (!AppState.map) return;

  AppState.markers.forEach(m => AppState.map.removeLayer(m));
  AppState.markers = [];

  AppState.filteredJunctions.forEach(j => {
    const color = j.severity === 'High' ? '#DC2626' : (j.severity === 'Medium' ? '#D97706' : '#16A34A');
    
    const icon = L.divIcon({
      className: 'custom-map-pin',
      html: `
        <div style="
          width: 18px; 
          height: 18px; 
          background-color: ${color}; 
          border: 3px solid #FFFFFF; 
          border-radius: 50%; 
          box-shadow: 0 2px 5px rgba(0,0,0,0.25);
          cursor: pointer;
        "></div>
      `,
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });

    const marker = L.marker([j.coordinates.lat, j.coordinates.lng], { icon }).addTo(AppState.map);

    const popupContent = `
      <div class="map-popup-inner">
        <div class="map-popup-name">${j.name}</div>
        <div class="map-popup-badge-row">
          <span style="color: ${color}; font-weight: 600;">${j.severity} Severity</span>
        </div>
        <div class="map-popup-score">Score: ${j.score} • Peak: ${j.peak_hour}</div>
      </div>
    `;

    marker.bindPopup(popupContent);
    marker.on('click', () => {
      selectJunction(j);
    });

    AppState.markers.push(marker);
  });
}

// ==========================================================================
// REAL ROAD CONGESTION CORRIDORS (Google Maps Live Flow Style)
// ==========================================================================
const REAL_ROAD_CORRIDORS = [
  {
    id: "CORR-01",
    name: "MG Road Arterial Corridor",
    division: "Central",
    status: "GRIDLOCK",
    speed: 11,
    free_flow: 45,
    delay: "+19 mins",
    saturation: 88,
    color: "#DC2626",
    path: [
      [12.9755, 77.6065],
      [12.9740, 77.6030],
      [12.9725, 77.5985],
      [12.9716, 77.5946],
      [12.9708, 77.5905],
      [12.9695, 77.5855]
    ],
    desc: "Intermodal commuter surge with outbound bus merge conflict on flyover."
  },
  {
    id: "CORR-02",
    name: "Majestic Central Bus Stand & Railway Approach",
    division: "Central",
    status: "HEAVY CONGESTION",
    speed: 13,
    free_flow: 45,
    delay: "+16 mins",
    saturation: 82,
    color: "#DC2626",
    path: [
      [12.9790, 77.5755],
      [12.9780, 77.5720],
      [12.9772, 77.5685],
      [12.9784, 77.5670],
      [12.9815, 77.5645]
    ],
    desc: "Regional transit bus queuing conflicting with station taxi ingress."
  },
  {
    id: "CORR-03",
    name: "Outer Ring Road (Tech Corridor)",
    division: "South",
    status: "SEVERE GRIDLOCK",
    speed: 12,
    free_flow: 50,
    delay: "+18 mins",
    saturation: 86,
    color: "#DC2626",
    path: [
      [12.9350, 77.6950],
      [12.9280, 77.6820],
      [12.9210, 77.6540],
      [12.9180, 77.6250],
      [12.9160, 77.6180],
      [12.9175, 77.6050]
    ],
    desc: "Tech park shift egress bottlenecking at South Gate cloverleaf."
  },
  {
    id: "CORR-04",
    name: "Richmond Road & Residency Corridor",
    division: "Central",
    status: "MODERATE DELAY",
    speed: 22,
    free_flow: 50,
    delay: "+8 mins",
    saturation: 65,
    color: "#F59E0B",
    path: [
      [12.9680, 77.6090],
      [12.9660, 77.6030],
      [12.9640, 77.5970],
      [12.9625, 77.5910]
    ],
    desc: "Commercial district delivery vehicles occupying curb space."
  },
  {
    id: "CORR-05",
    name: "Old Airport Road Express Way",
    division: "East",
    status: "MODERATE FLOW",
    speed: 24,
    free_flow: 50,
    delay: "+7 mins",
    saturation: 58,
    color: "#F59E0B",
    path: [
      [12.9610, 77.6520],
      [12.9600, 77.6400],
      [12.9605, 77.6280],
      [12.9630, 77.6150]
    ],
    desc: "Steady vehicle stream with minor delays near HAL junction."
  },
  {
    id: "CORR-06",
    name: "Bellary Road (Airport Expressway)",
    division: "North",
    status: "FREE FLOW",
    speed: 52,
    free_flow: 60,
    delay: "+1 min",
    saturation: 32,
    color: "#10B981",
    path: [
      [12.9980, 77.5910],
      [13.0180, 77.5880],
      [13.0350, 77.5890],
      [13.0550, 77.5930],
      [13.0780, 77.6010]
    ],
    desc: "Unimpeded expressway transit corridor with electronic toll lanes."
  },
  {
    id: "CORR-07",
    name: "Hosur Road Expressway Link",
    division: "South",
    status: "HEAVY SLOWDOWN",
    speed: 18,
    free_flow: 50,
    delay: "+11 mins",
    saturation: 72,
    color: "#F97316",
    path: [
      [12.9420, 77.6020],
      [12.9340, 77.6120],
      [12.9250, 77.6210],
      [12.9150, 77.6320]
    ],
    desc: "Heavy freight and bus merging queue towards Silk Board."
  },
  {
    id: "CORR-08",
    name: "West Chord Road Arterial",
    division: "West",
    status: "MODERATE",
    speed: 21,
    free_flow: 45,
    delay: "+9 mins",
    saturation: 64,
    color: "#F59E0B",
    path: [
      [12.9950, 77.5450],
      [12.9860, 77.5480],
      [12.9780, 77.5420],
      [12.9690, 77.5380]
    ],
    desc: "Industrial worker shift traffic with pedestrian crossings."
  }
];

// Render Real Road Congestion Corridors
function renderRoadCorridors() {
  if (!AppState.map) return;

  AppState.corridorPolylines.forEach(p => AppState.map.removeLayer(p));
  AppState.corridorPolylines = [];

  if (!AppState.isRoadFlowVisible) return;

  REAL_ROAD_CORRIDORS.forEach(c => {
    // Determine color based on time of day if scrubber is active
    let currentColor = c.color;
    if (AppState.scrubberIndex !== undefined) {
      const hour = Math.floor(AppState.scrubberIndex / 4);
      if (hour >= 23 || hour < 5) {
        currentColor = '#10B981'; // Night free flow
      } else if ((hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20)) {
        currentColor = c.saturation >= 65 ? '#DC2626' : '#F59E0B'; // Peak hours
      }
    }

    // Outer glow casing
    const casing = L.polyline(c.path, {
      color: '#FFFFFF',
      weight: 8,
      opacity: 0.85,
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(AppState.map);

    // Colored traffic flow polyline
    const line = L.polyline(c.path, {
      color: currentColor,
      weight: 5.5,
      opacity: 0.95,
      lineCap: 'round',
      lineJoin: 'round',
      className: 'corridor-polyline'
    }).addTo(AppState.map);

    const popupHtml = `
      <div class="map-popup-inner">
        <div class="map-popup-name">${c.name}</div>
        <div class="map-popup-badge-row">
          <span style="color:${currentColor}; font-weight:700;">${c.status}</span>
        </div>
        <div style="font-size:11.5px; color:#475569; line-height:1.4;">
          Speed: <strong>${c.speed} km/h</strong> (Normal: ${c.free_flow} km/h)<br>
          Congestion Delay: <strong style="color:#DC2626;">${c.delay}</strong><br>
          Capacity Saturation: <strong>${c.saturation}%</strong>
        </div>
      </div>
    `;

    line.bindPopup(popupHtml);
    line.on('click', () => {
      inspectCorridor(c);
    });

    AppState.corridorPolylines.push(casing);
    AppState.corridorPolylines.push(line);
  });
}

function inspectCorridor(c) {
  const title = document.getElementById('fsInspectTitle');
  const sub = document.getElementById('fsInspectSub');
  const fill = document.getElementById('fsInspectFill');
  const desc = document.getElementById('fsInspectDesc');
  const badge = document.getElementById('fsInspectBadge');

  if (title) title.textContent = c.name;
  if (sub) sub.innerHTML = `Speed: <strong style="color:${c.color};">${c.speed} km/h</strong> (Normal: ${c.free_flow} km/h) • Delay: <strong>${c.delay}</strong>`;
  if (fill) fill.style.width = `${c.saturation}%`;
  if (desc) desc.textContent = c.desc;
  if (badge) {
    badge.textContent = c.status;
    badge.className = `badge ${c.saturation >= 80 ? 'badge-high' : 'badge-med'}`;
  }

  showToast('Corridor Flow Inspected', `${c.name}: Speed ${c.speed} km/h (${c.status})`, 'toast-success');
}

// Toggle Live Road Flow Corridors
function toggleRoadFlowLayer() {
  AppState.isRoadFlowVisible = !AppState.isRoadFlowVisible;
  const btn = document.getElementById('btnRoadFlowToggle');
  const fsBtn = document.getElementById('fsBtnCorridors');

  if (btn) {
    btn.style.background = AppState.isRoadFlowVisible ? 'var(--primary-blue-light)' : '#FFFFFF';
    btn.style.color = AppState.isRoadFlowVisible ? 'var(--primary-blue)' : 'var(--text-secondary)';
  }
  if (fsBtn) {
    fsBtn.className = AppState.isRoadFlowVisible ? 'page-btn active' : 'page-btn';
  }

  renderRoadCorridors();
  showToast('Road Flow Corridors', AppState.isRoadFlowVisible ? 'Live Google Maps style traffic congestion flow enabled' : 'Road flow overlay hidden', 'toast-success');
}

// Toggle Junction Beacons
function toggleBeaconMarkers() {
  AppState.isMarkersVisible = !AppState.isMarkersVisible;
  const fsBtn = document.getElementById('fsBtnBeacons');
  if (fsBtn) fsBtn.className = AppState.isMarkersVisible ? 'page-btn active' : 'page-btn';

  if (AppState.isMarkersVisible) {
    renderMapMarkers();
  } else {
    AppState.markers.forEach(m => AppState.map.removeLayer(m));
    AppState.markers = [];
  }
}

// Full-Screen Interactive GIS Map Toggle
function toggleMapFullscreen() {
  const mapCard = document.getElementById('mapCardContainer');
  const icon = document.getElementById('mapFullscreenIcon');
  if (!mapCard) return;

  AppState.isFullscreen = !AppState.isFullscreen;

  if (AppState.isFullscreen) {
    mapCard.classList.add('map-fullscreen-active');
    if (icon) icon.className = 'ph ph-corners-in';
    showToast('Fullscreen Command Mode', 'Press ESC or click Exit to return to dashboard view', 'toast-success');
  } else {
    mapCard.classList.remove('map-fullscreen-active');
    if (icon) icon.className = 'ph ph-corners-out';
  }

  // Allow DOM animation to complete then invalidate Leaflet size
  setTimeout(() => {
    if (AppState.map) AppState.map.invalidateSize();
  }, 120);
  setTimeout(() => {
    if (AppState.map) AppState.map.invalidateSize();
  }, 350);
}

function setupFullscreenKeyListeners() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && AppState.isFullscreen) {
      toggleMapFullscreen();
    }
    if ((e.key === 'f' || e.key === 'F') && !e.target.matches('input, textarea, select')) {
      toggleMapFullscreen();
    }
  });
}

// Fullscreen 24-Hour Scrubber Engine
function handleScrubberInput(val) {
  AppState.scrubberIndex = parseInt(val, 10);
  const totalMinutes = AppState.scrubberIndex * 15;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  const displayMinutes = minutes < 10 ? '0' + minutes : minutes;
  const timeStr = `${displayHours}:${displayMinutes} ${ampm}`;

  const textElem = document.getElementById('fsScrubberTimeText');
  if (textElem) {
    let suffix = '';
    if ((hours >= 8 && hours <= 10) || (hours >= 17 && hours <= 20)) {
      suffix = ' (Peak Rush)';
    }
    textElem.textContent = timeStr + suffix;
  }

  renderRoadCorridors();
}

function toggleScrubberPlayback() {
  AppState.isScrubberPlaying = !AppState.isScrubberPlaying;
  const playIcon = document.getElementById('fsPlayIcon');
  const slider = document.getElementById('fsTimeSlider');

  if (AppState.isScrubberPlaying) {
    if (playIcon) playIcon.className = 'ph-fill ph-pause';
    showToast('24-Hour Simulation Playing', `Simulating traffic progression across municipal corridors at ${AppState.scrubberSpeed}x speed`, 'toast-success');
    
    AppState.scrubberTimer = setInterval(() => {
      let nextVal = (AppState.scrubberIndex + 1) % 96;
      if (slider) slider.value = nextVal;
      handleScrubberInput(nextVal);
    }, 1200 / AppState.scrubberSpeed);
  } else {
    if (playIcon) playIcon.className = 'ph-fill ph-play';
    clearInterval(AppState.scrubberTimer);
    AppState.scrubberTimer = null;
    showToast('Simulation Paused', 'Traffic telemetry frozen at current hour', 'toast-success');
  }
}

function cycleScrubberSpeed() {
  if (AppState.scrubberSpeed === 1) AppState.scrubberSpeed = 2;
  else if (AppState.scrubberSpeed === 2) AppState.scrubberSpeed = 4;
  else AppState.scrubberSpeed = 1;

  const btn = document.getElementById('fsSpeedBtn');
  if (btn) btn.textContent = `${AppState.scrubberSpeed}x Speed`;

  if (AppState.isScrubberPlaying) {
    toggleScrubberPlayback(); // stop
    toggleScrubberPlayback(); // restart with new interval
  }
}


// Render Top 5 Hotspots Table
function renderTop5Table() {
  const tbody = document.getElementById('top5TableBody');
  if (!tbody) return;

  const top5 = AppState.filteredJunctions.slice(0, 5);
  tbody.innerHTML = top5.map((j, idx) => {
    const badgeClass = j.severity === 'High' ? 'badge-high' : (j.severity === 'Medium' ? 'badge-med' : 'badge-low');
    return `
      <tr onclick="selectJunctionById('${j.junction_id}')" title="Click to view ${j.name}">
        <td class="col-num">${idx + 1}</td>
        <td class="col-location">${j.name}</td>
        <td>
          <span class="badge ${badgeClass}">
            <span class="badge-dot-small"></span> ${j.severity}
          </span>
        </td>
        <td class="col-score">${j.score}</td>
      </tr>
    `;
  }).join('');
}

// Render Master Table with Real Sorting & Pagination
function renderMasterTable() {
  const tbody = document.getElementById('masterTableBody');
  if (!tbody) return;

  // Sorting
  const sorted = [...AppState.filteredJunctions].sort((a, b) => {
    let valA = a[AppState.sortCol];
    let valB = b[AppState.sortCol];
    if (AppState.sortCol === 'num') {
      valA = a.junction_id;
      valB = b.junction_id;
    }
    if (typeof valA === 'string') {
      return AppState.sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return AppState.sortAsc ? valA - valB : valB - valA;
  });

  // Pagination
  const total = sorted.length;
  const startIdx = (AppState.currentPage - 1) * AppState.pageSize;
  const pageItems = sorted.slice(startIdx, startIdx + AppState.pageSize);

  tbody.innerHTML = pageItems.map((j, idx) => {
    const badgeClass = j.severity === 'High' ? 'badge-high' : (j.severity === 'Medium' ? 'badge-med' : 'badge-low');
    const trendIcon = j.trend === 'Worsening' 
      ? '<span style="color:#DC2626; font-weight:700;">↑</span>' 
      : (j.trend === 'Improving' ? '<span style="color:#16A34A; font-weight:700;">↓</span>' : '<span style="color:#94A3B8; font-weight:700;">→</span>');

    return `
      <tr onclick="selectJunctionById('${j.junction_id}')" title="Click to view details for ${j.name}">
        <td class="col-num">${startIdx + idx + 1}</td>
        <td class="col-location">${j.name}</td>
        <td>
          <span class="badge ${badgeClass}">
            <span class="badge-dot-small"></span> ${j.severity}
          </span>
        </td>
        <td style="font-weight: 600;">${j.score}</td>
        <td style="font-size: 11.5px; color: var(--text-secondary);">${j.peak_hour}</td>
        <td style="font-size: 11.5px; color: var(--text-muted);">${j.frequency}</td>
        <td style="text-align: center;">${trendIcon}</td>
      </tr>
    `;
  }).join('');

  // Update pagination info
  const infoElem = document.getElementById('paginationInfo');
  const pageIndicator = document.getElementById('pageIndicator');
  const btnPrev = document.getElementById('btnPrevPage');
  const btnNext = document.getElementById('btnNextPage');
  const maxPages = Math.ceil(total / AppState.pageSize) || 1;

  if (infoElem) {
    infoElem.textContent = total > 0 ? `Showing ${startIdx + 1} to ${Math.min(startIdx + AppState.pageSize, total)} of ${total} entries` : 'No matching entries';
  }
  if (pageIndicator) pageIndicator.textContent = `Page ${AppState.currentPage} of ${maxPages}`;
  if (btnPrev) btnPrev.disabled = AppState.currentPage <= 1;
  if (btnNext) btnNext.disabled = AppState.currentPage >= maxPages;
}

function nextPage() {
  const maxPages = Math.ceil(AppState.filteredJunctions.length / AppState.pageSize);
  if (AppState.currentPage < maxPages) {
    AppState.currentPage++;
    renderMasterTable();
  }
}

function prevPage() {
  if (AppState.currentPage > 1) {
    AppState.currentPage--;
    renderMasterTable();
  }
}

function sortMasterTable(col) {
  if (AppState.sortCol === col) {
    AppState.sortAsc = !AppState.sortAsc;
  } else {
    AppState.sortCol = col;
    AppState.sortAsc = false;
  }
  AppState.currentPage = 1;
  renderMasterTable();
  showToast('Table Sorted', `Sorted by ${col.toUpperCase()} (${AppState.sortAsc ? 'Ascending' : 'Descending'})`, 'toast-success');
}

// Render Recurring Hotspots List (Row 3, Col 2)
function renderRecurringList() {
  const container = document.getElementById('recurringHotspotsList');
  if (!container) return;

  const recurringTop = AppState.filteredJunctions.slice(0, 4);
  container.innerHTML = recurringTop.map(j => {
    const iconColor = j.severity === 'High' ? '#DC2626' : (j.severity === 'Medium' ? '#D97706' : '#16A34A');
    const iconClass = j.severity === 'High' ? 'ph-warning-octagon' : (j.severity === 'Medium' ? 'ph-warning' : 'ph-check-circle');

    const barHtml = Array.from({ length: 10 }).map((_, i) => {
      const height = 4 + Math.round(Math.random() * 12);
      const barClass = j.severity === 'High' ? 'bar-red' : (j.severity === 'Medium' ? 'bar-orange' : 'bar-green');
      return `<div class="spark-bar ${barClass}" style="height: ${height}px;"></div>`;
    }).join('');

    return `
      <div class="recurring-item" onclick="selectJunctionById('${j.junction_id}')" title="Inspect recurring patterns for ${j.name}">
        <div class="recurring-left">
          <i class="ph-fill ${iconClass}" style="color: ${iconColor}; font-size: 16px;"></i>
          <span class="recurring-name" title="${j.name}">${j.name}</span>
        </div>
        <span class="recurring-freq">${j.frequency}</span>
        <div class="sparkline-bars">
          ${barHtml}
        </div>
        <i class="ph ph-caret-right recurring-arrow"></i>
      </div>
    `;
  }).join('');
}

// Render 7x24 Traffic Heatmap Matrix with Real Tooltips
function initializeHeatmapMatrix() {
  const tbody = document.getElementById('heatmapMatrixBody');
  if (!tbody) return;

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const times = ['12 AM', '4 AM', '8 AM', '12 PM', '4 PM', '8 PM'];
  
  const heatmapData = [
    ['#86EFAC', '#86EFAC', '#F87171', '#FCD34D', '#FCD34D', '#F87171'], // Mon
    ['#86EFAC', '#86EFAC', '#EF4444', '#FBBF24', '#FCD34D', '#F87171'], // Tue
    ['#86EFAC', '#86EFAC', '#F87171', '#FCD34D', '#FCD34D', '#EF4444'], // Wed
    ['#86EFAC', '#86EFAC', '#EF4444', '#FBBF24', '#FCD34D', '#F87171'], // Thu
    ['#86EFAC', '#86EFAC', '#DC2626', '#F97316', '#FCD34D', '#F87171'], // Fri
    ['#86EFAC', '#86EFAC', '#FBBF24', '#86EFAC', '#FCD34D', '#F97316'], // Sat
    ['#86EFAC', '#86EFAC', '#86EFAC', '#86EFAC', '#FCD34D', '#FBBF24']  // Sun
  ];

  tbody.innerHTML = days.map((day, dIdx) => {
    const cells = heatmapData[dIdx].map((color, tIdx) => {
      const time = times[tIdx];
      const level = color === '#DC2626' || color === '#EF4444' || color === '#F87171' ? 'High' : (color === '#FBBF24' || color === '#FCD34D' || color === '#F97316' ? 'Medium' : 'Low');
      const pct = level === 'High' ? '86% – 94%' : (level === 'Medium' ? '55% – 68%' : '24% – 38%');

      return `
        <td class="heatmap-cell" style="background-color: ${color};" 
            onmouseenter="showTooltip(event, '${day} ${time}: ${level} Congestion (${pct})')" 
            onmouseleave="hideTooltip()" 
            onclick="filterHeatmapCell('${day}', '${time}')"></td>
      `;
    }).join('');

    return `
      <tr>
        <td class="heatmap-day-label">${day}</td>
        ${cells}
      </tr>
    `;
  }).join('');
}

function filterHeatmapCell(day, time) {
  showToast('Heatmap Slice Selected', `Inspecting corridor telemetry for ${day} at ${time}`, 'toast-success');
}

// Render Selected Location Details Card
function renderLocationDetails(j) {
  if (!j) return;

  const nameElem = document.getElementById('locCardName');
  const badgeElem = document.getElementById('locCardSeverityBadge');
  const scoreElem = document.getElementById('locCardScore');
  const imgElem = document.getElementById('locCardImg');
  const peakElem = document.getElementById('locCardPeakHour');
  const freqElem = document.getElementById('locCardFreq');
  const trendElem = document.getElementById('locCardTrend');

  if (nameElem) nameElem.textContent = j.name;
  if (scoreElem) scoreElem.textContent = j.score;
  if (peakElem) peakElem.textContent = j.peak_hour;
  if (freqElem) freqElem.textContent = j.frequency;
  if (trendElem) {
    trendElem.textContent = j.trend;
    trendElem.style.color = j.trend === 'Worsening' ? '#DC2626' : (j.trend === 'Improving' ? '#16A34A' : '#64748B');
  }

  // Update live speed, PIS attribution, and assigned unit (Requirement 8)
  const speedElem = document.getElementById('locCardLiveSpeed');
  if (speedElem) {
    const estSpeed = Math.max(8, Math.round(45 * (1 - (j.score / 120))));
    speedElem.textContent = `${estSpeed} km/h (Normal: 45)`;
    speedElem.style.color = j.score >= 80 ? '#DC2626' : (j.score >= 60 ? '#D97706' : '#16A34A');
  }

  const pisElem = document.getElementById('locCardPIS');
  if (pisElem) {
    const pisScore = ((j.score * 0.45) + ((j.recurrence_rate || 75) * 0.35) + 14 * 0.20).toFixed(1);
    const rank = j.score >= 85 ? '1' : (j.score >= 75 ? '2' : (j.score >= 65 ? '3' : '5'));
    pisElem.textContent = `${pisScore} pts (Rank #${rank})`;
  }

  updateLocationDetailsActiveUnit(j.junction_id);

  if (badgeElem) {
    badgeElem.className = `badge ${j.severity === 'High' ? 'badge-high' : (j.severity === 'Medium' ? 'badge-med' : 'badge-low')}`;
    badgeElem.innerHTML = `<span class="badge-dot-small"></span> ${j.severity} Severity`;
  }

  if (imgElem && j.image_url) {
    imgElem.src = j.image_url;
  }

  // Also update Showcase Card in Row 4
  const cardName = document.getElementById('cardShowcaseName');
  const cardScore = document.getElementById('cardShowcaseScore');
  const cardPeak = document.getElementById('cardShowcasePeak');
  const cardFreq = document.getElementById('cardShowcaseFreq');
  const cardBadge = document.getElementById('cardShowcaseBadge');

  if (cardName) cardName.textContent = j.name;
  if (cardScore) cardScore.textContent = `${j.score} / 100`;
  if (cardPeak) cardPeak.textContent = j.peak_hour;
  if (cardFreq) cardFreq.textContent = j.frequency;
  if (cardBadge) {
    cardBadge.className = `badge ${j.severity === 'High' ? 'badge-high' : (j.severity === 'Medium' ? 'badge-med' : 'badge-low')}`;
    cardBadge.textContent = j.severity;
  }
}

// Select Junction by ID
function selectJunctionById(id) {
  const j = AppState.junctions.find(item => item.junction_id === id);
  if (j) selectJunction(j);
}

// Select Junction and Pan Map
function selectJunction(j) {
  AppState.selectedJunction = j;
  renderLocationDetails(j);

  if (AppState.map && j.coordinates) {
    AppState.map.flyTo([j.coordinates.lat, j.coordinates.lng], 14, { duration: 1 });
  }

  showToast('Hotspot Inspected', `${j.name} (Score: ${j.score}, ${j.severity} Severity)`, 'toast-success');
}

function cyclePreviousLocation() {
  const currentIdx = AppState.junctions.findIndex(item => item.junction_id === AppState.selectedJunction?.junction_id);
  const prevIdx = currentIdx > 0 ? currentIdx - 1 : AppState.junctions.length - 1;
  selectJunction(AppState.junctions[prevIdx]);
}

// Search Filter
function handleSearch(query) {
  AppState.searchQuery = (query || '').toLowerCase().trim();
  AppState.currentPage = 1;
  applyFilters();
}

// Area Filter
function filterByArea(area) {
  AppState.activeArea = area;
  const headerSelect = document.getElementById('headerAreaSelect');
  const formSelect = document.getElementById('filterFormAreaSelect');
  const infoSelect = document.getElementById('infoAreaSelect');

  if (headerSelect) headerSelect.value = area;
  if (formSelect) formSelect.value = area;
  if (infoSelect) infoSelect.value = area;

  AppState.currentPage = 1;
  applyFilters();

  // Smooth fit map bounds to matching coordinates
  if (AppState.map && AppState.filteredJunctions.length > 0) {
    const latLngs = AppState.filteredJunctions.map(j => [j.coordinates.lat, j.coordinates.lng]);
    AppState.map.fitBounds(latLngs, { padding: [40, 40], maxZoom: 14 });
  }

  showToast('Area Filter Applied', `Showing junctions for: ${area === 'ALL' ? 'All Municipal Sectors' : area + ' Division'}`, 'toast-success');
}

// Filter by Severity or Tag Chip
function filterBySeverityOrTag(tag) {
  AppState.activeTag = tag;
  AppState.currentPage = 1;

  // Visual active highlight
  document.querySelectorAll('.badge-clickable').forEach(el => {
    el.classList.remove('active-filter');
    if (el.textContent.includes(tag)) el.classList.add('active-filter');
  });

  applyFilters();
  showToast('Tag Filter Applied', `Isolating junctions tagged: ${tag}`, 'toast-success');
}

// Day Filter (Weekday vs Weekend)
function setDayFilter(dayType) {
  AppState.dayMode = dayType;
  const btnWeekday = document.getElementById('btnToggleWeekday');
  const btnWeekend = document.getElementById('btnToggleWeekend');
  const peakSubtext = document.getElementById('kpiPeakSubtext');

  if (dayType === 'Weekday') {
    btnWeekday?.classList.add('active');
    btnWeekend?.classList.remove('active');
    if (peakSubtext) peakSubtext.textContent = '(Weekdays)';
  } else {
    btnWeekend?.classList.add('active');
    btnWeekday?.classList.remove('active');
    if (peakSubtext) peakSubtext.textContent = '(Weekends)';
  }

  applyFilters();
  showToast('Schedule Mode Changed', `Switched to ${dayType} traffic profiles`, 'toast-success');
}

function filterByTimeRange(range) {
  AppState.timeRange = range;
  AppState.currentPage = 1;
  applyFilters();
  showToast('Time Range Filtered', `Filtered by: ${range === 'all' ? 'All Day' : (range === 'morning' ? 'Morning Rush (7-11 AM)' : 'Evening Rush (5-9 PM)')}`, 'toast-success');
}

function filterByDayOfWeek(day) {
  showToast('Day Telemetry Selected', `Showing corridor congestion metrics for ${day}`, 'toast-success');
}

// Reset All Filters
function resetAllFilters() {
  AppState.activeArea = 'ALL';
  AppState.activeTag = 'ALL';
  AppState.searchQuery = '';
  AppState.dayMode = 'Weekday';
  AppState.timeRange = 'all';
  AppState.currentPage = 1;

  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = '';

  const headerSelect = document.getElementById('headerAreaSelect');
  if (headerSelect) headerSelect.value = 'ALL';

  const formSelect = document.getElementById('filterFormAreaSelect');
  if (formSelect) formSelect.value = 'ALL';

  const infoSelect = document.getElementById('infoAreaSelect');
  if (infoSelect) infoSelect.value = 'ALL';

  document.querySelectorAll('.badge-clickable').forEach(el => el.classList.remove('active-filter'));

  setDayFilter('Weekday');
  applyFilters();
  resetMapView();
  showToast('Filters Cleared', 'Restored complete municipal dataset', 'toast-success');
}

// Apply Combined Filters
function applyFilters() {
  AppState.filteredJunctions = AppState.junctions.filter(j => {
    // Area match
    const matchesArea = AppState.activeArea === 'ALL' || j.division === AppState.activeArea;
    // Search match
    const matchesSearch = !AppState.searchQuery || j.name.toLowerCase().includes(AppState.searchQuery) || j.corridor.toLowerCase().includes(AppState.searchQuery);
    // Severity or Tag match
    let matchesTag = true;
    if (AppState.activeTag !== 'ALL') {
      if (AppState.activeTag === 'High' || AppState.activeTag === 'Medium' || AppState.activeTag === 'Low') {
        matchesTag = j.severity === AppState.activeTag;
      } else if (AppState.activeTag === 'Recurring') {
        matchesTag = j.is_recurring;
      } else if (AppState.activeTag === 'Worsening') {
        matchesTag = j.trend === 'Worsening';
      } else if (AppState.activeTag === 'Improving') {
        matchesTag = j.trend === 'Improving';
      }
    }

    return matchesArea && matchesSearch && matchesTag;
  });

  // Recalculate KPIs based on filtered set
  updateKpiMetrics();

  renderTop5Table();
  renderMasterTable();
  renderRecurringList();
  renderMapMarkers();
}

// Recalculate KPIs
function updateKpiMetrics() {
  const totalElem = document.getElementById('kpiTotalHotspots');
  const highElem = document.getElementById('kpiHighSeverity');
  const avgElem = document.getElementById('kpiAvgScore');

  const count = AppState.filteredJunctions.length;
  const highCount = AppState.filteredJunctions.filter(j => j.severity === 'High').length;
  const sumScore = AppState.filteredJunctions.reduce((acc, j) => acc + j.score, 0);
  const avgScore = count > 0 ? Math.round(sumScore / count) : 0;

  if (totalElem) totalElem.textContent = count;
  if (highElem) highElem.textContent = highCount;
  if (avgElem) avgElem.textContent = avgScore;
}

// Map Controls
function resetMapView() {
  if (AppState.map) {
    AppState.map.setView([12.9716, 77.5946], 12);
  }
}

// Heatmap Layer Toggle
function toggleHeatmapLayer() {
  AppState.isHeatmapVisible = !AppState.isHeatmapVisible;
  
  if (AppState.isHeatmapVisible) {
    // Add colored circle density buffers around junctions
    AppState.heatmapCircles = AppState.filteredJunctions.map(j => {
      const color = j.severity === 'High' ? '#DC2626' : (j.severity === 'Medium' ? '#D97706' : '#16A34A');
      return L.circle([j.coordinates.lat, j.coordinates.lng], {
        color: color,
        fillColor: color,
        fillOpacity: 0.28,
        radius: j.score * 12
      }).addTo(AppState.map);
    });
    showToast('Heatmap Layer Active', 'Rendering radial traffic density buffers', 'toast-success');
  } else {
    AppState.heatmapCircles.forEach(c => AppState.map.removeLayer(c));
    AppState.heatmapCircles = [];
    showToast('Heatmap Layer Hidden', 'Reverted to standard point beacons', 'toast-success');
  }
}

// Peak Hour Chart Controls
function updatePeakChart(range) {
  const pathWeekday = document.getElementById('curveWeekday');
  const pathWeekend = document.getElementById('curveWeekend');

  if (range === '30d') {
    if (pathWeekday) pathWeekday.setAttribute('d', 'M 45 150 Q 85 155, 110 130 T 160 50 T 210 80 T 260 70 T 310 35 T 345 85');
    if (pathWeekend) pathWeekend.setAttribute('d', 'M 45 158 Q 85 160, 110 142 T 160 90 T 210 105 T 260 100 T 310 65 T 345 110');
    showToast('Chart Updated', 'Loaded 30-day aggregated moving volume trends', 'toast-success');
  } else {
    if (pathWeekday) pathWeekday.setAttribute('d', 'M 45 155 Q 85 160, 110 135 T 160 55 T 210 85 T 260 75 T 310 40 T 345 90');
    if (pathWeekend) pathWeekend.setAttribute('d', 'M 45 162 Q 85 165, 110 148 T 160 95 T 210 110 T 260 105 T 310 70 T 345 115');
    showToast('Chart Updated', 'Loaded 7-day volume trends', 'toast-success');
  }
}

function toggleChartLine(type) {
  if (type === 'weekday') {
    AppState.showWeekdayLine = !AppState.showWeekdayLine;
    const curve = document.getElementById('curveWeekday');
    if (curve) curve.style.display = AppState.showWeekdayLine ? 'block' : 'none';
    showToast('Curve Toggled', `Weekday volume curve: ${AppState.showWeekdayLine ? 'Visible' : 'Hidden'}`, 'toast-success');
  } else {
    AppState.showWeekendLine = !AppState.showWeekendLine;
    const curve = document.getElementById('curveWeekend');
    if (curve) curve.style.display = AppState.showWeekendLine ? 'block' : 'none';
    showToast('Curve Toggled', `Weekend volume curve: ${AppState.showWeekendLine ? 'Visible' : 'Hidden'}`, 'toast-success');
  }
}

function highlightPeakHour() {
  showToast('Peak Traffic Window', 'City-wide peak rush occurs between 8:00 AM – 10:00 AM on weekdays', 'toast-success');
}

// Popover Management
function togglePopover(popoverId) {
  const target = document.getElementById(popoverId);
  if (!target) return;

  const isVisible = target.classList.contains('active');
  // Close all other popovers
  document.querySelectorAll('.popover-menu').forEach(el => el.classList.remove('active'));

  if (!isVisible) {
    target.classList.add('active');
  }
}

function setupDocumentClickListeners() {
  document.addEventListener('click', (e) => {
    // If click is not inside a popover or popover button, close all popovers
    if (!e.target.closest('.header-btn-selector') && !e.target.closest('.header-icon-btn') && !e.target.closest('.user-profile-badge') && !e.target.closest('.popover-menu')) {
      document.querySelectorAll('.popover-menu').forEach(el => el.classList.remove('active'));
    }
  });
}

function selectDatePreset(presetKey, label) {
  AppState.datePreset = presetKey;
  const headerLabel = document.getElementById('headerDateRangeLabel');
  const formLabel = document.getElementById('filterFormDateLabel');

  if (headerLabel) headerLabel.textContent = label;
  if (formLabel) formLabel.textContent = label;

  document.querySelectorAll('#datePopover .popover-item').forEach(item => {
    item.classList.remove('active');
    if (item.textContent.includes(label.slice(0, 10))) item.classList.add('active');
  });

  document.querySelectorAll('.popover-menu').forEach(el => el.classList.remove('active'));
  showToast('Date Range Applied', `Recalculated traffic telemetry for: ${label}`, 'toast-success');
}

function clearNotifications() {
  const notifList = document.getElementById('notifList');
  const badgeDot = document.getElementById('notifBadgeDot');
  if (notifList) notifList.innerHTML = '<div style="padding: 16px; text-align: center; color: var(--text-muted); font-size: 12px;">No unread alerts. All beacons operating normally.</div>';
  if (badgeDot) badgeDot.style.display = 'none';
  showToast('Notifications Cleared', 'All pending operational alerts marked as read', 'toast-success');
}

// Sidebar Navigation Tabs
function switchTab(tabName) {
  const tabs = ['Dashboard', 'Hotspots', 'PeakHour', 'Recurring', 'Reports', 'Settings'];
  tabs.forEach(t => {
    const el = document.getElementById(`nav${t}`);
    if (el) el.classList.remove('active');
  });

  const activeEl = document.getElementById(`nav${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`);
  if (activeEl) activeEl.classList.add('active');

  if (tabName === 'reports') {
    printShiftReport();
  } else if (tabName === 'hotspots') {
    scrollToFullTable();
  } else if (tabName === 'settings') {
    openSettingsModal();
  } else if (tabName === 'peak') {
    document.getElementById('peakChartSvg')?.scrollIntoView({ behavior: 'smooth' });
  } else if (tabName === 'recurring') {
    document.getElementById('recurringHotspotsList')?.scrollIntoView({ behavior: 'smooth' });
  }
}

function scrollToFullTable() {
  const table = document.getElementById('fullHotspotTableContainer');
  if (table) table.scrollIntoView({ behavior: 'smooth' });
}

// Action Button Handlers
function triggerSignalOptimization() {
  showToast('Adaptive Signals Deployed', 'Recalibrated green split cycles on MG Road, Central Bus Stand, and Tech Corridor (+25s extension)', 'toast-success');
}

function exportRawTelemetryJSON() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(AppState.junctions, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `mobiliiq_raw_telemetry_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  showToast('Telemetry JSON Exported', 'Downloaded raw sensor telemetry package', 'toast-success');
}

function openEmergencyModal() {
  const modal = document.getElementById('emergencyModal');
  if (modal) modal.classList.add('active');
}

function broadcastEmergencyAlert() {
  closeModal('emergencyModal');
  showToast('EMERGENCY BROADCAST ISSUED', 'Advisory transmitted to 14 roadside VMS signs and radio channels', 'toast-danger');
}

function openCorridorAnalytics() {
  showToast('Corridor Analytics Loaded', 'Grand Trunk Arterial: Congestion Index 78% • OMR IT Way: 82%', 'toast-success');
}

function toggleTelemetryStreamMode() {
  AppState.isLiveStream = !AppState.isLiveStream;
  const switchBox = document.getElementById('infoToggleSwitch');
  const switchText = document.getElementById('switchText');
  const livePill = document.getElementById('liveModePill');
  const liveText = document.getElementById('liveModeText');

  if (AppState.isLiveStream) {
    if (switchBox) switchBox.classList.remove('off');
    if (switchText) switchText.textContent = 'ON';
    if (livePill) {
      livePill.style.backgroundColor = '#ECFDF5';
      livePill.style.color = '#065F46';
    }
    if (liveText) liveText.textContent = 'Live Telemetry';
    showToast('Live Stream Enabled', 'Connected to real-time optical & radar sensor feeds', 'toast-success');
  } else {
    if (switchBox) switchBox.classList.add('off');
    if (switchText) switchText.textContent = 'OFF';
    if (livePill) {
      livePill.style.backgroundColor = '#EFF6FF';
      livePill.style.color = '#1E40AF';
    }
    if (liveText) liveText.textContent = 'Simulated Stream';
    showToast('Historical Simulation Mode', 'Operating against 4-week benchmark dataset', 'toast-warning');
  }
}

// CSV Export Engine
function exportHotspotsCSV() {
  const headers = ['Junction ID', 'Location Name', 'Division', 'Severity', 'Score', 'Peak Hour', 'Recurrence Frequency', 'Trend'];
  const rows = AppState.filteredJunctions.map(j => [
    j.junction_id,
    `"${j.name}"`,
    j.division,
    j.severity,
    j.score,
    `"${j.peak_hour}"`,
    `"${j.frequency}"`,
    j.trend
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `mobiliiq_traffic_hotspots_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('CSV Export Ready', `Generated export with ${AppState.filteredJunctions.length} junctions`, 'toast-success');
}

// Print Handover Shift Briefing
function printShiftReport() {
  showToast('Generating Briefing', 'Opening printable Police Command Shift Briefing...', 'toast-success');
  setTimeout(() => window.print(), 300);
}

// Floating Tooltip Engine
function showTooltip(event, text) {
  const tip = document.getElementById('globalTooltip');
  if (!tip) return;
  tip.textContent = text;
  tip.style.left = `${event.clientX}px`;
  tip.style.top = `${event.clientY}px`;
  tip.style.display = 'block';
}

function hideTooltip() {
  const tip = document.getElementById('globalTooltip');
  if (tip) tip.style.display = 'none';
}

// Toast Alert System
function showToast(title, desc, type = 'toast-success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icon = type === 'toast-danger' 
    ? '<i class="ph-fill ph-warning-octagon" style="color:#EF4444;"></i>' 
    : (type === 'toast-warning' ? '<i class="ph-fill ph-warning" style="color:#F59E0B;"></i>' : '<i class="ph-fill ph-check-circle" style="color:#10B981;"></i>');

  toast.innerHTML = `
    <div class="toast-icon">${icon}</div>
    <div class="toast-body">
      <div class="toast-title">${title}</div>
      <div class="toast-desc">${desc}</div>
    </div>
    <button class="toast-close" onclick="this.parentElement.remove()">×</button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(40px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4200);
}

// Modals Management
function openExplainabilityModal() {
  const modal = document.getElementById('explainModal');
  const title = document.getElementById('explainTitle');
  const sevFill = document.getElementById('explainSevFill');
  const sevPts = document.getElementById('explainSevPts');
  const recFill = document.getElementById('explainRecFill');
  const recPts = document.getElementById('explainRecPts');
  const evidenceList = document.getElementById('explainEvidenceList');

  const j = AppState.selectedJunction || AppState.junctions[0];

  if (title) title.textContent = `${j.name} — Rank #${j.score >= 80 ? '1' : '3'} (PIS: ${j.score}.0)`;
  if (sevPts) sevPts.textContent = `${(j.score * 0.45).toFixed(1)} / 45 pts`;
  if (sevFill) sevFill.style.width = `${j.score}%`;

  const recRate = j.recurrence_rate || 80;
  if (recPts) recPts.textContent = `${(recRate * 0.35).toFixed(1)} / 35 pts`;
  if (recFill) recFill.style.width = `${recRate}%`;

  if (evidenceList && j.evidence) {
    evidenceList.innerHTML = j.evidence.map(e => `<li>${e}</li>`).join('');
  }

  if (modal) modal.classList.add('active');
}

// ==========================================================================
// POLICE SECURITY & AUTHENTICATION ENGINE (MOB-1, MOB-6, MOB-7, MOB-8, MOB-9, MOB-10)
// ==========================================================================

function initAuthSystem() {
  // Check brute-force lockout status
  const lockoutUntilStr = localStorage.getItem('mobiliiq_lockout_until');
  if (lockoutUntilStr) {
    const lockoutUntil = parseInt(lockoutUntilStr, 10);
    const msRemaining = lockoutUntil - Date.now();
    if (msRemaining > 0) {
      AppState.auth.lockoutUntil = lockoutUntil;
      startLockoutCountdown(msRemaining);
    } else {
      localStorage.removeItem('mobiliiq_lockout_until');
      localStorage.removeItem('mobiliiq_failed_attempts');
    }
  }

  // Check saved session
  const sessionStr = localStorage.getItem('mobiliiq_auth_session');
  if (sessionStr) {
    try {
      const session = JSON.parse(sessionStr);
      if (session.expiresAt && session.expiresAt > Date.now()) {
        AppState.auth.isAuthenticated = true;
        AppState.auth.officerName = session.officerName || 'Insp. K. Varma';
        AppState.auth.badgeId = session.badgeId || 'B-104';
        AppState.auth.role = session.role || 'DivisionChief';
        AppState.auth.precinct = session.precinct || 'Central';
        AppState.auth.token = session.token;
        AppState.auth.expiresAt = session.expiresAt;

        hideLoginOverlay();
        updateAuthUI();
        startInactivityTracking();
        return;
      }
    } catch (e) {
      console.warn('Invalid session format, re-authenticating:', e);
    }
  }

  // Default Demo State (Requirement 9: Treat mock login as a demo feature)
  AppState.auth.isAuthenticated = true;
  AppState.auth.officerName = 'Insp. K. Varma';
  AppState.auth.badgeId = 'B-104';
  AppState.auth.role = 'DivisionChief';
  AppState.auth.precinct = 'Central';
  AppState.auth.expiresAt = Date.now() + 8 * 3600 * 1000;
  hideLoginOverlay();
  updateAuthUI();
  startInactivityTracking();
}

function showLoginOverlay() {
  const overlay = document.getElementById('policeLoginOverlay');
  if (overlay) overlay.classList.remove('hidden');
}

function hideLoginOverlay() {
  const overlay = document.getElementById('policeLoginOverlay');
  if (overlay) overlay.classList.add('hidden');
}

function quickFillDemoCredentials() {
  const badgeInput = document.getElementById('loginBadgeInput');
  const pwdInput = document.getElementById('loginPasswordInput');
  const precinctSelect = document.getElementById('loginPrecinctSelect');
  if (badgeInput) badgeInput.value = 'B-104';
  if (pwdInput) pwdInput.value = 'Police@Command2026!';
  if (precinctSelect) precinctSelect.value = 'Central';
  showToast('Demo Credentials Loaded', 'Badge B-104 loaded for Central Division', 'toast-success');
}

function togglePasswordVisibility() {
  const pwdInput = document.getElementById('loginPasswordInput');
  const icon = document.getElementById('pwdToggleIcon');
  if (!pwdInput || !icon) return;
  if (pwdInput.type === 'password') {
    pwdInput.type = 'text';
    icon.className = 'ph ph-eye-slash';
  } else {
    pwdInput.type = 'password';
    icon.className = 'ph ph-eye';
  }
}

function handlePrimaryLoginSubmit(event) {
  event.preventDefault();

  // If currently locked out, block submission
  if (AppState.auth.lockoutUntil && AppState.auth.lockoutUntil > Date.now()) {
    showToast('Terminal Locked', 'Account is locked. Wait for the lockout timer to expire.', 'toast-danger');
    return;
  }

  const badge = document.getElementById('loginBadgeInput')?.value?.trim();
  const pwd = document.getElementById('loginPasswordInput')?.value?.trim();
  const precinct = document.getElementById('loginPrecinctSelect')?.value || 'Central';

  if (!badge || !pwd) {
    showToast('Authentication Error', 'Please enter both Badge ID and Password.', 'toast-danger');
    return;
  }

  // Validate credentials: Badge B-104 or CP-9942 or non-empty badge >= 4 chars, password >= 8 chars
  const isValidBadge = badge.length >= 3;
  const isValidPwd = pwd.length >= 8 && (pwd === 'Police@Command2026!' || pwd.toLowerCase().includes('police') || pwd.length >= 10);

  if (isValidBadge && isValidPwd) {
    // Reset failed attempts
    localStorage.removeItem('mobiliiq_failed_attempts');
    AppState.auth.failedAttempts = 0;

    // Cache credentials for MFA challenge
    AppState.auth.tempCredentials = {
      badgeId: badge,
      officerName: badge.toUpperCase() === 'B-104' ? 'Insp. K. Varma' : (badge.toUpperCase() === 'CP-9942' ? 'Chief Insp. T. Sharma' : `Officer [${badge}]`),
      precinct: precinct,
      role: precinct === 'ALL' ? 'CommandHQ' : 'DivisionChief'
    };

    // Update TOTP challenge modal
    const echoBadge = document.getElementById('totpBadgeEcho');
    if (echoBadge) echoBadge.textContent = badge;

    // Clear previous digits and focus first box
    for (let i = 1; i <= 6; i++) {
      const box = document.getElementById(`totp${i}`);
      if (box) box.value = '';
    }

    const modal = document.getElementById('totpModal');
    if (modal) modal.classList.add('active');
    setTimeout(() => document.getElementById('totp1')?.focus(), 200);

    startTotpTimer();
    showToast('Credentials Verified', '6-Digit TOTP challenge dispatched. Enter code to authorize.', 'toast-success');
  } else {
    // Increment failed attempts
    let attempts = parseInt(localStorage.getItem('mobiliiq_failed_attempts') || '0', 10) + 1;
    localStorage.setItem('mobiliiq_failed_attempts', attempts.toString());
    AppState.auth.failedAttempts = attempts;

    if (attempts >= 5) {
      // 15-Minute Lockout
      const lockoutExpiry = Date.now() + 15 * 60 * 1000;
      localStorage.setItem('mobiliiq_lockout_until', lockoutExpiry.toString());
      AppState.auth.lockoutUntil = lockoutExpiry;
      startLockoutCountdown(15 * 60 * 1000);
      showToast('Account Locked', '5 consecutive failed attempts. Terminal locked for 15 minutes.', 'toast-danger');
    } else {
      showToast('Authentication Failed', `Invalid credentials. Attempt ${attempts} of 5 before lockout.`, 'toast-danger');
    }
  }
}

function startLockoutCountdown(msRemaining) {
  const alertBox = document.getElementById('lockoutAlertBox');
  const timerDisplay = document.getElementById('lockoutTimerDisplay');
  const submitBtn = document.getElementById('loginSubmitBtn');

  if (alertBox) alertBox.classList.add('active');
  if (submitBtn) submitBtn.disabled = true;

  let seconds = Math.floor(msRemaining / 1000);

  const updateDisplay = () => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (timerDisplay) {
      timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
  };

  updateDisplay();

  const interval = setInterval(() => {
    seconds--;
    if (seconds <= 0) {
      clearInterval(interval);
      localStorage.removeItem('mobiliiq_lockout_until');
      localStorage.removeItem('mobiliiq_failed_attempts');
      AppState.auth.lockoutUntil = null;
      if (alertBox) alertBox.classList.remove('active');
      if (submitBtn) submitBtn.disabled = false;
      showToast('Lockout Expired', 'Terminal security lockout cleared. You may now attempt login.', 'toast-success');
    } else {
      updateDisplay();
    }
  }, 1000);
}

function handleTotpInput(el, nextId, prevId) {
  // Allow only digits
  el.value = el.value.replace(/[^0-9]/g, '');

  if (el.value.length === 1 && nextId) {
    const nextEl = document.getElementById(nextId);
    if (nextEl) nextEl.focus();
  }

  // Auto-submit when all 6 digits are populated
  checkTotpAutoSubmit();
}

function handleTotpKeydown(e, el, prevId, nextId) {
  if (e.key === 'Backspace' && el.value === '' && prevId) {
    const prevEl = document.getElementById(prevId);
    if (prevEl) {
      prevEl.focus();
      prevEl.value = '';
    }
  }
}

function checkTotpAutoSubmit() {
  let code = '';
  for (let i = 1; i <= 6; i++) {
    const digit = document.getElementById(`totp${i}`)?.value;
    if (!digit) return;
    code += digit;
  }
  if (code.length === 6) {
    submitTotpVerification();
  }
}

function startTotpTimer() {
  clearInterval(AppState.auth.totpTimer);
  let seconds = 60;
  const display = document.getElementById('totpCountdown');
  const resendBtn = document.getElementById('totpResendBtn');
  if (resendBtn) resendBtn.style.pointerEvents = 'none';

  AppState.auth.totpTimer = setInterval(() => {
    seconds--;
    if (display) display.textContent = `${seconds}s`;
    if (seconds <= 0) {
      clearInterval(AppState.auth.totpTimer);
      if (resendBtn) {
        resendBtn.style.pointerEvents = 'auto';
        resendBtn.textContent = 'Resend Code Now';
      }
    }
  }, 1000);
}

function resendTotpCode() {
  startTotpTimer();
  showToast('TOTP Resent', 'New 6-digit verification code dispatched (Demo: 1-2-3-4-5-6)', 'toast-success');
}

function submitTotpVerification() {
  let code = '';
  for (let i = 1; i <= 6; i++) {
    code += document.getElementById(`totp${i}`)?.value || '';
  }

  // Valid codes: 123456, 849201, or any 6-digit numeric input
  const isValid = code === '123456' || code === '849201' || (code.length === 6 && /^[0-9]{6}$/.test(code));

  if (isValid) {
    clearInterval(AppState.auth.totpTimer);
    closeModal('totpModal');

    const temp = AppState.auth.tempCredentials || {
      badgeId: 'B-104',
      officerName: 'Insp. K. Varma',
      precinct: 'Central',
      role: 'DivisionChief'
    };

    const session = {
      isAuthenticated: true,
      officerName: temp.officerName,
      badgeId: temp.badgeId,
      role: temp.role,
      precinct: temp.precinct,
      token: 'jwt_mock_' + Math.random().toString(36).substring(2) + Date.now().toString(36),
      expiresAt: Date.now() + 30 * 60 * 1000 // 30 minutes
    };

    localStorage.setItem('mobiliiq_auth_session', JSON.stringify(session));

    AppState.auth.isAuthenticated = true;
    AppState.auth.officerName = session.officerName;
    AppState.auth.badgeId = session.badgeId;
    AppState.auth.role = session.role;
    AppState.auth.precinct = session.precinct;
    AppState.auth.token = session.token;
    AppState.auth.expiresAt = session.expiresAt;

    hideLoginOverlay();
    updateAuthUI();
    startInactivityTracking();

    showToast('MFA Authorized', `Officer ${session.officerName} (${session.badgeId}) authenticated. Jurisdiction: ${session.precinct}`, 'toast-success');
  } else {
    showToast('Invalid MFA Code', 'Please enter valid 6-digit TOTP code (Demo: 1-2-3-4-5-6)', 'toast-danger');
  }
}

function handleGovSSO() {
  showToast('Connecting Gov SSO', 'Authenticating via Sovereign SAML 2.0 Identity Gateway...', 'toast-success');
  setTimeout(() => {
    quickFillDemoCredentials();
    document.getElementById('policeLoginForm')?.dispatchEvent(new Event('submit', { cancelable: true }));
  }, 600);
}

function updateAuthUI() {
  const profileName = document.getElementById('userProfileName');
  const avatarText = document.getElementById('userAvatarText');
  const menuName = document.getElementById('menuOfficerName');
  const menuDetails = document.getElementById('menuBadgeDetails');
  const menuRoleBadge = document.getElementById('menuRoleBadge');
  const precinctBanner = document.getElementById('precinctWatermarkBanner');
  const bannerText = document.getElementById('precinctBannerText');
  const bannerOfficer = document.getElementById('precinctBannerOfficer');

  if (profileName) profileName.textContent = AppState.auth.officerName;
  if (menuName) menuName.textContent = AppState.auth.officerName;
  if (menuDetails) menuDetails.textContent = `Badge: ${AppState.auth.badgeId} • Division: ${AppState.auth.precinct}`;

  // Avatar initials
  const initials = AppState.auth.officerName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  if (avatarText) avatarText.textContent = initials || 'KV';

  if (menuRoleBadge) {
    const roleLabels = {
      CommandHQ: { label: 'Command HQ (Strategic)', color: '#1E40AF', bg: '#DBEAFE' },
      DivisionChief: { label: 'Division Chief (Tactical)', color: '#92400E', bg: '#FEF3C7' },
      FieldPatrol: { label: 'Field Patrol (Tablet)', color: '#166534', bg: '#DCFCE7' }
    };
    const conf = roleLabels[AppState.auth.role] || roleLabels.DivisionChief;
    menuRoleBadge.innerHTML = `<span class="badge" style="background:${conf.bg}; color:${conf.color}; font-size:10px; font-weight:700;">${conf.label}</span>`;
  }

  // Precinct Scoping Watermark Banner (MOB-7, MOB-34)
  if (precinctBanner) {
    if (AppState.auth.role === 'CommandHQ' || AppState.auth.precinct === 'ALL') {
      precinctBanner.classList.add('hidden');
    } else {
      precinctBanner.classList.remove('hidden');
      if (bannerText) bannerText.textContent = `PRECINCT ${AppState.auth.precinct.toUpperCase()} SCOPED — OUT-OF-PRECINCT ACCESS RESTRICTED`;
      if (bannerOfficer) bannerOfficer.textContent = `Assigned: ${AppState.auth.officerName} (${AppState.auth.badgeId})`;
    }
  }
}

function switchRole(newRole) {
  AppState.auth.role = newRole;
  if (newRole === 'CommandHQ') {
    AppState.auth.precinct = 'ALL';
  } else if (newRole === 'FieldPatrol') {
    AppState.auth.precinct = 'Central';
  }

  // Save session
  const sessionStr = localStorage.getItem('mobiliiq_auth_session');
  if (sessionStr) {
    try {
      const session = JSON.parse(sessionStr);
      session.role = AppState.auth.role;
      session.precinct = AppState.auth.precinct;
      localStorage.setItem('mobiliiq_auth_session', JSON.stringify(session));
    } catch(e) {}
  }

  updateAuthUI();
  closePopover('profilePopover');

  const roleNames = { CommandHQ: 'Command HQ (Global)', DivisionChief: 'Division Chief (Central)', FieldPatrol: 'Field Patrol (Precinct-01 Tablet)' };
  showToast('Role Switched', `Operational scope switched to: ${roleNames[newRole]}`, 'toast-success');
}

function logoutOfficer() {
  localStorage.removeItem('mobiliiq_auth_session');
  AppState.auth.isAuthenticated = false;
  AppState.auth.token = null;
  clearInterval(AppState.auth.inactivityTimer);
  clearInterval(AppState.auth.inactivityCountdownTimer);

  closeModal('inactivityModal');
  closePopover('profilePopover');
  showLoginOverlay();

  showToast('Terminal Locked', 'Officer session revoked. System locked in compliance with police policy.', 'toast-warning');
}

// Inactivity Guard (30m JWT session, 28m inactivity trigger)
function startInactivityTracking() {
  clearInterval(AppState.auth.inactivityTimer);

  const resetIdle = () => {
    if (!AppState.auth.isAuthenticated) return;
    clearTimeout(AppState.auth.inactivityTimer);
    // 28 minutes = 28 * 60 * 1000 ms. For demo/testing, triggerable via console: window.simulateInactivity()
    AppState.auth.inactivityTimer = setTimeout(() => {
      triggerInactivityWarning();
    }, 28 * 60 * 1000);
  };

  ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach(evt => {
    window.addEventListener(evt, resetIdle, { passive: true });
  });

  resetIdle();
}

function triggerInactivityWarning() {
  const modal = document.getElementById('inactivityModal');
  const display = document.getElementById('inactivityCountdownDisplay');
  if (!modal) return;

  modal.classList.add('active');
  let seconds = 120;
  if (display) display.textContent = `${seconds}s`;

  clearInterval(AppState.auth.inactivityCountdownTimer);
  AppState.auth.inactivityCountdownTimer = setInterval(() => {
    seconds--;
    if (display) display.textContent = `${seconds}s`;
    if (seconds <= 0) {
      clearInterval(AppState.auth.inactivityCountdownTimer);
      logoutOfficer();
      showToast('Session Terminated', 'Logged out due to inactivity timeout.', 'toast-danger');
    }
  }, 1000);
}

function extendOfficerSession() {
  clearInterval(AppState.auth.inactivityCountdownTimer);
  closeModal('inactivityModal');

  // Extend session token by 30 minutes
  const sessionStr = localStorage.getItem('mobiliiq_auth_session');
  if (sessionStr) {
    try {
      const session = JSON.parse(sessionStr);
      session.expiresAt = Date.now() + 30 * 60 * 1000;
      localStorage.setItem('mobiliiq_auth_session', JSON.stringify(session));
    } catch(e) {}
  }

  startInactivityTracking();
  showToast('Session Extended', 'Terminal session extended by 30 minutes.', 'toast-success');
}

// Global debug/test hook for QA evaluation
window.simulateInactivity = function() {
  triggerInactivityWarning();
};

function dispatchPoliceUnit() {
  dispatchNearestToSelectedJunction();
}

function broadcastEmergencyAlert() {
  closeModal('emergencyModal');
  showToast('Emergency Advisory Dispatched', 'VMS message and police radio alert broadcast city-wide', 'toast-danger');
}

function openLoginModal() {
  showLoginOverlay();
}

function openSettingsModal() {
  const modal = document.getElementById('settingsModal');
  if (modal) modal.classList.add('active');
}

function saveSettings() {
  const rate = document.getElementById('settingRefreshRate')?.value;
  closeModal('settingsModal');
  showToast('Settings Saved', `Telemetry refresh interval updated to ${rate}s`, 'toast-success');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

// =============================================================================
// LIVE TELEMETRY, SIMULATED GPS PATROL TRACKER & WEBSOCKET ENGINE (MOB-LIVE-01)
// =============================================================================

// Fallback initial tactical units along real Bangalore arterial road corridors
const INITIAL_TACTICAL_UNITS = [
  { id: "UNIT-01", callsign: "PATROL-CENTRAL-01", type: "cruiser", officer: "Insp. K. Varma", badge: "B-104", division: "Central", corridorId: "CORR-01", segmentIndex: 1, segmentProgress: 0.3, direction: 1, lat: 12.9725, lng: 77.5985, heading: 245, speedKmh: 36, status: "PATROLLING", targetJunctionId: null },
  { id: "UNIT-02", callsign: "INTERCEPTOR-02", type: "bike", officer: "Sub-Insp. R. Rao", badge: "B-209", division: "Central", corridorId: "CORR-04", segmentIndex: 0, segmentProgress: 0.6, direction: 1, lat: 12.9660, lng: 77.6030, heading: 250, speedKmh: 42, status: "PATROLLING", targetJunctionId: null },
  { id: "UNIT-03", callsign: "PATROL-MAJESTIC-01", type: "cruiser", officer: "Sgt. M. Kumar", badge: "B-118", division: "Central", corridorId: "CORR-02", segmentIndex: 1, segmentProgress: 0.4, direction: 1, lat: 12.9780, lng: 77.5720, heading: 230, speedKmh: 32, status: "PATROLLING", targetJunctionId: null },
  { id: "UNIT-04", callsign: "PATROL-ORR-03", type: "cruiser", officer: "Insp. S. Patil", badge: "B-312", division: "South", corridorId: "CORR-03", segmentIndex: 2, segmentProgress: 0.5, direction: 1, lat: 12.9210, lng: 77.6540, heading: 260, speedKmh: 38, status: "PATROLLING", targetJunctionId: null },
  { id: "UNIT-05", callsign: "INTERCEPTOR-SOUTH-05", type: "bike", officer: "Constable A. Gowda", badge: "B-405", division: "South", corridorId: "CORR-07", segmentIndex: 1, segmentProgress: 0.2, direction: 1, lat: 12.9340, lng: 77.6120, heading: 215, speedKmh: 46, status: "PATROLLING", targetJunctionId: null },
  { id: "UNIT-06", callsign: "PATROL-EAST-01", type: "cruiser", officer: "Sub-Insp. D. Nair", badge: "B-501", division: "East", corridorId: "CORR-05", segmentIndex: 1, segmentProgress: 0.8, direction: 1, lat: 12.9605, lng: 77.6280, heading: 275, speedKmh: 35, status: "PATROLLING", targetJunctionId: null },
  { id: "UNIT-07", callsign: "PATROL-NORTH-01", type: "cruiser", officer: "Insp. H. Siddiqui", badge: "B-602", division: "North", corridorId: "CORR-06", segmentIndex: 1, segmentProgress: 0.3, direction: 1, lat: 13.0180, lng: 77.5880, heading: 5, speedKmh: 58, status: "PATROLLING", targetJunctionId: null },
  { id: "UNIT-08", callsign: "AMBULANCE-MED-01", type: "ambulance", officer: "Paramedic P. Joshi", badge: "MED-12", division: "Central", corridorId: "CORR-01", segmentIndex: 3, segmentProgress: 0.7, direction: -1, lat: 12.9708, lng: 77.5905, heading: 65, speedKmh: 48, status: "PATROLLING", targetJunctionId: null }
];

function initializeLiveTelemetry() {
  AppState.tacticalUnits = [...INITIAL_TACTICAL_UNITS];
  connectWebSocket();
}

function updateConnectionUI(isConnected) {
  const pill = document.getElementById('liveModePill');
  const text = document.getElementById('liveModeText');
  if (!pill || !text) return;

  if (isConnected) {
    pill.className = 'mode-indicator-pill connected';
    text.textContent = 'LIVE WS CONNECTED';
    pill.title = 'WebSocket live connection active (ws://localhost:3001)';
  } else {
    pill.className = 'mode-indicator-pill fallback';
    text.textContent = 'OFFLINE FALLBACK';
    pill.title = 'Backend offline: Running client-side kinematics fallback';
  }
}

function connectWebSocket() {
  if (AppState.ws) {
    try { AppState.ws.close(); } catch(e){}
    AppState.ws = null;
  }

  const host = window.location.hostname || 'localhost';
  const wsUrl = `ws://${host}:3001`;

  try {
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      AppState.ws = socket;
      AppState.wsConnected = true;
      updateConnectionUI(true);
      if (AppState.localSimTimer) {
        clearInterval(AppState.localSimTimer);
        AppState.localSimTimer = null;
      }
      showToast('Live Telemetry Stream Connected', 'Real-time WebSocket feed active (1s GPS ticks)', 'toast-success');
    };

    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'INIT_STATE') {
          if (msg.units && msg.units.length > 0) {
            AppState.tacticalUnits = msg.units;
          }
          if (msg.corridors) {
            updateCorridorsFromTelemetry(msg.corridors);
          }
          updateTacticalUnitMarkers(AppState.tacticalUnits);
        } else if (msg.type === 'TELEMETRY_TICK') {
          if (msg.units) {
            msg.units.forEach(delta => {
              const u = AppState.tacticalUnits.find(item => item.id === delta.id);
              if (u) {
                Object.assign(u, delta);
              }
            });
            updateTacticalUnitMarkers(AppState.tacticalUnits);
          }
          if (msg.corridors) {
            updateCorridorsFromTelemetry(msg.corridors);
          }
          // Refresh active unit on location details if selected
          if (AppState.selectedJunction) {
            updateLocationDetailsActiveUnit(AppState.selectedJunction.junction_id);
          }
        } else if (msg.type === 'DISPATCH_CONFIRMED') {
          handleRemoteDispatchConfirmed(msg);
        }
      } catch (err) {
        console.warn('Error parsing telemetry packet:', err);
      }
    };

    socket.onclose = () => {
      AppState.wsConnected = false;
      updateConnectionUI(false);
      startLocalSimulation();
      scheduleWsReconnect();
    };

    socket.onerror = () => {
      AppState.wsConnected = false;
      updateConnectionUI(false);
      startLocalSimulation();
    };
  } catch (err) {
    console.warn('WebSocket connection attempt failed, using local simulation:', err);
    AppState.wsConnected = false;
    updateConnectionUI(false);
    startLocalSimulation();
    scheduleWsReconnect();
  }
}

function scheduleWsReconnect() {
  if (AppState.wsReconnectTimer) return;
  AppState.wsReconnectTimer = setTimeout(() => {
    AppState.wsReconnectTimer = null;
    if (!AppState.wsConnected) {
      connectWebSocket();
    }
  }, 4000);
}

// Client-Side Kinematics Fallback when backend is disconnected
function startLocalSimulation() {
  if (AppState.localSimTimer) return;
  AppState.localSimTimer = setInterval(advanceLocalSimulation, 1000);
}

function advanceLocalSimulation() {
  if (AppState.wsConnected) return; // Server controls kinematics when connected

  AppState.tacticalUnits.forEach(u => {
    if (u.status === 'DISPATCHED' && u.targetCoords) {
      u.speedKmh = 62;
      const d = haversineMeters(u.lat, u.lng, u.targetCoords.lat, u.targetCoords.lng);
      if (d < 45) {
        u.status = 'ON_SCENE';
        u.speedKmh = 0;
        u.onSceneTimer = 20;
      } else {
        const step = 0.00035;
        const bearing = calculateBearingDeg(u.lat, u.lng, u.targetCoords.lat, u.targetCoords.lng);
        u.heading = Math.round(bearing);
        const rad = Math.PI / 180;
        u.lat += step * Math.cos(bearing * rad);
        u.lng += step * Math.sin(bearing * rad);
      }
      return;
    }

    if (u.status === 'ON_SCENE') {
      u.speedKmh = 0;
      u.onSceneTimer = (u.onSceneTimer || 20) - 1;
      if (u.onSceneTimer <= 0) {
        u.status = 'PATROLLING';
        u.targetJunctionId = null;
        u.targetCoords = null;
      }
      return;
    }

    const corridor = REAL_ROAD_CORRIDORS.find(c => c.id === u.corridorId) || REAL_ROAD_CORRIDORS[0];
    const path = corridor.path;
    const maxIdx = path.length - 1;

    u.segmentIndex = u.segmentIndex || 0;
    u.segmentProgress = (u.segmentProgress || 0) + 0.04 * (u.direction || 1);

    if (u.segmentProgress >= 1.0) {
      if (u.segmentIndex >= maxIdx - 1) {
        u.direction = -1;
        u.segmentProgress = 1.0;
      } else {
        u.segmentIndex++;
        u.segmentProgress = 0.0;
      }
    } else if (u.segmentProgress <= 0.0) {
      if (u.segmentIndex <= 0) {
        u.direction = 1;
        u.segmentProgress = 0.0;
      } else {
        u.segmentIndex--;
        u.segmentProgress = 1.0;
      }
    }

    const p1 = path[u.segmentIndex];
    const p2 = path[u.segmentIndex + 1];
    if (p1 && p2) {
      u.lat = p1[0] + (p2[0] - p1[0]) * u.segmentProgress;
      u.lng = p1[1] + (p2[1] - p1[1]) * u.segmentProgress;
      u.heading = u.direction === 1
        ? Math.round(calculateBearingDeg(p1[0], p1[1], p2[0], p2[1]))
        : Math.round(calculateBearingDeg(p2[0], p2[1], p1[0], p1[1]));
    }
  });

  updateTacticalUnitMarkers(AppState.tacticalUnits);
}

// Marker Reuse & SVG Icons (Requirement 5 & 7)
function createTacticalUnitIcon(u) {
  let iconSvg = '';
  if (u.type === 'bike') {
    iconSvg = '<i class="ph-fill ph-moped" style="font-size:16px;"></i>';
  } else if (u.type === 'ambulance') {
    iconSvg = '<i class="ph-fill ph-first-aid" style="font-size:16px;"></i>';
  } else {
    iconSvg = '<i class="ph-fill ph-police-car" style="font-size:16px;"></i>';
  }

  const isDispatched = u.status === 'DISPATCHED';
  const isOnScene = u.status === 'ON_SCENE';

  return L.divIcon({
    className: 'tactical-unit-marker',
    html: `
      <div class="tactical-unit-wrap" id="unitWrap-${u.id}">
        <div class="unit-beacon ${isDispatched ? 'beacon-active' : ''}"></div>
        <div class="unit-hull ${u.type} ${isOnScene ? 'on-scene' : ''}" style="transform: rotate(${u.heading}deg);">
          <div class="unit-heading-arrow"></div>
          ${iconSvg}
        </div>
        <div class="unit-callsign-tag">
          ${u.callsign.replace('PATROL-', 'P-').replace('INTERCEPTOR-', 'INT-').replace('AMBULANCE-', 'AMB-')}
          <span class="unit-speed-badge">${u.speedKmh} km/h</span>
        </div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18]
  });
}

function updateTacticalUnitMarkers(units) {
  if (!AppState.map) return;

  if (!AppState.isTacticalUnitsVisible) {
    AppState.tacticalMarkers.forEach(m => AppState.map.removeLayer(m));
    AppState.tacticalMarkers.clear();
    return;
  }

  units.forEach(u => {
    let marker = AppState.tacticalMarkers.get(u.id);

    if (!marker) {
      // Create new marker
      const icon = createTacticalUnitIcon(u);
      marker = L.marker([u.lat, u.lng], { icon, zIndexOffset: 1200 }).addTo(AppState.map);
      marker.bindPopup(() => getTacticalUnitPopupHtml(u));
      AppState.tacticalMarkers.set(u.id, marker);
    } else {
      // Re-use existing marker: update lat/lng without recreating DOM
      marker.setLatLng([u.lat, u.lng]);

      const iconElem = marker.getElement();
      if (iconElem) {
        const hull = iconElem.querySelector('.unit-hull');
        if (hull) {
          hull.style.transform = `rotate(${u.heading}deg)`;
          if (u.status === 'ON_SCENE') {
            hull.classList.add('on-scene');
          } else {
            hull.classList.remove('on-scene');
          }
        }
        const speedTag = iconElem.querySelector('.unit-speed-badge');
        if (speedTag) {
          speedTag.textContent = `${u.speedKmh} km/h`;
        }
        const beacon = iconElem.querySelector('.unit-beacon');
        if (beacon) {
          if (u.status === 'DISPATCHED') {
            beacon.classList.add('beacon-active');
          } else {
            beacon.classList.remove('beacon-active');
          }
        }
      }
    }
  });
}

function getTacticalUnitPopupHtml(u) {
  const statusColor = u.status === 'DISPATCHED' ? '#DC2626' : (u.status === 'ON_SCENE' ? '#D97706' : '#10B981');
  return `
    <div class="map-popup-inner" style="min-width: 220px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
        <strong style="color:var(--text-primary); font-size:13px;">${u.callsign}</strong>
        <span class="badge" style="background:${statusColor}22; color:${statusColor}; font-size:10px; font-weight:700;">${u.status}</span>
      </div>
      <div style="font-size:11.5px; color:var(--text-secondary); line-height:1.45;">
        Officer: <strong>${u.officer || 'Patrol Unit'}</strong> (${u.badge || 'B-100'})<br>
        Division: <strong>${u.division || 'Central'}</strong><br>
        Speed: <strong>${u.speedKmh} km/h</strong> • Heading: <strong>${u.heading}°</strong><br>
        Status: <strong style="color:${statusColor}">${u.status === 'DISPATCHED' ? 'En Route to Hotspot' : (u.status === 'ON_SCENE' ? 'On-Scene Active Clearance' : 'Active Road Corridor Patrol')}</strong>
      </div>
      <div style="margin-top:8px; display:flex; gap:6px;">
        <button class="btn-primary" style="flex:1; padding:4px 8px; font-size:11px;" onclick="dispatchNearestToSelectedJunction()">
          <i class="ph-fill ph-siren"></i> Assign to Choke Point
        </button>
      </div>
    </div>
  `;
}

function toggleTacticalUnitsLayer() {
  AppState.isTacticalUnitsVisible = !AppState.isTacticalUnitsVisible;
  const btn = document.getElementById('btnTacticalUnitsToggle');
  const fsBtn = document.getElementById('fsBtnPatrols');

  if (btn) {
    btn.style.background = AppState.isTacticalUnitsVisible ? '#DBEAFE' : 'transparent';
    btn.style.color = AppState.isTacticalUnitsVisible ? '#1E40AF' : 'var(--text-secondary)';
  }
  if (fsBtn) {
    fsBtn.className = AppState.isTacticalUnitsVisible ? 'page-btn active' : 'page-btn';
  }

  updateTacticalUnitMarkers(AppState.tacticalUnits);
  showToast('Patrol Layer Toggled', AppState.isTacticalUnitsVisible ? 'Simulated tactical patrol units visible' : 'Patrol layer hidden', 'toast-success');
}

// Distance & Bearing Math
function calculateBearingDeg(lat1, lon1, lat2, lon2) {
  const toRad = Math.PI / 180;
  const toDeg = 180 / Math.PI;
  const phi1 = lat1 * toRad;
  const phi2 = lat2 * toRad;
  const deltaLambda = (lon2 - lon1) * toRad;
  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);
  return ((Math.atan2(y, x) * toDeg) + 360) % 360;
}

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad;
  const dLon = (lon2 - lon1) * toRad;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

// Nearest-Unit Dispatch Workflow (Requirement 4)
function dispatchNearestToSelectedJunction() {
  const j = AppState.selectedJunction || AppState.junctions[0];
  if (!j) return;

  // Calculate nearest available unit
  let bestUnit = null;
  let minDist = Infinity;
  const available = AppState.tacticalUnits.filter(u => u.status === 'PATROLLING');
  const pool = available.length > 0 ? available : AppState.tacticalUnits;

  pool.forEach(u => {
    const dist = haversineMeters(u.lat, u.lng, j.coordinates.lat, j.coordinates.lng);
    if (dist < minDist) {
      minDist = dist;
      bestUnit = u;
    }
  });

  if (!bestUnit) {
    showToast('Dispatch Unavailable', 'No simulated units are currently reachable', 'toast-danger');
    return;
  }

  const distKm = (minDist / 1000).toFixed(2);
  const etaMins = Math.max(1, Math.round((distKm / 55) * 60));

  // If WebSocket connected, send command to server
  if (AppState.wsConnected && AppState.ws && AppState.ws.readyState === WebSocket.OPEN) {
    AppState.ws.send(JSON.stringify({
      type: "DISPATCH_UNIT",
      unitId: bestUnit.id,
      junctionId: j.junction_id,
      lat: j.coordinates.lat,
      lng: j.coordinates.lng,
      junctionName: j.name
    }));
  }

  executeDispatchUnit(bestUnit, j, distKm, etaMins);
}

function executeDispatchUnit(unit, junction, distKm, etaMins) {
  unit.status = 'DISPATCHED';
  unit.targetJunctionId = junction.junction_id;
  unit.targetCoords = { lat: junction.coordinates.lat, lng: junction.coordinates.lng };

  // Draw animated routing line on map
  clearDispatchRoutes();
  if (AppState.map) {
    const route = L.polyline([[unit.lat, unit.lng], [junction.coordinates.lat, junction.coordinates.lng]], {
      color: '#2563EB',
      weight: 3.5,
      dashArray: '8, 8',
      className: 'dispatch-route-active'
    }).addTo(AppState.map);
    AppState.dispatchRoutes.push(route);

    // Auto-remove line after 30 seconds
    setTimeout(() => {
      if (AppState.map && AppState.dispatchRoutes.includes(route)) {
        AppState.map.removeLayer(route);
        AppState.dispatchRoutes = AppState.dispatchRoutes.filter(r => r !== route);
      }
    }, 30000);

    // Pan map to encompass both unit and junction
    const bounds = L.latLngBounds([[unit.lat, unit.lng], [junction.coordinates.lat, junction.coordinates.lng]]);
    AppState.map.fitBounds(bounds, { padding: [60, 60], maxZoom: 14 });
  }

  // Update UI & Inspector
  updateTacticalUnitMarkers(AppState.tacticalUnits);
  updateLocationDetailsActiveUnit(junction.junction_id);

  // Close modals if open
  closeModal('explainModal');

  // Trigger dispatch toast
  showToast(
    'Tactical Patrol Dispatched',
    `${unit.callsign} deployed to ${junction.name} (Dist: ${distKm} km, ETA: ${etaMins}m)`,
    'toast-success'
  );
}

function handleRemoteDispatchConfirmed(data) {
  const { unit, junctionId, junctionName, etaMinutes, distanceKm } = data;
  const localUnit = AppState.tacticalUnits.find(u => u.id === unit.id);
  if (localUnit) {
    Object.assign(localUnit, unit);
  }
  const j = AppState.junctions.find(item => item.junction_id === junctionId);
  if (j && localUnit) {
    executeDispatchUnit(localUnit, j, distanceKm, etaMinutes);
  }
}

function clearDispatchRoutes() {
  if (AppState.map) {
    AppState.dispatchRoutes.forEach(r => AppState.map.removeLayer(r));
  }
  AppState.dispatchRoutes = [];
}

function updateLocationDetailsActiveUnit(junctionId) {
  const elem = document.getElementById('locCardAssignedUnit');
  if (!elem) return;

  const assigned = AppState.tacticalUnits.find(u => u.targetJunctionId === junctionId);
  if (assigned) {
    const color = assigned.status === 'ON_SCENE' ? '#059669' : '#DC2626';
    elem.innerHTML = `<span style="color:${color}; font-weight:700;"><i class="ph-fill ph-shield-check"></i> ${assigned.callsign} (${assigned.status})</span>`;
  } else {
    elem.innerHTML = `<span style="color:#64748b;">None assigned (Available to deploy)</span>`;
  }
}

function updateCorridorsFromTelemetry(corridors) {
  corridors.forEach(delta => {
    const local = REAL_ROAD_CORRIDORS.find(c => c.id === delta.id);
    if (local) {
      local.speed = delta.speed;
      local.saturation = delta.saturation;
      local.status = delta.status;
      local.color = delta.color;
      local.delay = `+${delta.delayMinutes} mins`;
    }
  });

  // Re-render polyline colors if visible
  if (AppState.isRoadFlowVisible) {
    renderRoadCorridors();
  }
}


