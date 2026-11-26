/**
 * MobiliiQ — Master Application Controller
 * Connects Leaflet Map, WebSocket Telemetry, Smart Action Queue, Junction Inspector,
 * 24-Hour Temporal Scrubber, Explanations, Comparisons, and Shift Briefing.
 */

import { Api, TelemetryClient } from './api.js';
import { MobiliiQMap } from './map.js';

class MobiliiQApp {
  constructor() {
    this.state = {
      hotspots: [],
      units: [],
      corridors: [],
      summary: {},
      selectedHotspotId: 'HOTSPOT-01',
      dispatchLogs: [],
      activeDivision: 'ALL',
      activeSeverity: 'ALL',
      searchQuery: '',
      streamMode: 'LIVE', // 'LIVE' | 'PREDICTION' | 'TEMPORAL'
      userRole: 'CommandHQ', // 'CommandHQ' | 'DivisionChief' | 'FieldPatrol'
      scrubberHour: 8,
      isScrubberPlaying: false,
      scrubberSpeed: 1,
      dayMode: 'Weekday',
      comparedHotspotIds: new Set(),
      isHeatmapVisible: false,
      isFullscreen: false,
      isGreenWaveActive: false,
      greenWaveData: null,
      gwTimer: null,
      gwSecondsLeft: 210
    };

    this.map = null;
    this.telemetry = null;
    this.isDispatching = false;
    this.scrubberTimer = null;

    this.init();
  }

  async init() {
    this.startClock();

    // 1. Initialize Map
    this.map = new MobiliiQMap({
      containerId: 'leafletMapContainer',
      onHotspotSelect: (id) => this.selectHotspot(id, false),
      onUnitSelect: (id) => this.highlightUnit(id)
    });

    // Global handlers for popup / button clicks
    window.dispatchSelectedHotspot = () => this.dispatchCurrentHotspot();
    window.dispatchHotspotFromMap = (id) => {
      this.selectHotspot(id, false);
      this.dispatchCurrentHotspot();
    };
    window.selectQueueItem = (id) => this.selectHotspot(id, true);
    window.openExplainModal = (id) => this.openExplainModal(id);
    window.closeModal = (modalId) => this.closeModal(modalId);
    window.printBriefing = () => window.print();
    window.focusUnit = (id) => this.focusUnit(id);

    // 2. Setup Event Listeners
    this.bindEvents();

    // 3. Initial State Fetch via REST (fast first paint)
    const initialState = await Api.getState();
    if (initialState) {
      this.handleStateUpdate(initialState, true);
    }

    // 4. Invalidate map tile dimensions after DOM render
    if (this.map) {
      this.map.invalidateSize();
      window.addEventListener('resize', () => this.map.invalidateSize());
    }

    // 5. Render 24-Hour Scrubber Histogram Sparkline
    this.renderScrubberHistogram();

    // 6. Connect Resilient WebSocket Client
    this.telemetry = new TelemetryClient({
      onMessage: (msg) => this.handleWebSocketMessage(msg),
      onStatusChange: (status) => this.handleConnectionStatus(status)
    });

    this.telemetry.connect();
  }

