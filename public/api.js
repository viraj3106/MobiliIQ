/**
 * MobiliiQ — Frontend API & Resilient WebSocket Client
 * Handles REST requests, WebSocket telemetry streaming, and bounded offline fallback.
 */

export const Api = {
  baseUrl: window.location.origin,

  /**
   * Fetch health status
   */
  async getHealth() {
    try {
      const res = await fetch(`${this.baseUrl}/api/health`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[Api] Health check failed:', err.message);
      return null;
    }
  },

  /**
   * Fetch authoritative state snapshot
   */
  async getState() {
    try {
      const res = await fetch(`${this.baseUrl}/api/state`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[Api] Fetch state failed:', err.message);
      return null;
    }
  },

  /**
   * Submit dispatch request to nearest available unit
   */
  async dispatchUnit(hotspotId) {
    try {
      const res = await fetch(`${this.baseUrl}/api/dispatch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hotspotId })
      });
      const data = await res.json();
      return { ok: res.ok, status: res.status, data };
    } catch (err) {
      return {
        ok: false,
        status: 0,
        data: { error: 'Network Error', message: err.message || 'Failed to submit dispatch request' }
      };
    }
  },

  /**
   * Reset dispatches (for demo reset)
   */
  async resetDispatches() {
    try {
      const res = await fetch(`${this.baseUrl}/api/reset-dispatch`, { method: 'POST' });
      return await res.json();
    } catch (err) {
      console.warn('[Api] Reset dispatches failed:', err.message);
      return null;
    }
  },

  /**
   * Fetch temporal simulation state for a specific hour
   */
  async getTemporal(hour = 8, dayMode = 'Weekday') {
    try {
      const res = await fetch(`${this.baseUrl}/api/temporal?hour=${hour}&dayMode=${encodeURIComponent(dayMode)}`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[Api] Fetch temporal failed:', err.message);
      return null;
    }
  },

  /**
   * Fetch 7-day x 24-hour weekly recurrence matrix
   */
  async getWeeklyMatrix() {
    try {
      const res = await fetch(`${this.baseUrl}/api/matrix/weekly`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[Api] Fetch weekly matrix failed:', err.message);
      return null;
    }
  },

  /**
   * Fetch 30-minute predictive ML forecasts
   */
  async getPredictions() {
    try {
      const res = await fetch(`${this.baseUrl}/api/predictions`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[Api] Fetch predictions failed:', err.message);
      return null;
    }
  },

  /**
   * Fetch shift briefing handover report
   */
  async getBriefing() {
    try {
      const res = await fetch(`${this.baseUrl}/api/briefing`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[Api] Fetch briefing failed:', err.message);
      return null;
    }
  },

  /**
   * Fetch live external traffic provider status
   */
  async getProviderStatus() {
    try {
      const res = await fetch(`${this.baseUrl}/api/traffic/provider-status`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[Api] Fetch provider status failed:', err.message);
      return null;
    }
  },

  /**
   * Fetch historical observations for a junction
   */
  async getJunctionHistory(junctionId) {
    try {
      const res = await fetch(`${this.baseUrl}/api/junctions/${encodeURIComponent(junctionId)}/history`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[Api] Fetch junction history failed:', err.message);
      return null;
    }
  },

  /**
   * Fetch corridor-level congestion summaries
   */
  async getCorridorsAnalytics() {
    try {
      const res = await fetch(`${this.baseUrl}/api/analytics/corridors`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[Api] Fetch corridors failed:', err.message);
      return null;
    }
  },

  /**
   * Authenticate operator / admin session
   */
  async login(email, password) {
    try {
      const res = await fetch(`${this.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem('mobiliiq_auth_token', data.token);
      }
      return { ok: res.ok, status: res.status, data };
    } catch (err) {
      return { ok: false, status: 0, data: { error: 'Network Error', message: err.message } };
    }
  },

  /**
   * Worldwide Geocoding Search via OpenStreetMap Nominatim
   */
  async geocode(query) {
    if (!query || query.trim().length < 2) return [];
    try {
      const res = await fetch(`${this.baseUrl}/api/geocode?q=${encodeURIComponent(query.trim())}`);
      if (!res.ok) throw new Error(`Geocoding HTTP error ${res.status}`);
      const data = await res.json();
      return data.results || [];
    } catch (err) {
      console.warn('[Api] Geocoding error:', err.message);
      return [];
    }
  },

  /**
   * Fetch point traffic flow from TomTom Traffic API via backend proxy
   */
  async getTrafficFlow(lat, lon, name = '', corridor = '') {
    try {
      const url = `${this.baseUrl}/api/traffic/flow?lat=${lat}&lon=${lon}&name=${encodeURIComponent(name)}&corridor=${encodeURIComponent(corridor)}`;
      const res = await fetch(url);
      const data = await res.json();
      return data;
    } catch (err) {
      console.warn('[Api] Traffic flow fetch error:', err.message);
      return { configured: false, status: 'network_error', message: err.message, data: null };
    }
  },

  /**
   * Fetch traffic provider configuration and health status
   */
  async getTrafficStatus() {
    try {
      const res = await fetch(`${this.baseUrl}/api/traffic/status`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      return { configured: false, status: 'error', message: err.message };
    }
  },

  /**
   * Trigger direct CSV file download
   */
  downloadCsv() {
    window.location.href = `${this.baseUrl}/api/export/csv`;
  },

  /**
   * Emergency Green-Wave Corridor Clearing & Signal Preemption (TRAF-601 / EPIC-6)
   */
  async getGreenWave() {
    try {
      const res = await fetch(`${this.baseUrl}/api/greenwave`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[Api] getGreenWave error:', err.message);
      return { active: false, greenWave: null };
    }
  },

  async toggleGreenWave(action = 'ACTIVATE', corridorId = 'CORR-01') {
    try {
      const res = await fetch(`${this.baseUrl}/api/greenwave`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, corridorId })
      });
      return await res.json();
    } catch (err) {
      console.warn('[Api] toggleGreenWave error:', err.message);
      return { success: false, error: err.message };
    }
  },

  /**
   * Edge CCTV & Optical Flow Stream Telemetry (TRAF-701 / EPIC-7)
   */
  async getCctvStreams() {
    try {
      const res = await fetch(`${this.baseUrl}/api/cctv/streams`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[Api] getCctvStreams error:', err.message);
      return { success: false, streams: [] };
    }
  },

  async getCctvCamera(cameraId) {
    try {
      const res = await fetch(`${this.baseUrl}/api/cctv/${encodeURIComponent(cameraId)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[Api] getCctvCamera error:', err.message);
      return { success: false, camera: null };
    }
  },

  async updateCctvPtz(cameraId, ptzUpdate) {
    try {
      const res = await fetch(`${this.baseUrl}/api/cctv/${encodeURIComponent(cameraId)}/ptz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ptzUpdate)
      });
      return await res.json();
    } catch (err) {
      console.warn('[Api] updateCctvPtz error:', err.message);
      return { success: false, error: err.message };
    }
  }
};

/**
 * Resilient WebSocket Telemetry Manager
 */
export class TelemetryClient {
  constructor({ onMessage, onStatusChange }) {
    this.onMessage = onMessage || (() => { });
    this.onStatusChange = onStatusChange || (() => { });
    this.ws = null;
    this.retryAttempts = 0;
    this.maxRetryDelay = 10000;
    this.baseRetryDelay = 1000;
    this.reconnectTimer = null;
    this.pollFallbackTimer = null;
    this.isConnected = false;
    this.isManualClosed = false;
  }

  connect() {
    this.isManualClosed = false;
    this.clearTimers();

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;

    try {
      this.onStatusChange({ status: 'CONNECTING', label: 'CONNECTING...', color: '#F59E0B' });
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnected = true;
        this.retryAttempts = 0;
        this.stopPollingFallback();
        this.onStatusChange({
          status: 'CONNECTED',
          label: 'WEBSOCKET CONNECTED',
          color: '#10B981',
          simulated: true
        });
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          this.onMessage(message);
        } catch (err) {
          console.warn('[WS] Malformed message received:', event.data);
        }
      };

      this.ws.onerror = (err) => {
        console.warn('[WS] Socket encountered error:', err);
      };

      this.ws.onclose = (event) => {
        this.isConnected = false;
        if (!this.isManualClosed) {
          this.scheduleReconnect();
        }
      };
    } catch (err) {
      console.warn('[WS] Connection attempt failed:', err);
      this.scheduleReconnect();
    }
  }

  scheduleReconnect() {
    this.retryAttempts++;
    const delay = Math.min(
      this.baseRetryDelay * Math.pow(1.5, this.retryAttempts - 1),
      this.maxRetryDelay
    );

    this.onStatusChange({
      status: 'RECONNECTING',
      label: `RECONNECTING (${Math.round(delay / 1000)}s)...`,
      color: '#EA580C',
      simulated: true
    });

    // Start HTTP polling fallback while socket is offline
    this.startPollingFallback();

    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  startPollingFallback() {
    if (this.pollFallbackTimer) return;
    this.onStatusChange({
      status: 'FALLBACK',
      label: 'OFFLINE FALLBACK (HTTP REST)',
      color: '#3B82F6',
      simulated: true
    });

    this.pollFallbackTimer = setInterval(async () => {
      if (this.isConnected) return;
      const state = await Api.getState();
      if (state) {
        this.onMessage({ type: 'INIT_STATE', timestamp: Date.now(), payload: state });
      }
    }, 2500);
  }

  stopPollingFallback() {
    if (this.pollFallbackTimer) {
      clearInterval(this.pollFallbackTimer);
      this.pollFallbackTimer = null;
    }
  }

  clearTimers() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.stopPollingFallback();
  }

  disconnect() {
    this.isManualClosed = true;
    this.clearTimers();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.onStatusChange({ status: 'DISCONNECTED', label: 'OFFLINE', color: '#64748B' });
  }

  send(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(typeof data === 'string' ? data : JSON.stringify(data));
      return true;
    }
    return false;
  }
}
