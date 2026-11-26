/**
 * MobiliiQ — Leaflet Map Engine
 * Reusable map instances, smooth marker kinematics, and corridor styling.
 */

export class MobiliiQMap {
  constructor({ containerId, onHotspotSelect, onUnitSelect }) {
    this.containerId = containerId;
    this.onHotspotSelect = onHotspotSelect || (() => {});
    this.onUnitSelect = onUnitSelect || (() => {});

    this.map = null;
    this.corridorLayers = new Map();
    this.hotspotMarkers = new Map();
    this.unitMarkers = new Map();
    this.dispatchRouteLines = new Map();
    this.selectedHotspotId = null;
    this.greenWaveLayer = null;
    this.greenWaveMarkers = [];

    this.initMap();
  }

  initMap() {
    const el = document.getElementById(this.containerId);
    if (!el) {
      console.error(`Map container #${this.containerId} not found`);
      return;
    }

    if (typeof L === 'undefined') {
      console.warn('Leaflet (L) is not ready yet, retrying in 100ms...');
      setTimeout(() => this.initMap(), 100);
      return;
    }

    // Centered on Bengaluru Central (MG Road / Richmond Area)
    this.map = L.map(this.containerId, {
      center: [12.9716, 77.5946],
      zoom: 13,
      zoomControl: true,
      attributionControl: true
    });

    // Clean Light Enterprise GIS Tiles (Esri World Street Map - High resolution, zero watermark)
    const esriStreetUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';
    const osmStandardUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

    let activeTileLayer = L.tileLayer(esriStreetUrl, {
      attribution: '&copy; <a href="https://www.esri.com/">Esri</a>, OpenStreetMap contributors',
      maxZoom: 18
    });

    let hasFallenBack = false;
    activeTileLayer.on('tileerror', () => {
      if (!hasFallenBack && this.map) {
        hasFallenBack = true;
        console.warn('Switching to OpenStreetMap standard tiles fallback...');
        try {
          this.map.removeLayer(activeTileLayer);
        } catch (e) {}

        L.tileLayer(osmStandardUrl, {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19
        }).addTo(this.map);
      }
    });

    activeTileLayer.addTo(this.map);

    // Defensive dimension invalidation cycles for reliable tile rendering
    [100, 300, 600, 1200].forEach((ms) => {
      setTimeout(() => {
        if (this.map) this.map.invalidateSize();
      }, ms);
    });
  }

  invalidateSize() {
    if (this.map) {
      this.map.invalidateSize();
    }
  }

  /**
   * Severity to color palette
   */
  getSeverityColor(severity) {
    switch (severity) {
      case 'Critical': return '#FB7185'; // Critical Rose
      case 'High':     return '#FB923C'; // High Amber/Orange
      case 'Moderate': return '#FBBF24'; // Warning Yellow
      case 'Low':      return '#34D399'; // Success Green
      default:         return '#94A3B8';
    }
  }

  /**
   * Render or update Bengaluru arterial corridor polylines
   */
  renderCorridors(corridors) {
    if (!corridors || !this.map) return;

    corridors.forEach((corridor) => {
      const existing = this.corridorLayers.get(corridor.id);
      const color = corridor.color || '#3B82F6';

      if (!existing) {
        const polyline = L.polyline(corridor.path, {
          color: color,
          weight: 5,
          opacity: 0.75,
          lineJoin: 'round',
          dashArray: null
        }).addTo(this.map);

        polyline.bindTooltip(`<strong>${corridor.name}</strong><br>Division: ${corridor.division}`, {
          sticky: true,
          direction: 'top'
        });

        this.corridorLayers.set(corridor.id, polyline);
      } else {
        existing.setLatLngs(corridor.path);
      }
    });
  }