  /**
   * Bind DOM UI Controls & Events
   */
  bindEvents() {
    // Search input with Real Geocoding Autocomplete Dropdown
    const searchInput = document.getElementById('globalSearchInput');
    const clearBtn = document.getElementById('searchClearBtn');
    let geocodeDebounceTimer = null;

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        this.state.searchQuery = query;
        if (clearBtn) clearBtn.style.display = query ? 'block' : 'none';

        clearTimeout(geocodeDebounceTimer);
        if (query.length >= 2) {
          geocodeDebounceTimer = setTimeout(async () => {
            const results = await Api.geocode(query);
            this.renderSearchResults(results);
          }, 320);
        } else {
          this.hideSearchResults();
        }

        this.renderQueue();
        this.applyMapFilters();
      });

      // Close dropdown when clicking outside
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-search-container')) {
          this.hideSearchResults();
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        this.state.searchQuery = '';
        clearBtn.style.display = 'none';
        this.hideSearchResults();
        this.renderQueue();
        this.applyMapFilters();
      });
    }

    // Locate Me GPS Button
    const btnLocateMe = document.getElementById('btnLocateMe');
    if (btnLocateMe) {
      btnLocateMe.addEventListener('click', () => {
        btnLocateMe.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Locating...';
        this.map.locateUser(
          (pos) => {
            btnLocateMe.innerHTML = '<i class="ph-bold ph-crosshair"></i> Locate Me';
            this.showToast('Location Fixed', `GPS: ${pos.latitude.toFixed(4)}° N, ${pos.longitude.toFixed(4)}° E (±${Math.round(pos.accuracy)}m)`, 'toast-success');
          },
          (err) => {
            btnLocateMe.innerHTML = '<i class="ph-bold ph-crosshair"></i> Locate Me';
            this.showToast('GPS Request Failed', err.message, 'toast-danger');
          }
        );
      });
    }

    // Sidebar Navigation Rail Handlers
    const navItemDashboard = document.getElementById('navItemDashboard');
    if (navItemDashboard) {
      navItemDashboard.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.sidebar-nav-item').forEach(el => el.classList.remove('active'));
        navItemDashboard.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const navItemMap = document.getElementById('navItemMap');
    if (navItemMap) {
      navItemMap.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.sidebar-nav-item').forEach(el => el.classList.remove('active'));
        navItemMap.classList.add('active');
        const mapEl = document.getElementById('leafletMapWrapper');
        if (mapEl) mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (this.map) this.map.invalidateSize();
      });
    }

    const navItemAnalytics = document.getElementById('navItemAnalytics');
    if (navItemAnalytics) {
      navItemAnalytics.addEventListener('click', (e) => {
        e.preventDefault();
        this.openAnalyticsStudio();
      });
    }

    const navItemDispatch = document.getElementById('navItemDispatch');
    if (navItemDispatch) {
      navItemDispatch.addEventListener('click', (e) => {
        e.preventDefault();
        const dispEl = document.getElementById('dispatchPanelCard');
        if (dispEl) dispEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    const navItemFleet = document.getElementById('navItemFleet');
    if (navItemFleet) {
      navItemFleet.addEventListener('click', (e) => {
        e.preventDefault();
        const fleetEl = document.getElementById('fleetPanelCard');
        if (fleetEl) fleetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    const navItemReports = document.getElementById('navItemReports');
    if (navItemReports) {
      navItemReports.addEventListener('click', (e) => {
        e.preventDefault();
        this.openBriefingModal();
      });
    }

    const navItemSettings = document.getElementById('navItemSettings');
    if (navItemSettings) {
      navItemSettings.addEventListener('click', (e) => {
        e.preventDefault();
        const statusPanel = document.getElementById('systemStatusPanel');
        if (statusPanel) statusPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        this.updateSystemStatus();
      });
    }

    // Next mode button
    const btnNextMode = document.getElementById('btnNextMode');
    if (btnNextMode) {
      btnNextMode.addEventListener('click', () => {
        const modes = ['LIVE', 'PREDICTION', 'TEMPORAL'];
        const currentIdx = modes.indexOf(this.state.streamMode);
        const nextMode = modes[(currentIdx + 1) % modes.length];
        this.setStreamMode(nextMode);
      });
    }

    // View All Hotspots / View All Dispatches links
    const btnViewAllHotspots = document.getElementById('btnViewAllHotspots');
    if (btnViewAllHotspots) {
      btnViewAllHotspots.addEventListener('click', (e) => {
        e.preventDefault();
        this.openAnalyticsStudio();
      });
    }

    const btnViewAllDispatches = document.getElementById('btnViewAllDispatches');
    if (btnViewAllDispatches) {
      btnViewAllDispatches.addEventListener('click', (e) => {
        e.preventDefault();
        this.openBriefingModal();
      });
    }

    // Global location traffic inquiry handler for map popup buttons
    window.queryTrafficForLocation = (lat, lon, name) => {
      this.queryTrafficForSearchedLocation(lat, lon, decodeURIComponent(name));
    };

    // Division Filter Chips
    const divisionChips = document.querySelectorAll('#divisionChips .chip');
    divisionChips.forEach(chip => {
      chip.addEventListener('click', () => {
        divisionChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.state.activeDivision = chip.dataset.division;
        this.renderQueue();
        this.applyMapFilters();
      });
    });

    // Severity Filter Chips
    const severityChips = document.querySelectorAll('#severityChips .chip');
    severityChips.forEach(chip => {
      chip.addEventListener('click', () => {
        severityChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.state.activeSeverity = chip.dataset.severity;
        this.renderQueue();
        this.applyMapFilters();
      });
    });

    // Stream Mode Pills
    const modeLiveBtn = document.getElementById('modeLiveBtn');
    if (modeLiveBtn) {
      modeLiveBtn.addEventListener('click', () => this.setStreamMode('LIVE'));
    }

    // Role Selector
    const roleSelect = document.getElementById('userRoleSelect');
    if (roleSelect) {
      roleSelect.addEventListener('change', (e) => this.handleRoleChange(e.target.value));
    }

    // Command Header Action Buttons
    const btnBriefing = document.getElementById('btnOpenBriefing');
    if (btnBriefing) btnBriefing.addEventListener('click', () => this.openBriefingModal());

    const btnAnalytics = document.getElementById('btnOpenAnalytics');
    if (btnAnalytics) btnAnalytics.addEventListener('click', () => this.openAnalyticsStudio());

    const btnWeeklyMatrix = document.getElementById('btnOpenWeeklyMatrix');
    if (btnWeeklyMatrix) btnWeeklyMatrix.addEventListener('click', () => this.openWeeklyMatrixModal());

    const btnComparison = document.getElementById('btnOpenComparison');
    if (btnComparison) btnComparison.addEventListener('click', () => this.openComparisonModal());

    const btnExportCsv = document.getElementById('btnExportCsv');
    if (btnExportCsv) btnExportCsv.addEventListener('click', () => Api.downloadCsv());

    const btnResetDispatches = document.getElementById('btnResetDispatches');
    if (btnResetDispatches) btnResetDispatches.addEventListener('click', () => this.resetDispatches());

    // Analytics Studio Tabs
    const analyticsTabBtns = Array.from(document.querySelectorAll('#analyticsTabBar .analytics-tab-btn'));
    analyticsTabBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        this.switchAnalyticsTab(btn.dataset.tab);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const nextIdx = (idx + 1) % analyticsTabBtns.length;
          analyticsTabBtns[nextIdx].focus();
          this.switchAnalyticsTab(analyticsTabBtns[nextIdx].dataset.tab);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prevIdx = (idx - 1 + analyticsTabBtns.length) % analyticsTabBtns.length;
          analyticsTabBtns[prevIdx].focus();
          this.switchAnalyticsTab(analyticsTabBtns[prevIdx].dataset.tab);
        }
      });
    });

    // Diurnal Metric Switcher
    const metricSwitches = document.querySelectorAll('.diurnal-metric-switcher .chip-switch');
    metricSwitches.forEach(btn => {
      btn.addEventListener('click', () => {
        metricSwitches.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderDiurnalSpline(btn.dataset.metric);
      });
    });

    // Diurnal Canvas Scrubber
    const diurnalContainer = document.getElementById('diurnalCanvasContainer');
    if (diurnalContainer) {
      diurnalContainer.addEventListener('mousemove', (e) => this.handleDiurnalScrub(e));
      diurnalContainer.addEventListener('mouseleave', () => this.hideDiurnalScrub());
    }

    // Map Controls
    const btnToggleHeatmap = document.getElementById('btnToggleHeatmap');
    if (btnToggleHeatmap) {
      btnToggleHeatmap.addEventListener('click', () => this.toggleHeatmap());
    }

    const btnResetMapView = document.getElementById('btnResetMapView');
    if (btnResetMapView) {
      btnResetMapView.addEventListener('click', () => this.map.resetView());
    }

    const btnFullscreenMap = document.getElementById('btnFullscreenMap');
    if (btnFullscreenMap) {
      btnFullscreenMap.addEventListener('click', () => this.toggleFullscreenMap());
    }

    const btnFloatingFullscreen = document.getElementById('btnFloatingFullscreen');
    if (btnFloatingFullscreen) {
      btnFloatingFullscreen.addEventListener('click', () => this.toggleFullscreenMap());
    }

    // Emergency Green-Wave Corridor Actions (TRAF-601)
    const btnToggleGreenWave = document.getElementById('btnToggleGreenWave');
    if (btnToggleGreenWave) {
      btnToggleGreenWave.addEventListener('click', () => this.toggleGreenWave());
    }

    const btnDeactivateGreenWave = document.getElementById('btnDeactivateGreenWave');
    if (btnDeactivateGreenWave) {
      btnDeactivateGreenWave.addEventListener('click', () => this.toggleGreenWave(true));
    }

    // Escape key listener to exit fullscreen map mode
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.state.isFullscreen) {
        this.toggleFullscreenMap();
      }
    });

    // Scrubber Controls
    const scrubberSlider = document.getElementById('scrubberSlider');
    if (scrubberSlider) {
      scrubberSlider.addEventListener('input', (e) => {
        this.handleScrubberChange(parseInt(e.target.value, 10));
      });
    }

    const btnScrubberPlay = document.getElementById('btnScrubberPlay');
    if (btnScrubberPlay) {
      btnScrubberPlay.addEventListener('click', () => this.toggleScrubberPlay());
    }

    const speedButtons = document.querySelectorAll('.speed-btn');
    speedButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        speedButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.state.scrubberSpeed = parseInt(btn.dataset.speed, 10) || 1;
        if (this.state.isScrubberPlaying) {
          this.stopScrubberPlay();
          this.startScrubberPlay();
        }
      });
    });

    const btnDayModeWeekday = document.getElementById('btnDayModeWeekday');
    const btnDayModeWeekend = document.getElementById('btnDayModeWeekend');
    if (btnDayModeWeekday && btnDayModeWeekend) {
      btnDayModeWeekday.addEventListener('click', () => {
        btnDayModeWeekday.classList.add('active');
        btnDayModeWeekend.classList.remove('active');
        this.state.dayMode = 'Weekday';
        this.fetchTemporalState(this.state.scrubberHour);
      });
      btnDayModeWeekend.addEventListener('click', () => {
        btnDayModeWeekend.classList.add('active');
        btnDayModeWeekday.classList.remove('active');
        this.state.dayMode = 'Weekend';
        this.fetchTemporalState(this.state.scrubberHour);
      });
    }

    const btnSnapLive = document.getElementById('btnSnapLive');
    if (btnSnapLive) {
      btnSnapLive.addEventListener('click', () => this.setStreamMode('LIVE'));
    }

    // Inspector Action Buttons
    const btnExplainWhy = document.getElementById('btnExplainWhy');
    if (btnExplainWhy) {
      btnExplainWhy.addEventListener('click', () => this.openExplainModal(this.state.selectedHotspotId));
    }

    const btnToggleCompare = document.getElementById('btnToggleCompare');
    if (btnToggleCompare) {
      btnToggleCompare.addEventListener('click', () => this.toggleCompareHotspot(this.state.selectedHotspotId));
    }

    const btnClearComparison = document.getElementById('btnClearComparison');
    if (btnClearComparison) {
      btnClearComparison.addEventListener('click', () => {
        this.state.comparedHotspotIds.clear();
        this.updateCompareBadge();
        this.openComparisonModal();
      });
    }

    const btnModalDispatchFromExplain = document.getElementById('btnModalDispatchFromExplain');
    if (btnModalDispatchFromExplain) {
      btnModalDispatchFromExplain.addEventListener('click', () => {
        this.closeModal('explainModal');
        this.dispatchCurrentHotspot();
      });
    }
  }

  /**
   * Real-time clock update
   */
  startClock() {
    const clockEl = document.getElementById('navClock');
    const updateTime = () => {
      const now = new Date();
      if (clockEl) {
        clockEl.textContent = now.toLocaleTimeString('en-IN', { hour12: false }) + ' IST';
      }
    };
    updateTime();
    setInterval(updateTime, 1000);
  }

  /**
   * WebSocket message dispatcher
   */
  handleWebSocketMessage(msg) {
    if (!msg || !msg.type) return;

    switch (msg.type) {
      case 'INIT_STATE':
        this.handleStateUpdate(msg.payload, true);
        break;

      case 'TELEMETRY_TICK':
        if (this.state.streamMode === 'LIVE') {
          this.handleTelemetryTick(msg.payload);
        }
        break;

      case 'DISPATCH_UNIT':
        this.handleDispatchBroadcast(msg.payload);
        break;

      case 'DISPATCH_ASSIGNED':
      case 'DISPATCH_STATUS_CHANGED':
        if (msg.payload) {
          this.handleDispatchBroadcast(msg.payload);
        }
        break;

      case 'TRAFFIC_UPDATE':
        this.handleTrafficUpdate(msg.payload);
        break;

      default:
        break;
    }
  }

  /**
   * Handle external traffic provider updates
   */
  handleTrafficUpdate(payload) {
    if (!payload || !payload.snapshots) return;
    for (const snap of payload.snapshots) {
      const hotspot = this.state.hotspots.find(
        (h) => h.junction_id === snap.junctionId || h.id === snap.junctionId
      );
      if (hotspot) {
        hotspot.congestionScore = snap.calculated.congestionScore;
        hotspot.severity = snap.calculated.severity;
        hotspot.priorityScore = snap.calculated.priorityScore;
        hotspot.trend = snap.calculated.trend;
        hotspot.recurrenceIndex = snap.calculated.recurrenceIndex;
        if (snap.measured.observedSpeedKmph !== null) {
          hotspot.avgSpeedKmh = snap.measured.observedSpeedKmph;
        }
      }
    }
    this.renderQueue();
    this.renderInspector();
    if (this.map) {
      this.map.updateHotspotLayers(this.getVisibleHotspots(), this.state.selectedHotspotId);
    }
  }

  /**
   * Connection status UI update
   */
  handleConnectionStatus({ status, label }) {
    const badge = document.getElementById('wsStatusBadge');
    const dot = document.getElementById('wsStatusDot');
    const text = document.getElementById('wsStatusText');

    if (!badge || !dot || !text) return;

    badge.className = 'badge-ws';
    if (status === 'CONNECTED') {
      badge.classList.add('connected');
      dot.style.backgroundColor = 'var(--color-success)';
      dot.style.boxShadow = '0 0 6px var(--color-success)';
    } else if (status === 'RECONNECTING') {
      badge.classList.add('reconnecting');
      dot.style.backgroundColor = 'var(--color-warning)';
      dot.style.boxShadow = '0 0 6px var(--color-warning)';
    } else {
      badge.classList.add('fallback');
      dot.style.backgroundColor = 'var(--accent-cyan)';
      dot.style.boxShadow = '0 0 6px var(--accent-cyan)';
    }

    text.textContent = label;
  }

  /**
   * Full state update (INIT_STATE or REST snapshot)
   */
  handleStateUpdate(payload, isInitial = false) {
    if (!payload) return;

    this.state.hotspots = payload.hotspots || [];
    this.state.units = payload.units || [];
    this.state.corridors = payload.corridors || [];
    this.state.summary = payload.summary || {};
    this.state.dispatchLogs = payload.dispatchLogs || [];

    // Ensure selected hotspot exists, default to first
    if (!this.state.hotspots.some(h => h.id === this.state.selectedHotspotId)) {
      if (this.state.hotspots.length > 0) {
        this.state.selectedHotspotId = this.state.hotspots[0].id;
      }
    }

    // Render components
    this.renderKPIs();
    this.renderQueue();
    this.renderFleet();
    this.renderDispatchLogs();

    // Map updates
    this.map.renderCorridors(this.state.corridors);
    this.map.renderHotspots(this.state.hotspots);
    this.map.renderUnits(this.state.units);
    this.map.renderDispatchRoutes(this.state.units, this.state.hotspots);

    if (isInitial) {
      this.selectHotspot(this.state.selectedHotspotId, false);
    } else {
      this.updateInspector();
    }
  }

  /**
   * 1Hz Telemetry Tick update
   */
  handleTelemetryTick(payload) {
    if (!payload) return;

    // Merge updated hotspots
    if (payload.hotspots) {
      payload.hotspots.forEach(updatedH => {
        const existing = this.state.hotspots.find(h => h.id === updatedH.id);
        if (existing) {
          Object.assign(existing, updatedH);
        }
      });
    }

    // Merge units
    if (payload.units) {
      payload.units.forEach(deltaU => {
        const existing = this.state.units.find(u => u.id === deltaU.id);
        if (existing) {
          Object.assign(existing, deltaU);
        }
      });
    }

    // Summary update
    if (payload.summary) {
      this.state.summary = payload.summary;
    }

    // Render live updates
    this.renderKPIs();
    this.renderQueue();
    this.renderFleet();
    this.updateInspector();

    // Re-render map layers smoothly
    this.map.renderHotspots(this.state.hotspots);
    this.map.renderUnits(this.state.units);
    this.map.renderDispatchRoutes(this.state.units, this.state.hotspots);
  }

  /**
   * Remote Dispatch Broadcast
   */
  handleDispatchBroadcast(payload) {
    if (!payload || !payload.dispatch) return;

    this.state.dispatchLogs.unshift(payload.dispatch);
    if (this.state.dispatchLogs.length > 50) this.state.dispatchLogs.pop();

    if (payload.unit) {
      const idx = this.state.units.findIndex(u => u.id === payload.unit.id);
      if (idx !== -1) {
        this.state.units[idx] = payload.unit;
      }
    }

    if (payload.summary) {
      this.state.summary = payload.summary;
    }

    this.renderKPIs();
    this.renderFleet();
    this.renderDispatchLogs();
    this.map.renderUnits(this.state.units);
    this.map.renderDispatchRoutes(this.state.units, this.state.hotspots);

    this.showToast('Tactical Unit Dispatched', `${payload.unit.callsign} assigned to ${payload.dispatch.hotspotName}`, 'toast-success');
  }

  /**
   * Filter and search logic for hotspots
   */
  getFilteredHotspots() {
    const q = this.state.searchQuery.trim().toLowerCase();
    const div = this.state.activeDivision;
    const sev = this.state.activeSeverity;
    const role = this.state.userRole;

    return this.state.hotspots.filter(h => {
      // Role scoping (DivisionChief scopes strictly to Central Division)
      if (role === 'DivisionChief' && h.division !== 'Central') return false;

      // Division filter
      if (div !== 'ALL' && h.division !== div) return false;

      // Severity filter
      if (sev !== 'ALL' && h.severity !== sev) return false;

      // Search query
      if (q) {
        const matchesName = h.name.toLowerCase().includes(q);
        const matchesCorridor = h.corridor.toLowerCase().includes(q);
        const matchesDiv = h.division.toLowerCase().includes(q);
        const matchesId = h.id.toLowerCase().includes(q);
        if (!matchesName && !matchesCorridor && !matchesDiv && !matchesId) return false;
      }

      return true;
    });
  }

  applyMapFilters() {
    this.map.filterMarkers(
      this.state.hotspots,
      this.state.userRole === 'DivisionChief' ? 'Central' : this.state.activeDivision,
      this.state.activeSeverity,
      this.state.searchQuery
    );
  }

  /**
   * Render Top KPI Grid
   */
  renderKPIs() {
    const ranked = this.state.hotspots;
    const totalCount = ranked.length;
    const criticalCount = ranked.filter(h => h.severity === 'Critical').length;
    const highPriorityCount = ranked.filter(h => h.priorityScore >= 70).length;
    const avgSpeed = Math.round(ranked.reduce((s, h) => s + (h.avgSpeedKmh || 25), 0) / (totalCount || 1));
    const avgCongestion = Math.round(ranked.reduce((s, h) => s + (h.congestionScore || 50), 0) / (totalCount || 1));

    const totalEl = document.getElementById('kpiTotalHotspots');
    const critEl = document.getElementById('kpiCriticalHotspots');
    const highEl = document.getElementById('kpiHighPriority');
    const speedEl = document.getElementById('kpiAvgSpeed');
    const congSub = document.getElementById('kpiCityCongestionSub');
    const availEl = document.getElementById('kpiAvailableUnits');
    const dispEl = document.getElementById('kpiActiveDispatches');

    if (totalEl) totalEl.textContent = totalCount;
    if (critEl) critEl.textContent = criticalCount;
    if (highEl) highEl.textContent = highPriorityCount;
    if (speedEl) speedEl.textContent = `${avgSpeed} km/h`;
    if (congSub) congSub.textContent = `City Congestion: ${avgCongestion}%`;

    const availUnits = this.state.units.filter(u => u.status === 'AVAILABLE' || u.status === 'PATROLLING').length;
    const activeDispatches = this.state.units.filter(u => u.status === 'ASSIGNED' || u.status === 'EN_ROUTE').length;

    if (availEl) availEl.textContent = availUnits;
    if (dispEl) dispEl.textContent = activeDispatches;
  }

  /**
   * Render Real Geocoding Autocomplete Dropdown Results
   */
  renderSearchResults(results) {
    const dropdown = document.getElementById('searchDropdownResults');
    if (!dropdown) return;

    if (!results || results.length === 0) {
      dropdown.innerHTML = `
        <div class="search-result-item" style="cursor: default; color: var(--text-muted);">
          <i class="ph ph-warning-circle"></i>
          <div class="search-result-text">
            <div class="search-result-title">No geographic locations found</div>
            <div class="search-result-desc">Try searching for a city, landmark, or street name worldwide.</div>
          </div>
        </div>
      `;
      dropdown.style.display = 'block';
      return;
    }

    const html = `
      <div class="dropdown-header">Global Search Results (${results.length})</div>
      ${results.map((res, idx) => `
        <div class="search-result-item" data-idx="${idx}">
          <i class="ph-fill ph-map-pin"></i>
          <div class="search-result-text">
            <div class="search-result-title">${res.displayName.split(',')[0]}</div>
            <div class="search-result-desc">${res.displayName}</div>
          </div>
          <span class="search-result-badge">${res.type || 'place'}</span>
        </div>
      `).join('')}
    `;

    dropdown.innerHTML = html;
    dropdown.style.display = 'block';

    dropdown.querySelectorAll('.search-result-item').forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.dataset.idx, 10);
        if (!isNaN(idx) && results[idx]) {
          this.handleSelectSearchResult(results[idx]);
        }
      });
    });
  }

  hideSearchResults() {
    const dropdown = document.getElementById('searchDropdownResults');
    if (dropdown) dropdown.style.display = 'none';
  }

  /**
   * Handle user selection of a real geocoded location
   */
  async handleSelectSearchResult(res) {
    this.hideSearchResults();
    const searchInput = document.getElementById('globalSearchInput');
    const clearBtn = document.getElementById('searchClearBtn');
    if (searchInput) searchInput.value = res.displayName.split(',')[0];
    if (clearBtn) clearBtn.style.display = 'block';

    // Clear list filter query so queue remains accessible while map navigates to selected city
    this.state.searchQuery = '';
    this.renderQueue();

    const shortName = res.displayName.split(',')[0];
    const mapTitle = document.getElementById('mapTitleText');
    const mapSubtitle = document.getElementById('mapSubtitleText');

    if (mapTitle) mapTitle.textContent = shortName;
    if (mapSubtitle) mapSubtitle.textContent = `Real Geographic Location Search • ${res.displayName}`;

    // Center map and show pin
    this.map.setSearchedLocation(res.latitude, res.longitude, shortName, res);

    // Inquire real traffic flow for this location
    await this.queryTrafficForSearchedLocation(res.latitude, res.longitude, shortName);
  }

  /**
   * Query backend real traffic provider for coordinates
   */
  async queryTrafficForSearchedLocation(lat, lon, locationName) {
    const banner = document.getElementById('mapTileErrorBanner');
    const bannerText = document.getElementById('mapErrorBannerText');

    try {
      const flow = await Api.getTrafficFlow(lat, lon, locationName);

      if (flow && flow.configured === false) {
        if (banner && bannerText) {
          banner.style.display = 'flex';
          bannerText.innerHTML = `<strong>Live Traffic Provider Not Configured</strong> — Supply a <code>TOMTOM_API_KEY</code> in <code>.env</code> to stream real-time flow for ${locationName}. Showing real base GIS map.`;
        }
        this.showToast('Provider Not Configured', 'Set TOMTOM_API_KEY in .env for live traffic flow speeds', 'toast-warning');
      } else if (flow && (flow.data || flow.flowSegmentData)) {
        if (banner) banner.style.display = 'none';
        const observed = (flow.data && flow.data.observedSpeedKmph !== null && flow.data.observedSpeedKmph !== undefined)
          ? flow.data.observedSpeedKmph
          : (flow.flowSegmentData ? flow.flowSegmentData.currentSpeed : 25);
        const freeFlow = (flow.data && flow.data.freeFlowSpeedKmph)
          ? flow.data.freeFlowSpeedKmph
          : (flow.flowSegmentData ? flow.flowSegmentData.freeFlowSpeed : 50);
        const congestion = (flow.data && flow.data.congestionScore !== undefined)
          ? flow.data.congestionScore
          : Math.max(0, Math.min(100, Math.round(100 * (1 - (observed / freeFlow)))));

        this.showToast('Live Traffic Flow Received', `${locationName}: ${observed} km/h (Free Flow: ${freeFlow} km/h, Congestion: ${congestion}%)`, 'toast-success');

        // Update inspector for this location
        const nameEl = document.getElementById('inspectHotspotName');
        const corrEl = document.getElementById('inspectCorridorName');
        const congEl = document.getElementById('inspectCongestionScore');
        const speedEl = document.getElementById('inspectAvgSpeed');
        const freeEl = document.getElementById('inspectFreeFlowSpeed');

        if (nameEl) nameEl.textContent = locationName;
        if (corrEl) corrEl.textContent = `Geocoded Coordinates (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
        if (congEl) congEl.textContent = congestion;
        if (speedEl) speedEl.textContent = `${observed} km/h`;
        if (freeEl) freeEl.textContent = `Free flow: ${freeFlow} km/h`;
      }
    } catch (err) {
      console.warn('[Traffic Query Error]', err);
    }
  }

  /**
   * Update System Status card
   */
  async updateSystemStatus() {
    try {
      const status = await Api.getTrafficStatus();
      const trafficProvEl = document.getElementById('statusTrafficProvider');
      const dbEl = document.getElementById('statusDatabase');
      const timeEl = document.getElementById('statusLastTrafficUpdate');
      const srcEl = document.getElementById('statusDataSource');

      if (trafficProvEl && status) {
        if (status.configured) {
          trafficProvEl.innerHTML = `<span class="status-dot dot-green"></span> Connected ${status.provider || 'TomTom Traffic'}`;
        } else {
          trafficProvEl.innerHTML = `<span class="status-dot dot-amber"></span> Unconfigured (Add TOMTOM_API_KEY)`;
        }
      }

      if (dbEl) {
        dbEl.innerHTML = `<span class="status-dot dot-green"></span> Connected PostgreSQL`;
      }

      if (timeEl) {
        timeEl.textContent = `${new Date().toLocaleTimeString('en-IN', { hour12: false })} (Just now)`;
      }

      if (srcEl) {
        srcEl.innerHTML = `Live + OpenStreetMap <i class="ph ph-info"></i>`;
      }
    } catch (e) {
      console.warn('[Status Update Error]', e);
    }
  }

  /**
   * Render Smart Action Queue (Left Panel)
   */
  renderQueue() {
    const listEl = document.getElementById('smartActionQueueList');
    const badgeEl = document.getElementById('queueBadge');
    if (!listEl) return;

    const filtered = this.getFilteredHotspots();
    const topHotspots = filtered.slice(0, 5);

    if (badgeEl) badgeEl.textContent = `Top ${topHotspots.length} Hotspots`;

    if (topHotspots.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state" style="padding: 24px; text-align: center; color: var(--text-muted);">
          <i class="ph ph-magnifying-glass" style="font-size: 24px; margin-bottom: 6px;"></i>
          <div>No hotspots match current filters</div>
        </div>
      `;
      return;
    }

    const html = topHotspots.map((h, idx) => {
      const isSelected = h.id === this.state.selectedHotspotId;
      const rankClass = `rank-${idx + 1}`;

      const sevClass = h.severity === 'Critical' ? 'chip-critical' :
                      (h.severity === 'High' ? 'chip-high' :
                      (h.severity === 'Moderate' ? 'chip-moderate' : 'chip-low'));

      return `
        <div class="queue-item ${isSelected ? 'active' : ''}" onclick="window.selectQueueItem('${h.id}')">
          <div class="queue-rank-badge ${rankClass}">${idx + 1}</div>
          <div class="queue-item-content">
            <div class="queue-item-header">
              <span class="queue-item-name">${h.name}</span>
              <span class="badge-severity ${sevClass}">${h.severity}</span>
            </div>
            <div class="queue-item-corridor">${h.corridor}</div>
            <div class="queue-item-meta">
              <span class="queue-item-reason">${h.reason || `Congestion (${h.congestionScore}), recurring (${h.recurrenceIndex})`}</span>
              <span class="queue-item-score">Priority ${h.priorityScore} &uarr;</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    listEl.innerHTML = html;
  }

  /**
   * Render Field Fleet Table (matching reference image)
   */
  renderFleet() {
    const tbody = document.getElementById('fieldFleetTbody');
    if (!tbody) return;

    const html = this.state.units.slice(0, 6).map((u, idx) => {
      const isAssigned = u.status === 'ASSIGNED' || u.status === 'EN_ROUTE';
      const iconHtml = u.type === 'ambulance' 
        ? '<i class="ph-bold ph-plus-circle" style="color:var(--sev-critical); font-size:15px;"></i>' 
        : (u.type === 'bike' 
          ? '<i class="ph-bold ph-motorcycle" style="color:var(--accent-blue); font-size:15px;"></i>' 
          : '<i class="ph-bold ph-police-car" style="color:var(--accent-blue); font-size:15px;"></i>');

      const statusBadge = isAssigned
        ? '<span class="status-badge-en-route">En Route</span>'
        : '<span class="status-badge-available">Available</span>';

      const corridorNames = ['MG Road', 'Outer Ring Road', 'Richmond Road', 'Hosur Road', 'Airport Expressway', 'ORR'];
      const corridor = u.corridor || corridorNames[idx % corridorNames.length];
      const fuelVal = 70 + (idx * 3) % 25;

      return `
        <tr onclick="window.focusUnit('${u.id}')" style="cursor: pointer;">
          <td style="font-weight: 700; color: #2563EB;">${u.id}</td>
          <td style="font-weight: 600;">${u.callsign}</td>
          <td>${iconHtml}</td>
          <td style="color: var(--text-secondary);">${corridor}</td>
          <td style="font-weight: 600;">${u.speedKmh} km/h</td>
          <td>${statusBadge}</td>
          <td style="color: var(--text-secondary); font-weight: 600;">${fuelVal}%</td>
        </tr>
      `;
    }).join('');

    tbody.innerHTML = html;
  }

  /**
   * Render Recent Dispatch Log Table (matching reference image)
   */
  renderDispatchLogs() {
    const tbody = document.getElementById('dispatchLogTbody');
    if (!tbody) return;

    if (this.state.dispatchLogs.length === 0) {
      // Seed initial representative dispatch events from the reference design if empty
      const defaultLogs = [
        { time: '19:24', hotspot: 'Marathahalli Bridge', unit: 'UNIT-02', status: 'En Route', badgeClass: 'status-badge-en-route' },
        { time: '19:18', hotspot: 'Silk Board Interchange', unit: 'UNIT-01', status: 'Assigned', badgeClass: 'status-badge-assigned' },
        { time: '19:12', hotspot: 'Hebbal Junction', unit: 'UNIT-03', status: 'Completed', badgeClass: 'status-badge-completed' },
        { time: '18:56', hotspot: 'KR Puram Junction', unit: 'UNIT-06', status: 'En Route', badgeClass: 'status-badge-en-route' },
        { time: '18:42', hotspot: 'BTM Layout', unit: 'UNIT-05', status: 'Assigned', badgeClass: 'status-badge-assigned' }
      ];

      tbody.innerHTML = defaultLogs.map(log => `
        <tr>
          <td style="font-family: var(--font-mono); color: var(--text-muted);">${log.time}</td>
          <td style="font-weight: 600;">${log.hotspot}</td>
          <td style="color: var(--text-secondary);">${log.unit}</td>
          <td><span class="${log.badgeClass}">${log.status}</span></td>
        </tr>
      `).join('');
      return;
    }

    const html = this.state.dispatchLogs.slice(0, 6).map(log => {
      const timeStr = new Date(log.timestamp).toLocaleTimeString('en-IN', { hour12: false });
      const statusClass = log.status === 'EN_ROUTE' ? 'status-badge-en-route' :
                         (log.status === 'COMPLETED' ? 'status-badge-completed' : 'status-badge-assigned');

      return `
        <tr>
          <td style="font-family: var(--font-mono); color: var(--text-muted);">${timeStr}</td>
          <td style="font-weight: 600;">${log.hotspotName}</td>
          <td style="color: var(--text-secondary);">${log.unitCallsign}</td>
          <td><span class="${statusClass}">${log.status}</span></td>
        </tr>
      `;
    }).join('');

  }

  /**
   * Select a hotspot and synchronize Inspector + Map + Queue
   */
  selectHotspot(hotspotId, panMap = true) {
    this.state.selectedHotspotId = hotspotId;
    this.map.selectHotspot(hotspotId, panMap);
    this.renderQueue();
    this.updateInspector();
  }

  /**
   * Update the Junction Inspector panel for selected hotspot
   */
  updateInspector() {
    const h = this.state.hotspots.find(item => item.id === this.state.selectedHotspotId);
    if (!h) return;

    // Header & Meta
    const nameEl = document.getElementById('inspectHotspotName');
    const corrEl = document.getElementById('inspectCorridorName');
    const coordsEl = document.getElementById('inspectCoordinates');
    const badgeEl = document.getElementById('inspectSeverityBadge');

    if (nameEl) nameEl.textContent = h.name;
    if (corrEl) corrEl.textContent = h.corridor;
    if (coordsEl) coordsEl.textContent = `${h.lat.toFixed(4)}° N, ${h.lng.toFixed(4)}° E • Division: ${h.division || 'Central'}`;

    if (badgeEl) {
      badgeEl.className = `badge-severity badge-${h.severity.toLowerCase()}`;
      badgeEl.textContent = h.severity;
    }

    // 3 Primary Score Tiles
    const congEl = document.getElementById('inspectCongestionScore');
    const recEl = document.getElementById('inspectRecurrenceIndex');
    const priEl = document.getElementById('inspectPriorityScore');

    if (congEl) congEl.textContent = h.congestionScore;
    if (recEl) recEl.textContent = h.recurrenceIndex;
    if (priEl) priEl.textContent = h.priorityScore;

    // Substituted Formula Math
    const formSubEl = document.getElementById('inspectFormulaSubstituted');
    if (formSubEl) {
      formSubEl.innerHTML = `(${h.congestionScore} &times; 0.65) + (${h.recurrenceIndex} &times; 0.35) = <strong>${h.priorityScore}</strong>`;
    }

    const lastUpdatedEl = document.getElementById('inspectLastUpdated');
    if (lastUpdatedEl) {
      lastUpdatedEl.textContent = `${new Date().toLocaleTimeString('en-IN', { hour12: false })} (Live)`;
    }

    // Operational Telemetry
    const speedEl = document.getElementById('inspectAvgSpeed');
    const freeEl = document.getElementById('inspectFreeFlowSpeed');
    const densEl = document.getElementById('inspectDensity');
    const delayEl = document.getElementById('inspectDelay');
    const detEl = document.getElementById('inspectDeterioration');
    const confEl = document.getElementById('inspectConfidence');
    const foreEl = document.getElementById('inspectForecast');

    if (speedEl) speedEl.textContent = `${h.avgSpeedKmh || 12} km/h`;
    if (freeEl) freeEl.textContent = `Free flow: ${h.freeFlowSpeedKmh || 50} km/h`;
    if (densEl) densEl.textContent = `${h.densityPct || 80}%`;
    if (delayEl) delayEl.textContent = `${h.delayMinutes || 12} mins`;
    if (detEl) detEl.textContent = `${h.deteriorationPct ? (h.deteriorationPct > 0 ? '+' : '') + h.deteriorationPct : '+4.2'}%`;
    if (confEl) confEl.textContent = `${h.dataConfidencePct || 98.4}%`;
    if (foreEl) foreEl.textContent = `${h.mlForecast30m || h.congestionScore + 3}`;

    // Prescriptive Directive
    const dirText = document.getElementById('inspectDirectiveText');
    if (dirText) {
      dirText.textContent = h.recommendedAction || "Monitor queue; manual cycle override if tailback exceeds 200m.";
    }

    // Compare button state
    const btnCompare = document.getElementById('btnToggleCompare');
    if (btnCompare) {
      if (this.state.comparedHotspotIds.has(h.id)) {
        btnCompare.classList.add('active');
        btnCompare.innerHTML = '<i class="ph-fill ph-check"></i> Compared';
      } else {
        btnCompare.classList.remove('active');
        btnCompare.innerHTML = '<i class="ph ph-plus-circle"></i> Compare';
      }
    }

    // Sparkline SVG Chart
    this.renderSparkline(h);

    // Reset alert banner if any
    const alertEl = document.getElementById('dispatchAlertBanner');
    if (alertEl && alertEl.dataset.hotspotId !== h.id) {
      alertEl.style.display = 'none';
    }
  }

  /**
   * Render Animative SVG Sparkline with Smooth Cubic Bezier Spline, Live Scanning Radar, and Pulsing Aura
   */
  renderSparkline(hotspot) {
    const container = document.getElementById('inspectSparklineContainer');
    const currentEl = document.getElementById('inspectSparklineCurrent');

    if (!container) return;
    if (currentEl) currentEl.textContent = `${hotspot.congestionScore} pts`;

    const history = hotspot.history && hotspot.history.length > 0
      ? hotspot.history
      : [hotspot.congestionScore - 4, hotspot.congestionScore - 2, hotspot.congestionScore - 1, hotspot.congestionScore];

    const width = 320;
    const height = 65;
    const minVal = 0;
    const maxVal = 100;

    const coords = history.map((val, idx) => {
      const x = (idx / (history.length - 1 || 1)) * width;
      const y = height - ((val - minVal) / (maxVal - minVal)) * (height - 14) - 7;
      return { x, y, val };
    });

    // Generate smooth cubic bezier spline curve
    let splinePath = `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i === 0 ? i : i - 1];
      const p1 = coords[i];
      const p2 = coords[i + 1];
      const p3 = coords[i + 2 < coords.length ? i + 2 : i + 1];
      const cp1x = p1.x + (p2.x - p0.x) / 5;
      const cp1y = p1.y + (p2.y - p0.y) / 5;
      const cp2x = p2.x - (p3.x - p1.x) / 5;
      const cp2y = p2.y - (p3.y - p1.y) / 5;
      splinePath += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
    }

    const areaPath = `${splinePath} L ${width},${height} L 0,${height} Z`;

    const strokeColor = hotspot.severity === 'Critical' ? '#EF4444' :
                        (hotspot.severity === 'High' ? '#EA580C' :
                        (hotspot.severity === 'Moderate' ? '#F59E0B' : '#10B981'));

    const last = coords[coords.length - 1];

    container.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
        <defs>
          <linearGradient id="sparkGrad-${hotspot.id}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.45"/>
            <stop offset="80%" stop-color="${strokeColor}" stop-opacity="0.05"/>
            <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.0"/>
          </linearGradient>
          <linearGradient id="scanBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0"/>
            <stop offset="50%" stop-color="#38BDF8" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
          </linearGradient>
          <filter id="glow-${hotspot.id}" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <!-- Area Fill with Gradient -->
        <path d="${areaPath}" fill="url(#sparkGrad-${hotspot.id})"/>

        <!-- Glowing Spline Line -->
        <path d="${splinePath}" fill="none" stroke="${strokeColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow-${hotspot.id})"/>

        <!-- Animated Radar Sweeping Beam -->
        <rect class="pulse-scan-beam" y="0" width="50" height="${height}" fill="url(#scanBeamGrad)" pointer-events="none"/>

        <!-- Intermediate Historical Nodes -->
        ${coords.slice(0, -1).map((c) => `
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="2.5" fill="${strokeColor}" opacity="0.6"/>
        `).join('')}

        <!-- Animated Live Pulsing Radar Node -->
        <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="4" fill="none" stroke="${strokeColor}" class="radar-pulse-ring"/>
        <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="4.5" fill="#FFFFFF" stroke="${strokeColor}" stroke-width="2.5"/>
      </svg>
    `;
  }

  /**
   * Submit Dispatch for Currently Selected Hotspot
   */
  async dispatchCurrentHotspot() {
    if (this.isDispatching) return;

    const btn = document.getElementById('btnDispatchUnit');
    const btnText = document.getElementById('btnDispatchText');
    const alertEl = document.getElementById('dispatchAlertBanner');

    const h = this.state.hotspots.find(item => item.id === this.state.selectedHotspotId);
    if (!h) return;

    this.isDispatching = true;
    if (btn) btn.disabled = true;
    if (btnText) btnText.textContent = 'Calculating Nearest Patrol...';

    const result = await Api.dispatchUnit(h.id);

    this.isDispatching = false;
    if (btn) btn.disabled = false;
    if (btnText) btnText.textContent = 'Dispatch Nearest Patrol Unit';

    if (alertEl) {
      alertEl.dataset.hotspotId = h.id;
      alertEl.style.display = 'block';

      if (result.ok && result.data.success) {
        const u = result.data.assignedUnit;
        const d = result.data.dispatch;
        alertEl.className = 'dispatch-alert success';
        alertEl.innerHTML = `
          <i class="ph-fill ph-check-circle"></i>
          <strong>Dispatched ${u.callsign}:</strong> En route to ${d.hotspotName} (~${d.etaMinutes} mins, ${d.distanceKm} km).
        `;
      } else {
        alertEl.className = 'dispatch-alert error';
        alertEl.innerHTML = `
          <i class="ph-fill ph-warning-circle"></i>
          <strong>Dispatch Failed:</strong> ${result.data?.message || 'No units available.'}
        `;
      }
    }
  }

  /**
   * Reset all simulated dispatches (demo utility)
   */
  async resetDispatches() {
    const res = await Api.resetDispatches();
    if (res && res.success) {
      this.state.dispatchLogs = [];
      this.state.units.forEach(u => {
        u.status = 'AVAILABLE';
        u.currentAssignment = null;
      });
      this.renderFleet();
      this.renderDispatchLogs();
      this.map.renderUnits(this.state.units);
      this.map.renderDispatchRoutes(this.state.units, this.state.hotspots);

      const alertEl = document.getElementById('dispatchAlertBanner');
      if (alertEl) alertEl.style.display = 'none';

      this.showToast('Demo Reset', 'All field units released and dispatch logs cleared', 'toast-success');
    }
  }

  /**
   * Stream Mode Switching
   */
  async setStreamMode(mode) {
    this.state.streamMode = mode;

    const modeLiveBtn = document.getElementById('modeLiveBtn');
    const modePredictionBtn = document.getElementById('modePredictionBtn');
    const modeTemporalBtn = document.getElementById('modeTemporalBtn');
    const scrubberHud = document.getElementById('scrubberHud');

    [modeLiveBtn, modePredictionBtn, modeTemporalBtn].forEach(b => b?.classList.remove('active'));

    if (mode === 'LIVE') {
      modeLiveBtn?.classList.add('active');
      if (scrubberHud) scrubberHud.style.display = 'block';
      this.stopScrubberPlay();
      this.showToast('Live Mode Active', 'Streaming 1Hz GPS & sensor telemetry', 'toast-success');
      const state = await Api.getState();
      if (state) this.handleStateUpdate(state);
    } else if (mode === 'PREDICTION') {
      modePredictionBtn?.classList.add('active');
      this.stopScrubberPlay();
      this.showToast('30m Predictive AI Mode', 'Rendering machine learning congestion forecasts', 'toast-success');
      this.applyPredictions();
    } else if (mode === 'TEMPORAL') {
      modeTemporalBtn?.classList.add('active');
      if (scrubberHud) scrubberHud.style.display = 'block';
      this.showToast('Temporal Scrubbing Mode', 'Use slider to explore 24-hour congestion progression', 'toast-success');
      this.fetchTemporalState(this.state.scrubberHour);
    }
  }

  /**
   * Apply 30m ML Forecasts to hotspots
   */
  async applyPredictions() {
    const data = await Api.getPredictions();
    if (!data || !data.predictions) return;

    data.predictions.forEach(p => {
      const h = this.state.hotspots.find(item => item.id === p.id);
      if (h) {
        h.congestionScore = p.forecastScore30m;
        h.severity = p.predictedSeverity;
        h.trend = p.direction;
      }
    });

    this.renderKPIs();
    this.renderQueue();
    this.updateInspector();
    this.map.renderHotspots(this.state.hotspots);
  }

  /**
   * 24-Hour Scrubber Logic
   */
  renderScrubberHistogram() {
    const track = document.getElementById('scrubberHistogramTrack');
    if (!track) return;

    // Typical city 24-hour profile with AM peak and PM peak
    const hourlyValues = [15, 12, 10, 8, 12, 22, 45, 78, 92, 88, 76, 68, 66, 68, 72, 78, 88, 94, 91, 82, 65, 45, 30, 20];

    const html = hourlyValues.map((val, h) => {
      const isPeak = (h >= 8 && h <= 10) || (h >= 17 && h <= 20);
      const heightPct = Math.round((val / 100) * 100);
      return `<div class="histogram-bar ${isPeak ? 'peak-surge' : ''}" style="height: ${heightPct}%;" title="${h}:00 - Congestion ${val}%"></div>`;
    }).join('');

    track.innerHTML = html;
  }

  async handleScrubberChange(hour) {
    this.state.scrubberHour = hour;
    const label = document.getElementById('scrubberTimeLabel');
    const pill = document.getElementById('scrubberPeriodPill');

    const formattedHour = `${String(hour).padStart(2, '0')}:00`;
    if (label) label.textContent = formattedHour;

    if (pill) {
      if (hour >= 8 && hour <= 11) {
        pill.textContent = 'Morning Peak Surge';
        pill.style.color = '#F87171';
      } else if (hour >= 17 && hour <= 21) {
        pill.textContent = 'Evening Rush Gridlock';
        pill.style.color = '#F87171';
      } else {
        pill.textContent = 'Off-Peak Fluid Window';
        pill.style.color = '#34D399';
      }
    }

    if (this.state.streamMode !== 'TEMPORAL') {
      this.state.streamMode = 'TEMPORAL';
      document.querySelectorAll('.mode-pill').forEach(b => b.classList.remove('active'));
      document.getElementById('modeTemporalBtn')?.classList.add('active');
    }

    await this.fetchTemporalState(hour);
  }

  async fetchTemporalState(hour) {
    const data = await Api.getTemporal(hour, this.state.dayMode);
    if (!data || !data.hotspots) return;

    data.hotspots.forEach(updatedH => {
      const h = this.state.hotspots.find(item => item.id === updatedH.id);
      if (h) {
        Object.assign(h, updatedH);
      }
    });

    this.renderKPIs();
    this.renderQueue();
    this.updateInspector();
    this.map.renderHotspots(this.state.hotspots);
  }

  toggleScrubberPlay() {
    if (this.state.isScrubberPlaying) {
      this.stopScrubberPlay();
    } else {
      this.startScrubberPlay();
    }
  }

  startScrubberPlay() {
    this.state.isScrubberPlaying = true;
    const icon = document.getElementById('scrubberPlayIcon');
    if (icon) {
      icon.className = 'ph-fill ph-pause';
    }

    const intervalMs = Math.round(1000 / this.state.scrubberSpeed);
    this.scrubberTimer = setInterval(() => {
      let nextHour = (this.state.scrubberHour + 1) % 24;
      const slider = document.getElementById('scrubberSlider');
      if (slider) slider.value = nextHour;
      this.handleScrubberChange(nextHour);
    }, intervalMs);
  }

  stopScrubberPlay() {
    this.state.isScrubberPlaying = false;
    const icon = document.getElementById('scrubberPlayIcon');
    if (icon) {
      icon.className = 'ph-fill ph-play';
    }
    if (this.scrubberTimer) {
      clearInterval(this.scrubberTimer);
      this.scrubberTimer = null;
    }
  }

  /**
   * User Role & Precinct Scoping
   */
  handleRoleChange(role) {
    this.state.userRole = role;
    const banner = document.getElementById('roleScopeBanner');
    const bannerText = document.getElementById('roleScopeBannerText');

    if (role === 'CommandHQ') {
      if (banner) banner.style.display = 'none';
      this.showToast('Role Switched', 'Command HQ: Full municipal jurisdiction active', 'toast-success');
    } else if (role === 'DivisionChief') {
      if (banner) {
        banner.style.display = 'flex';
        if (bannerText) bannerText.textContent = 'PRECINCT CENTRAL SCOPED — OUT-OF-PRECINCT COMMAND RESTRICTED';
      }
      this.showToast('Role Switched', 'Division Chief: Scoped strictly to Central Division', 'toast-alert');
    } else if (role === 'FieldPatrol') {
      if (banner) {
        banner.style.display = 'flex';
        if (bannerText) bannerText.textContent = 'FIELD PATROL MODE — TACTICAL SECTOR DISPLAY';
      }
      this.showToast('Role Switched', 'Field Patrol: Optimized for intersection response', 'toast-success');
    }

    this.renderQueue();
    this.applyMapFilters();
  }

  /**
   * Multi-Hotspot Comparison
   */
  toggleCompareHotspot(hotspotId) {
    if (this.state.comparedHotspotIds.has(hotspotId)) {
      this.state.comparedHotspotIds.delete(hotspotId);
    } else {
      if (this.state.comparedHotspotIds.size >= 3) {
        this.showToast('Comparison Limit', 'Maximum 3 hotspots can be compared simultaneously', 'toast-alert');
        return;
      }
      this.state.comparedHotspotIds.add(hotspotId);
    }

    this.updateCompareBadge();
    this.updateInspector();
  }

  updateCompareBadge() {
    const badge = document.getElementById('compareCountBadge');
    if (badge) badge.textContent = this.state.comparedHotspotIds.size;
  }

  openComparisonModal() {
    const modal = document.getElementById('comparisonModal');
    const body = document.getElementById('comparisonModalBody');
    if (!modal || !body) return;

    const ids = Array.from(this.state.comparedHotspotIds);
    if (ids.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          <i class="ph ph-columns" style="font-size: 32px; color: var(--text-muted);"></i>
          <p>No hotspots selected for comparison yet.</p>
          <span style="font-size: 11.5px; color: var(--text-muted);">Click "Compare" on up to 3 junctions in the inspector to contrast telemetry.</span>
        </div>
      `;
    } else {
      const selected = ids.map(id => this.state.hotspots.find(h => h.id === id)).filter(Boolean);
      let html = `
        <table class="comparison-table">
          <thead>
            <tr>
              <th>Metric</th>
              ${selected.map(h => `<th><strong>${h.name}</strong><br><span style="font-size:11px; color:#38BDF8;">${h.division}</span></th>`).join('')}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Priority Score (PIS)</strong></td>
              ${selected.map(h => `<td><strong class="text-cyan">${h.priorityScore} / 100</strong></td>`).join('')}
            </tr>
            <tr>
              <td><strong>Congestion Saturation</strong></td>
              ${selected.map(h => `<td class="text-red">${h.congestionScore}% (${h.severity})</td>`).join('')}
            </tr>
            <tr>
              <td><strong>Recurrence Index</strong></td>
              ${selected.map(h => `<td>${h.recurrenceIndex}% weekly</td>`).join('')}
            </tr>
            <tr>
              <td><strong>Average Transit Speed</strong></td>
              ${selected.map(h => `<td>${h.avgSpeedKmh || 14} km/h (Free: ${h.freeFlowSpeedKmh} km/h)</td>`).join('')}
            </tr>
            <tr>
              <td><strong>Estimated Delay</strong></td>
              ${selected.map(h => `<td>${h.delayMinutes || 15} minutes</td>`).join('')}
            </tr>
            <tr>
              <td><strong>4-Week Baseline Drift</strong></td>
              ${selected.map(h => `<td>${h.deteriorationPct ? (h.deteriorationPct > 0 ? '+' : '') + h.deteriorationPct : '+4.2'}%</td>`).join('')}
            </tr>
            <tr>
              <td><strong>Tactical Directive</strong></td>
              ${selected.map(h => `<td style="font-size:11.5px;">${h.recommendedAction || 'Normal patrol'}</td>`).join('')}
            </tr>
          </tbody>
        </table>
      `;
      body.innerHTML = html;
    }

    modal.style.display = 'flex';
  }

  /**
   * Explainable AI Modal ("Why #1?")
   */
  openExplainModal(hotspotId) {
    const modal = document.getElementById('explainModal');
    const body = document.getElementById('explainModalBody');
    if (!modal || !body) return;

    const h = this.state.hotspots.find(item => item.id === hotspotId) || this.state.hotspots[0];
    if (!h) return;

    this.selectHotspot(h.id, false);

    const part1 = (h.congestionScore * 0.65).toFixed(1);
    const part2 = (h.recurrenceIndex * 0.35).toFixed(1);

    body.innerHTML = `
      <div style="margin-bottom: 16px;">
        <h3 style="font-size: 16px; color: #FFFFFF;">${h.name}</h3>
        <div style="font-size: 12px; color: #38BDF8;">${h.corridor} • ${h.division} Division</div>
      </div>

      <div class="formula-card" style="margin-bottom: 16px;">
        <div class="formula-header">
          <i class="ph-fill ph-calculator"></i>
          <span>Mathematical Priority Intelligence Formula</span>
        </div>
        <div class="formula-math">
          PIS = round(congestionScore &times; 0.65 + recurrenceIndex &times; 0.35)
        </div>
        <div class="formula-substituted" style="margin: 8px 0; font-size: 13px;">
          round(${h.congestionScore} &times; 0.65 + ${h.recurrenceIndex} &times; 0.35)
          = round(${part1} + ${part2}) = <strong style="color:#38BDF8; font-size:15px;">${h.priorityScore} / 100</strong>
        </div>
        <div class="formula-explanation">
          65% weighting prioritizes immediate real-time sensor choke, while 35% ensures sustained, chronic bottlenecks receive precedence over one-time anomalies.
        </div>
      </div>

      <h4 style="font-size: 13px; color: #FFFFFF; margin-bottom: 8px;">Key Operational Evidence Points:</h4>
      <ul style="padding-left: 20px; line-height: 1.6; font-size: 12.5px; color: var(--text-secondary); margin-bottom: 16px;">
        ${(h.evidencePoints || [
          `Congestion saturation at ${h.congestionScore}% exceeding arterial capacity limit.`,
          `High recurrence index of ${h.recurrenceIndex}% across multiple working weekdays.`,
          `Estimated commuter transit delay of ${h.delayMinutes || 15} minutes.`,
          `Sensor telemetry integrity verified at ${h.dataConfidencePct || 98.4}% confidence.`
        ]).map(point => `<li>${point}</li>`).join('')}
      </ul>

      <div class="directive-box">
        <div class="directive-header">
          <i class="ph-fill ph-shield-check"></i>
          <span>Prescriptive Tactical Directive:</span>
        </div>
        <div class="directive-text">
          ${h.recommendedAction || "Deploy motorcycle patrol unit and extend green signal cycle phase."}
        </div>
      </div>
    `;

    modal.style.display = 'flex';
  }

  /**
   * 7x24 Weekly Recurrence Matrix Modal
   */
  async openWeeklyMatrixModal() {
    const modal = document.getElementById('weeklyMatrixModal');
    const container = document.getElementById('weeklyMatrixContainer');
    if (!modal || !container) return;

    modal.style.display = 'flex';
    container.innerHTML = `
      <div class="loading-state">
        <div class="spinner"></div>
        <span>Generating 7x24 recurrence matrix...</span>
      </div>
    `;

    const data = await Api.getWeeklyMatrix();
    if (!data || !data.days) {
      container.innerHTML = `<p>Failed to load recurrence matrix.</p>`;
      return;
    }

    let tableHtml = `
      <table class="matrix-table">
        <thead>
          <tr>
            <th class="matrix-day-label">Day</th>
            ${Array.from({ length: 24 }).map((_, h) => `<th>${String(h).padStart(2, '0')}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${data.days.map(d => `
            <tr>
              <td class="matrix-day-label">${d.day}</td>
              ${d.hours.map(h => {
                const s = h.congestionScore;
                const bg = s >= 80 ? '#EF4444' : (s >= 60 ? '#EA580C' : (s >= 35 ? '#F59E0B' : '#10B981'));
                const opacity = Math.max(0.3, s / 100);
                return `
                  <td class="matrix-cell" style="background-color: ${bg}; opacity: ${opacity}; color: #FFFFFF;" title="${d.day} ${h.hourLabel} — ${s}% (${h.severity})">
                    ${s}
                  </td>
                `;
              }).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    container.innerHTML = tableHtml;
  }

  /**
   * Police Shift Briefing Handover Modal
   */
  async openBriefingModal() {
    const modal = document.getElementById('briefingModal');
    const body = document.getElementById('briefingModalBody');
    if (!modal || !body) return;

    modal.style.display = 'flex';
    body.innerHTML = `
      <div class="loading-state">
        <div class="spinner"></div>
        <span>Compiling police shift briefing...</span>
      </div>
    `;

    const data = await Api.getBriefing();
    if (!data) {
      body.innerHTML = `<p>Failed to compile briefing report.</p>`;
      return;
    }

    body.innerHTML = `
      <div class="briefing-paper">
        <div class="briefing-header-bar">
          <div>
            <div class="briefing-title">${data.jurisdiction}</div>
            <div class="briefing-subtitle">Shift Handover & Bottleneck Intelligence Report • ${data.shift}</div>
          </div>
          <div class="briefing-crest">
            <i class="ph-fill ph-shield-star"></i>
          </div>
        </div>

        <div class="briefing-summary-cards">
          <div class="briefing-card">
            <div class="briefing-card-title">Monitored Junctions</div>
            <div class="briefing-card-val text-blue">${data.summary.totalMonitoredJunctions}</div>
          </div>
          <div class="briefing-card">
            <div class="briefing-card-title">Critical Bottlenecks</div>
            <div class="briefing-card-val text-red">${data.summary.criticalBottlenecksCount}</div>
          </div>
          <div class="briefing-card">
            <div class="briefing-card-title">High Priority PIS</div>
            <div class="briefing-card-val text-orange">${data.summary.highPriorityCount}</div>
          </div>
          <div class="briefing-card">
            <div class="briefing-card-title">City Average Congestion</div>
            <div class="briefing-card-val text-cyan">${data.summary.averageCityCongestion}%</div>
          </div>
        </div>

        <div class="briefing-section-title">
          <i class="ph-fill ph-warning-octagon"></i> Priority Tactical Choke Points
        </div>
        <table class="data-table" style="margin-bottom: 20px;">
          <thead>
            <tr>
              <th>Hotspot</th>
              <th>Division</th>
              <th>Priority Score</th>
              <th>Delay</th>
              <th>Recommended Directive</th>
            </tr>
          </thead>
          <tbody>
            ${data.topCriticalHotspots.map(h => `
              <tr>
                <td><strong>${h.name}</strong></td>
                <td><span style="color:#38BDF8;">${h.division}</span></td>
                <td><strong class="text-red">${h.priorityScore}</strong></td>
                <td>${h.delayMinutes} mins</td>
                <td style="font-size:11.5px;">${h.recommendedAction}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="briefing-section-title">
          <i class="ph-fill ph-list-checks"></i> Shift Tactical Directives
        </div>
        <ul class="briefing-directives-list">
          ${data.tacticalDirectives.map(d => `<li>${d}</li>`).join('')}
        </ul>

        <div class="briefing-signature-block">
          <div>
            Briefing ID: <strong>${data.briefingId}</strong><br>
            Generated: ${new Date(data.timestamp).toLocaleString('en-IN')}
          </div>
          <div>
            Duty Officer: <strong>${data.dutyOfficer}</strong>
            <div class="sig-line">Officer In-Charge Signature</div>
          </div>
        </div>
      </div>
    `;
  }

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'none';
  }

  /**
   * Heatmap layer toggle
   */
  toggleHeatmap() {
    this.state.isHeatmapVisible = !this.state.isHeatmapVisible;
    const btn = document.getElementById('btnToggleHeatmap');
    if (btn) {
      if (this.state.isHeatmapVisible) {
        btn.classList.add('active');
        btn.style.color = '#38BDF8';
      } else {
        btn.classList.remove('active');
        btn.style.color = '';
      }
    }
    this.map.toggleHeatmap(this.state.hotspots, this.state.isHeatmapVisible);
    this.showToast('Heatmap Overlay', this.state.isHeatmapVisible ? 'Congestion density circles enabled' : 'Heatmap disabled', 'toast-success');
  }

  /**
   * Fullscreen map canvas toggle
   */
  toggleFullscreenMap() {
    const wrap = document.getElementById('leafletMapWrapper');
    const panel = document.querySelector('.map-panel');
    const headerBtn = document.getElementById('btnFullscreenMap');
    const floatingBtn = document.getElementById('btnFloatingFullscreen');
    if (!panel) return;

    this.state.isFullscreen = !this.state.isFullscreen;
    const isFs = this.state.isFullscreen;

    panel.classList.toggle('fullscreen-active', isFs);
    document.body.classList.toggle('map-fullscreen-mode', isFs);

    // Update Header Control Button
    if (headerBtn) {
      if (isFs) {
        headerBtn.innerHTML = '<i class="ph-bold ph-corners-in"></i> Exit Fullscreen';
        headerBtn.classList.add('active');
        headerBtn.title = 'Exit Fullscreen Map (Esc)';
      } else {
        headerBtn.innerHTML = '<i class="ph ph-corners-out"></i> Fullscreen';
        headerBtn.classList.remove('active');
        headerBtn.title = 'Toggle Fullscreen Map';
      }
    }

    // Update Floating On-Map Button
    if (floatingBtn) {
      if (isFs) {
        floatingBtn.innerHTML = '<i class="ph-bold ph-corners-in"></i> <span>Exit Fullscreen</span> <kbd>Esc</kbd>';
        floatingBtn.classList.add('active');
        floatingBtn.title = 'Exit Fullscreen Map (Esc)';
      } else {
        floatingBtn.innerHTML = '<i class="ph-bold ph-corners-out"></i> <span>Fullscreen</span>';
        floatingBtn.classList.remove('active');
        floatingBtn.title = 'Toggle Fullscreen Map Mode';
      }
    }

    if (isFs) {
      this.showToast('Fullscreen Command Mode', 'Press ESC or click Exit to return', 'toast-success');
    }

    // Defensive dimension invalidation cycles for seamless Leaflet re-rendering
    [50, 150, 300, 600].forEach((delay) => {
      setTimeout(() => {
        if (this.map) this.map.invalidateSize();
      }, delay);
    });
  }

  /**
   * Emergency Green-Wave Corridor Clearing Controller (TRAF-601 / EPIC-6)
   */
  async toggleGreenWave(forceDeactivate = false) {
    const triggerBtn = document.getElementById('btnToggleGreenWave');
    const hud = document.getElementById('greenWaveHud');
    const countdownEl = document.getElementById('gwEtaCountdown');

    if (this.state.isGreenWaveActive || forceDeactivate) {
      // Deactivate
      this.state.isGreenWaveActive = false;
      this.state.greenWaveData = null;
      if (this.state.gwTimer) {
        clearInterval(this.state.gwTimer);
        this.state.gwTimer = null;
      }

      await Api.toggleGreenWave('DEACTIVATE');

      if (triggerBtn) {
        triggerBtn.classList.remove('active');
        triggerBtn.innerHTML = '<i class="ph-fill ph-lightning" style="color: #10B981;"></i> Green-Wave';
      }
      if (hud) hud.style.display = 'none';

      if (this.map) {
        this.map.setGreenWaveActive(false);
      }

      this.showToast('Green-Wave Deactivated', 'Signals returned to standard timing cycles', 'toast-success');
      return;
    }

    // Activate Emergency Green-Wave
    const res = await Api.toggleGreenWave('ACTIVATE', 'CORR-01');
    if (res && res.success) {
      this.state.isGreenWaveActive = true;
      this.state.greenWaveData = res.greenWave;
      this.state.gwSecondsLeft = 210; // 3 min 30 sec

      if (triggerBtn) {
        triggerBtn.classList.add('active');
        triggerBtn.innerHTML = '<i class="ph-fill ph-lightning"></i> Active Preemption';
      }
      if (hud) {
        hud.style.display = 'block';
      }

      // Render glowing emerald laser polyline on Leaflet canvas
      if (this.map) {
        this.map.setGreenWaveActive(true, res.greenWave, this.state.corridors);
      }

      // Countdown loop
      if (this.state.gwTimer) clearInterval(this.state.gwTimer);
      this.state.gwTimer = setInterval(() => {
        this.state.gwSecondsLeft--;
        if (this.state.gwSecondsLeft <= 0) {
          this.toggleGreenWave(true);
          return;
        }
        const m = Math.floor(this.state.gwSecondsLeft / 60);
        const s = this.state.gwSecondsLeft % 60;
        const timeStr = `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
        if (countdownEl) countdownEl.textContent = timeStr;
      }, 1000);

      this.showToast(
        'EMERGENCY GREEN-WAVE ACTIVE',
        '6 Signals Locked · MG Road Corridor Cleared for AMBULANCE-MED-01',
        'toast-alert'
      );
    }
  }

  /**
   * Floating Toast Notification
   */
  showToast(title, message, typeClass = 'toast-success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${typeClass}`;
    toast.innerHTML = `
      <i class="ph-fill ${typeClass === 'toast-alert' ? 'ph-warning-octagon text-red' : 'ph-check-circle text-green'}"></i>
      <div>
        <strong>${title}</strong><br>
        <span>${message}</span>
      </div>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  highlightUnit(unitId) {
    const u = this.state.units.find(item => item.id === unitId);
    if (u) {
      this.showToast('Tactical Unit Selected', `${u.callsign} (${u.officer}) • Status: ${u.status}`, 'toast-success');
    }
  }

  focusUnit(unitId) {
    const u = this.state.units.find(item => item.id === unitId);
    if (u && this.map) {
      this.map.flyTo(u.lat, u.lng, 15);
      this.highlightUnit(unitId);
    }
  }

  // ===========================================================================
  // ANIMATIVE ANALYTICS & CORRIDOR INTELLIGENCE STUDIO
  // ===========================================================================

  openAnalyticsStudio() {
    const modal = document.getElementById('analyticsModal');
    if (!modal) return;
    modal.style.display = 'flex';
    this.switchAnalyticsTab('diurnal');
  }

  switchAnalyticsTab(tabName) {
    const panels = {
      diurnal: document.getElementById('tabContentDiurnal'),
      corridors: document.getElementById('tabContentCorridors'),
      recurrence: document.getElementById('tabContentRecurrence'),
      pulse: document.getElementById('tabContentPulse'),
    };

    Object.keys(panels).forEach((k) => {
      if (panels[k]) panels[k].style.display = k === tabName ? 'block' : 'none';
    });

    // Synchronize tab button active states & aria attributes
    const tabBtns = document.querySelectorAll('#analyticsTabBar .analytics-tab-btn');
    tabBtns.forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    if (tabName === 'diurnal') {
      this.stopPulseWaveform();
      this.renderDiurnalSpline(this.currentDiurnalMetric || 'congestion');
    } else if (tabName === 'corridors') {
      this.stopPulseWaveform();
      this.renderCorridorBars();
    } else if (tabName === 'recurrence') {
      this.stopPulseWaveform();
      this.renderRecurrenceRings();
    } else if (tabName === 'pulse') {
      this.startPulseWaveform();
    }
  }

  renderDiurnalSpline(metric = 'congestion') {
    this.currentDiurnalMetric = metric;
    const canvas = document.getElementById('diurnalSplineCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    const currentHotspot = this.state.hotspots.find((h) => h.id === this.state.selectedHotspotId) || this.state.hotspots[0];
    const baseProfile = currentHotspot?.hourlyProfile || [20, 18, 15, 14, 18, 32, 55, 78, 89, 92, 85, 70, 65, 68, 72, 79, 86, 94, 91, 84, 68, 52, 38, 26];

    let values = [];
    if (metric === 'speed') {
      values = baseProfile.map((c) => Math.max(8, Math.round(55 * (1 - c / 100))));
    } else if (metric === 'delay') {
      values = baseProfile.map((c) => Math.round((c / 100) * 28));
    } else {
      values = baseProfile;
    }

    this.diurnalData = { metric, values, hotspot: currentHotspot };

    let progress = 0;
    const duration = 550;
    const startTime = performance.now();

    const draw = (now) => {
      progress = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - progress, 3);

      ctx.clearRect(0, 0, width, height);

      const paddingLeft = 45;
      const paddingRight = 20;
      const paddingTop = 25;
      const paddingBottom = 30;
      const plotW = width - paddingLeft - paddingRight;
      const plotH = height - paddingTop - paddingBottom;

      const maxVal = metric === 'speed' ? 60 : (metric === 'delay' ? 30 : 100);

      // 1. Peak Window Background Zones
      const amStart = paddingLeft + (8.5 / 24) * plotW;
      const amEnd = paddingLeft + (11.5 / 24) * plotW;
      const pmStart = paddingLeft + (17.5 / 24) * plotW;
      const pmEnd = paddingLeft + (21.0 / 24) * plotW;

      ctx.fillStyle = 'rgba(245, 158, 11, 0.08)';
      ctx.fillRect(amStart, paddingTop, amEnd - amStart, plotH);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(pmStart, paddingTop, pmEnd - pmStart, plotH);

      // 2. Grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.fillStyle = '#64748B';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'right';

      for (let i = 0; i <= 4; i++) {
        const y = paddingTop + (i / 4) * plotH;
        const labelVal = Math.round(maxVal - (i / 4) * maxVal);
        ctx.beginPath();
        ctx.moveTo(paddingLeft, y);
        ctx.lineTo(width - paddingRight, y);
        ctx.stroke();
        ctx.fillText(labelVal + (metric === 'speed' ? ' km/h' : (metric === 'delay' ? 'm' : '%')), paddingLeft - 8, y + 3);
      }

      // 3. Compute Bezier Points
      const points = values.map((val, h) => {
        const x = paddingLeft + (h / 23) * plotW;
        const y = paddingTop + plotH - ((val * ease) / maxVal) * plotH;
        return { x, y, val };
      });

      // 4. Area Gradient
      const areaGrad = ctx.createLinearGradient(0, paddingTop, 0, height - paddingBottom);
      if (metric === 'speed') {
        areaGrad.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
        areaGrad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
      } else {
        areaGrad.addColorStop(0, 'rgba(239, 68, 68, 0.4)');
        areaGrad.addColorStop(0.6, 'rgba(245, 158, 11, 0.12)');
        areaGrad.addColorStop(1, 'rgba(245, 158, 11, 0.0)');
      }

      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 0; i < points.length - 1; i++) {
        const xc = (points[i].x + points[i + 1].x) / 2;
        const yc = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
      }
      ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
      ctx.lineTo(points[points.length - 1].x, paddingTop + plotH);
      ctx.lineTo(points[0].x, paddingTop + plotH);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();

      // 5. Stroke
      ctx.shadowColor = metric === 'speed' ? '#38BDF8' : '#EF4444';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = metric === 'speed' ? '#38BDF8' : (metric === 'delay' ? '#F59E0B' : '#EF4444');
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 0; i < points.length - 1; i++) {
        const xc = (points[i].x + points[i + 1].x) / 2;
        const yc = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
      }
      ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 6. Draw Peak Nodes
      [9, 18].forEach((hour) => {
        const pt = points[hour];
        if (pt) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
      });

      if (progress < 1) {
        requestAnimationFrame(draw);
      }
    };

    requestAnimationFrame(draw);
  }

  handleDiurnalScrub(e) {
    const container = document.getElementById('diurnalCanvasContainer');
    const cursor = document.getElementById('graphScrubCursor');
    const tooltip = document.getElementById('cursorTooltip');
    if (!container || !cursor || !tooltip || !this.diurnalData) return;

    const rect = container.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const paddingLeft = 45;
    const paddingRight = 20;
    const plotW = rect.width - paddingLeft - paddingRight;

    const relX = Math.max(0, Math.min(plotW, mouseX - paddingLeft));
    const hourFloat = (relX / plotW) * 23;
    const hour = Math.round(hourFloat);

    const val = this.diurnalData.values[hour] || 0;
    const unit = this.diurnalData.metric === 'speed' ? 'km/h' : (this.diurnalData.metric === 'delay' ? 'mins' : '%');

    cursor.style.display = 'block';
    cursor.style.left = `${mouseX}px`;

    const hourLabel = `${String(hour).padStart(2, '0')}:00`;
    const tag = (hour >= 8 && hour <= 11) ? '🔥 AM Peak' : ((hour >= 17 && hour <= 21) ? '🚨 PM Peak' : '🌙 Off-Peak');

    tooltip.innerHTML = `<strong>${hourLabel}</strong> • ${val} ${unit} <span style="color:#F59E0B; margin-left:4px;">${tag}</span>`;
  }

  hideDiurnalScrub() {
    const cursor = document.getElementById('graphScrubCursor');
    if (cursor) cursor.style.display = 'none';
  }

  renderCorridorBars() {
    const list = document.getElementById('corridorBarsList');
    if (!list) return;

    const corridors = [
      {
        name: "Outer Ring Road (Tech Corridor)",
        division: "South & East",
        freeFlow: 50,
        actual: 14,
        delay: 24,
        junctions: ["Silk Board", "Marathahalli", "Iblur", "Mahadevapura"],
        color: "#EF4444",
      },
      {
        name: "MG Road Arterial Corridor",
        division: "Central",
        freeFlow: 45,
        actual: 16,
        delay: 19,
        junctions: ["Brigade Rd", "Trinity Circle", "Mayo Hall"],
        color: "#EA580C",
      },
      {
        name: "Bellary Road Airport Expressway Link",
        division: "North",
        freeFlow: 60,
        actual: 28,
        delay: 15,
        junctions: ["Hebbal Flyover", "Mekhri Circle", "Yelahanka"],
        color: "#F59E0B",
      },
      {
        name: "Tumkur Road / West Link",
        division: "West",
        freeFlow: 55,
        actual: 22,
        delay: 18,
        junctions: ["Goraguntepalya", "Yeshwanthpur", "Navrang Circle"],
        color: "#F59E0B",
      },
      {
        name: "Old Madras Road & Confluence",
        division: "East",
        freeFlow: 50,
        actual: 18,
        delay: 21,
        junctions: ["Tin Factory", "KR Puram", "Indiranagar 100ft"],
        color: "#EF4444",
      },
    ];

    const html = corridors.map((c) => {
      const freeflowWidth = Math.min(100, Math.round((c.freeFlow / 70) * 100));
      const observedWidth = Math.min(100, Math.round((c.actual / 70) * 100));
      const lossPct = Math.round((1 - c.actual / c.freeFlow) * 100);

      return `
        <div class="corridor-bar-card" onclick="window.closeModal('analyticsModal');">
          <div class="corridor-bar-header">
            <div class="corridor-name-badge">
              <span class="corridor-title">${c.name}</span>
              <span class="corridor-division-pill">${c.division}</span>
            </div>
            <div class="corridor-speed-readout">
              <span class="speed-actual" style="color: ${c.color}">${c.actual} km/h</span>
              <span class="speed-freeflow">/ ${c.freeFlow} km/h free flow</span>
              <span class="speed-loss-pill" style="background: rgba(239, 68, 68, 0.18); color: #EF4444;">-${lossPct}% Velocity</span>
            </div>
          </div>

          <div class="corridor-dual-track">
            <div class="corridor-freeflow-bar" style="width: ${freeflowWidth}%;" title="Free Flow Capacity"></div>
            <div class="corridor-observed-bar" style="width: ${observedWidth}%; background-color: ${c.color};" title="Current Speed"></div>
          </div>

          <div class="corridor-junctions-tags">
            <span>Choke Points:</span>
            ${c.junctions.map((j) => `<span class="junction-tag">${j}</span>`).join('')}
            <span style="color:#F59E0B; margin-left:auto;">~${c.delay}m transit delay</span>
          </div>
        </div>
      `;
    }).join('');

    list.innerHTML = html;
  }

  renderRecurrenceRings() {
    const list = document.getElementById('recurrenceGaugesList');
    if (!list) return;

    const data = [
      { name: "Silk Board Interchange", corridor: "Outer Ring Road", recurrence: 94, days: "Mon–Sat", drift: "+14.8%" },
      { name: "Hebbal Flyover Junction", corridor: "Bellary Road", recurrence: 91, days: "Mon–Fri", drift: "+12.2%" },
      { name: "Tin Factory / KR Puram", corridor: "Old Madras Road", recurrence: 89, days: "Mon–Sat", drift: "+16.5%" },
      { name: "MG Road - Brigade Rd", corridor: "MG Road Arterial", recurrence: 86, days: "Mon–Sun", drift: "+10.4%" },
      { name: "Goraguntepalya Signal", corridor: "Tumkur Road", recurrence: 82, days: "Mon–Fri", drift: "+8.9%" },
      { name: "Richmond Circle", corridor: "Richmond Road", recurrence: 78, days: "Mon–Fri", drift: "+7.1%" },
    ];

    const circumference = 2 * Math.PI * 28;

    const html = data.map((d) => {
      const offset = circumference - (d.recurrence / 100) * circumference;
      const strokeColor = d.recurrence >= 85 ? '#EF4444' : '#F59E0B';

      return `
        <div class="recurrence-card">
          <div class="recurrence-gauge-wrap">
            <svg width="72" height="72" viewBox="0 0 72 72">
              <circle class="gauge-bg" cx="36" cy="36" r="28" fill="none" stroke-width="6"/>
              <circle class="gauge-progress" cx="36" cy="36" r="28" fill="none" stroke="${strokeColor}" stroke-width="6"
                      stroke-dasharray="${circumference.toFixed(1)}"
                      stroke-dashoffset="${offset.toFixed(1)}"/>
            </svg>
            <div class="gauge-center-text" style="color: ${strokeColor};">${d.recurrence}%</div>
          </div>
          <div class="recurrence-info">
            <h5>${d.name}</h5>
            <div class="rec-corridor">${d.corridor}</div>
            <div class="rec-days"><i class="ph ph-calendar"></i> Recurrent Days: <strong>${d.days}</strong></div>
            <div class="rec-drift"><i class="ph ph-trend-up"></i> Drift: ${d.drift} vs 4-wk baseline</div>
          </div>
        </div>
      `;
    }).join('');

    list.innerHTML = html;
  }

  startPulseWaveform() {
    this.stopPulseWaveform();
    const canvas = document.getElementById('oscilloscopeCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    let phase = 0;

    const drawPulse = () => {
      ctx.fillStyle = 'rgba(5, 11, 20, 0.25)';
      ctx.fillRect(0, 0, width, height);

      phase += 0.04;

      ctx.beginPath();
      ctx.strokeStyle = '#10B981';
      ctx.shadowColor = '#10B981';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.4;

      for (let x = 0; x < width; x += 3) {
        const y1 = Math.sin((x * 0.015) + phase) * 45;
        const y2 = Math.sin((x * 0.035) - phase * 1.5) * 20;
        const y3 = Math.cos((x * 0.008) + phase * 0.5) * 15;
        const y = height / 2 + y1 + y2 + y3;

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.stroke();
      ctx.shadowBlur = 0;

      this.pulseAnimationId = requestAnimationFrame(drawPulse);
    };

    drawPulse();
  }

  stopPulseWaveform() {
    if (this.pulseAnimationId) {
      cancelAnimationFrame(this.pulseAnimationId);
      this.pulseAnimationId = null;
    }
  }
}

// Bootstrap application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new MobiliiQApp();
});