  /**
   * Render or update Hotspot circle markers (reusing instances)
   */
  renderHotspots(hotspots) {
    if (!hotspots || !this.map) return;

    hotspots.forEach((h) => {
      const color = this.getSeverityColor(h.severity);
      const isSelected = h.id === this.selectedHotspotId;
      const radius = isSelected ? 12 : 9;

      let marker = this.hotspotMarkers.get(h.id);

      if (!marker) {
        // Create custom HTML pulsing divIcon
        const icon = L.divIcon({
          className: 'custom-hotspot-marker',
          html: `
            <div class="hotspot-pin ${h.severity.toLowerCase()} ${isSelected ? 'selected' : ''}" id="marker-${h.id}">
              <div class="pin-ring" style="border-color: ${color};"></div>
              <div class="pin-dot" style="background-color: ${color};"></div>
            </div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });

        marker = L.marker([h.lat, h.lng], { icon }).addTo(this.map);

        marker.on('click', () => {
          this.selectHotspot(h.id, true);
          this.onHotspotSelect(h.id);
        });

        this.hotspotMarkers.set(h.id, marker);
      } else {
        // Reuse marker by updating position and icon style
        marker.setLatLng([h.lat, h.lng]);
        const pinEl = document.getElementById(`marker-${h.id}`);
        if (pinEl) {
          pinEl.className = `hotspot-pin ${h.severity.toLowerCase()} ${isSelected ? 'selected' : ''}`;
        }
      }

      // Update popup content
      marker.bindPopup(`
        <div class="map-popup-card">
          <div class="popup-title">${h.name}</div>
          <div class="popup-corridor">${h.corridor}</div>
          <div class="popup-metrics">
            <span class="popup-badge" style="background:${color}22; color:${color}; border:1px solid ${color}44;">
              ${h.severity} (${h.congestionScore})
            </span>
            <span class="popup-priority">Priority: <strong>${h.priorityScore}</strong></span>
          </div>
          <div class="popup-details">
            <div>Speed: <strong>${h.avgSpeedKmh || 12} km/h</strong></div>
            <div>Trend: <strong>${h.trend || 'Stable'}</strong></div>
          </div>
          <button class="popup-dispatch-btn" onclick="window.dispatchHotspotFromMap('${h.id}')">
            Dispatch Nearest Patrol
          </button>
        </div>
      `, { offset: [0, -10] });
    });
  }

  /**
   * Render or update Simulated Field Units (reusing instances + rotating heading)
   */
  renderUnits(units) {
    if (!units || !this.map) return;

    units.forEach((u) => {
      let marker = this.unitMarkers.get(u.id);
      const isAssigned = u.status === 'ASSIGNED' || u.status === 'EN_ROUTE';
      const uType = u.type || 'cruiser';

      if (!marker) {
        const icon = L.divIcon({
          className: 'custom-unit-dot-marker',
          html: `
            <div class="unit-dot-wrap ${uType} ${isAssigned ? 'assigned' : ''}" id="unit-icon-${u.id}" title="${u.callsign} • ${u.officer} (${u.status})">
              <div class="unit-dot-pulse"></div>
              <div class="unit-dot-core">
                <div class="unit-dot-heading-pip" style="transform: rotate(${u.heading || 0}deg);"></div>
              </div>
              <div class="unit-dot-tag">${u.callsign}</div>
            </div>
          `,
          iconSize: [26, 26],
          iconAnchor: [13, 13]
        });

        marker = L.marker([u.lat, u.lng], { icon, zIndexOffset: 500 }).addTo(this.map);

        marker.on('click', () => {
          this.onUnitSelect(u.id);
        });

        this.unitMarkers.set(u.id, marker);
      } else {
        // REUSE marker: update LatLng without recreation
        marker.setLatLng([u.lat, u.lng]);

        // Smoothly rotate the directional heading pip
        const wrapEl = document.getElementById(`unit-icon-${u.id}`);
        if (wrapEl) {
          const pipEl = wrapEl.querySelector('.unit-dot-heading-pip');
          if (pipEl) {
            pipEl.style.transform = `rotate(${u.heading || 0}deg)`;
          }
          if (isAssigned) {
            wrapEl.classList.add('assigned');
          } else {
            wrapEl.classList.remove('assigned');
          }
        }
      }

      // Update unit popup
      marker.bindPopup(`
        <div class="unit-popup-card">
          <div class="unit-popup-header">
            <strong>${u.callsign}</strong>
            <span class="badge ${isAssigned ? 'badge-assigned' : 'badge-available'}">${u.status}</span>
          </div>
          <div class="unit-popup-body">
            <div>Officer: <strong>${u.officer} (${u.badge})</strong></div>
            <div>Corridor: ${u.corridor}</div>
            <div>Speed: <strong>${u.speedKmh} km/h</strong> • Heading: <strong>${u.heading}°</strong></div>
            <div>Fuel: <strong>${u.fuelPct}%</strong></div>
            ${u.currentAssignment ? `
              <div class="assignment-callout">
                Assigned to: <strong>${u.currentAssignment.hotspotName}</strong><br>
                ETA: <strong>${u.currentAssignment.etaMinutes} mins</strong> (${u.currentAssignment.distanceKm} km)
              </div>
            ` : ''}
          </div>
        </div>
      `, { offset: [0, -12] });
    });
  }

  /**
   * Renders animated route line for dispatched unit
   */
  renderDispatchRoutes(units, hotspots) {
    if (!this.map) return;

    // Clear previous route lines
    this.dispatchRouteLines.forEach((line) => line.remove());
    this.dispatchRouteLines.clear();

    units.forEach((u) => {
      if ((u.status === 'ASSIGNED' || u.status === 'EN_ROUTE') && u.currentAssignment) {
        const target = hotspots.find(h => h.id === u.currentAssignment.hotspotId);
        if (target) {
          const line = L.polyline([[u.lat, u.lng], [target.lat, target.lng]], {
            color: '#EA580C',
            weight: 3,
            dashArray: '6, 8',
            opacity: 0.9
          }).addTo(this.map);

          this.dispatchRouteLines.set(u.id, line);
        }
      }
    });
  }

  /**
   * Programmatically select hotspot and pan
   */
  selectHotspot(hotspotId, panTo = true) {
    this.selectedHotspotId = hotspotId;

    // Highlight marker
    this.hotspotMarkers.forEach((marker, id) => {
      const pinEl = document.getElementById(`marker-${id}`);
      if (pinEl) {
        if (id === hotspotId) {
          pinEl.classList.add('selected');
        } else {
          pinEl.classList.remove('selected');
        }
      }
    });

    if (panTo) {
      const selectedMarker = this.hotspotMarkers.get(hotspotId);
      if (selectedMarker) {
        this.map.flyTo(selectedMarker.getLatLng(), 14, { duration: 0.8 });
      }
    }
  }

  /**
   * Fly directly to given coordinates
   */
  flyTo(lat, lng, zoom = 14) {
    if (this.map && typeof lat === 'number' && typeof lng === 'number') {
      this.map.flyTo([lat, lng], zoom, { duration: 0.8 });
    }
  }

  /**
   * Filter visible markers by division and severity
   */
  filterMarkers(hotspots, divisionFilter = 'ALL', severityFilter = 'ALL', searchQuery = '') {
    const q = (searchQuery || '').trim().toLowerCase();

    hotspots.forEach(h => {
      const marker = this.hotspotMarkers.get(h.id);
      if (!marker) return;

      const matchesDiv = divisionFilter === 'ALL' || h.division === divisionFilter;
      const matchesSev = severityFilter === 'ALL' || h.severity === severityFilter;
      const matchesSearch = !q || h.name.toLowerCase().includes(q) || h.corridor.toLowerCase().includes(q) || h.division.toLowerCase().includes(q);

      if (matchesDiv && matchesSev && matchesSearch) {
        if (!this.map.hasLayer(marker)) marker.addTo(this.map);
      } else {
        if (this.map.hasLayer(marker)) marker.remove();
      }
    });
  }

  /**
   * Toggle Heatmap circles overlay
   */
  toggleHeatmap(hotspots, isVisible) {
    if (!this.heatmapCircles) this.heatmapCircles = [];

    // Clear existing
    this.heatmapCircles.forEach(c => c.remove());
    this.heatmapCircles = [];

    if (!isVisible || !this.map) return;

    hotspots.forEach(h => {
      if (h.congestionScore >= 50) {
        const radius = Math.min(1800, Math.max(600, h.congestionScore * 18));
        const color = this.getSeverityColor(h.severity);
        const circle = L.circle([h.lat, h.lng], {
          color: color,
          fillColor: color,
          fillOpacity: 0.22,
          weight: 1,
          radius: radius
        }).addTo(this.map);
        this.heatmapCircles.push(circle);
      }
    });
  }

  /**
   * Drops a prominent searched location marker and flies to it
   */
  setSearchedLocation(lat, lon, name = '', details = {}) {
    if (!this.map) return;

    if (this.searchedLocationMarker) {
      this.searchedLocationMarker.remove();
      this.searchedLocationMarker = null;
    }

    const icon = L.divIcon({
      className: 'searched-location-pin-wrap',
      html: `
        <div class="search-pin-pulse">
          <div class="search-pin-halo"></div>
          <div class="search-pin-core"><i class="ph-fill ph-map-pin"></i></div>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 36]
    });

    this.searchedLocationMarker = L.marker([lat, lon], { icon, zIndexOffset: 1000 }).addTo(this.map);

    const displayName = name || `Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}`;
    this.searchedLocationMarker.bindPopup(`
      <div class="map-popup-card">
        <div class="popup-title"><i class="ph-fill ph-map-pin-line" style="color:#2563EB;"></i> ${displayName}</div>
        <div class="popup-corridor">${details.address ? (details.address.city || details.address.state || details.address.country || '') : 'Geocoded Target'}</div>
        <div class="popup-details" style="margin-top:6px;">
          <div>Coordinates: <strong>${lat.toFixed(4)}° N, ${lon.toFixed(4)}° E</strong></div>
        </div>
        <button class="popup-dispatch-btn" onclick="window.queryTrafficForLocation(${lat}, ${lon}, '${encodeURIComponent(displayName)}')">
          Inspect Real-Time Traffic
        </button>
      </div>
    `, { offset: [0, -25] }).openPopup();

    this.map.flyTo([lat, lon], 14, { duration: 1.2 });
  }

  /**
   * Browser Geolocation API locate me
   */
  locateUser(onSuccess = () => {}, onError = () => {}) {
    if (!navigator.geolocation) {
      onError(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        if (!this.map) return;

        if (this.userLocationMarker) {
          this.userLocationMarker.remove();
        }
        if (this.userAccuracyCircle) {
          this.userAccuracyCircle.remove();
        }

        const icon = L.divIcon({
          className: 'user-location-pin',
          html: `<div class="user-gps-dot"><div class="user-gps-ping"></div></div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });

        this.userLocationMarker = L.marker([latitude, longitude], { icon, zIndexOffset: 999 }).addTo(this.map);
        this.userAccuracyCircle = L.circle([latitude, longitude], {
          radius: Math.min(accuracy || 200, 1000),
          color: '#2563EB',
          fillColor: '#3B82F6',
          fillOpacity: 0.12,
          weight: 1
        }).addTo(this.map);

        this.userLocationMarker.bindPopup(`
          <div class="map-popup-card">
            <div class="popup-title">Your Current Position</div>
            <div class="popup-corridor">Accuracy: &plusmn;${Math.round(accuracy)}m</div>
            <button class="popup-dispatch-btn" onclick="window.queryTrafficForLocation(${latitude}, ${longitude}, 'My Current Location')">
              Check Traffic Around Me
            </button>
          </div>
        `);

        this.map.flyTo([latitude, longitude], 14, { duration: 1 });
        onSuccess({ latitude, longitude, accuracy });
      },
      (err) => {
        console.warn('[Geolocation Error]', err.message);
        onError(err);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  /**
   * Reset map view to Bengaluru arterial extent
   */
  resetView() {
    if (this.map) {
      this.map.setView([12.9716, 77.5946], 12.5, { animate: true });
    }
  }

  invalidateSize() {
    if (this.map) {
      this.map.invalidateSize();
    }
  }

  /**
   * Activate or Deactivate Emergency Green-Wave Corridor (TRAF-601)
   */
  setGreenWaveActive(active, greenWaveData = null, corridors = []) {
    // Clean up existing green wave layers
    if (this.greenWaveLayer && this.map) {
      try { this.map.removeLayer(this.greenWaveLayer); } catch(e){}
      this.greenWaveLayer = null;
    }
    if (this.greenWaveMarkers && this.greenWaveMarkers.length && this.map) {
      this.greenWaveMarkers.forEach(m => {
        try { this.map.removeLayer(m); } catch(e){}
      });
      this.greenWaveMarkers = [];
    }

    if (!active || !this.map) return;

    // Find path for target corridor (default: MG Road / Richmond Arterial link)
    const corridorId = greenWaveData?.corridorId || 'CORR-01';
    let path = null;
    if (corridors && corridors.length) {
      const c = corridors.find(item => item.id === corridorId);
      if (c && c.path) path = c.path;
    }
    if (!path) {
      path = [
        [12.9756, 77.6066], // Trinity Circle
        [12.9742, 77.6012], // Mayo Hall
        [12.9734, 77.5978], // Brigade Junction
        [12.9716, 77.5946], // MG Road Metro
        [12.9660, 77.5910], // Richmond Circle
        [12.9620, 77.5850]  // Victoria Hospital Emergency Trauma Gate
      ];
    }

    // Animated glowing emerald laser polyline
    this.greenWaveLayer = L.polyline(path, {
      color: '#10B981',
      weight: 8,
      opacity: 0.95,
      className: 'greenwave-laser-line',
      lineJoin: 'round'
    }).addTo(this.map);

    this.greenWaveLayer.bindTooltip('<strong>⚡ EMERGENCY GREEN-WAVE ACTIVE</strong><br>Corridor Cleared · 6 Signals Locked', {
      permanent: true,
      direction: 'top',
      className: 'greenwave-tooltip'
    });

    // Start Beacon & Hospital Destination Beacon
    const startBeacon = L.circleMarker(path[0], {
      radius: 10,
      color: '#10B981',
      fillColor: '#FFFFFF',
      fillOpacity: 1,
      weight: 3
    }).addTo(this.map);
    startBeacon.bindTooltip('🚑 Priority Origin: MG Road', { permanent: false });

    const hospitalBeacon = L.circleMarker(path[path.length - 1], {
      radius: 13,
      color: '#EF4444',
      fillColor: '#10B981',
      fillOpacity: 0.9,
      weight: 4
    }).addTo(this.map);
    hospitalBeacon.bindTooltip('🏥 Victoria Hospital Emergency Trauma Center', {
      permanent: true,
      direction: 'bottom'
    });

    this.greenWaveMarkers = [startBeacon, hospitalBeacon];

    // Smoothly pan & zoom to the green wave corridor
    try {
      this.map.fitBounds(this.greenWaveLayer.getBounds(), { padding: [60, 60], maxZoom: 15 });
    } catch(e){}
  }
}


