/**
 * MobiliiQ — Real Geocoding & Real Traffic Flow Routes
 * Real location search via OpenStreetMap Nominatim + Real TomTom Traffic Flow
 */

const { Router } = require('express');
const { TomTomTrafficProvider } = require('../services/providers/tomtomTrafficProvider');

const router = Router();
const tomtomProvider = new TomTomTrafficProvider();

// In-memory geocode cache to respect Nominatim policy & speed up repeated searches
const geocodeCache = new Map();
const GEOCODE_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

/**
 * GET /api/geocode?q=...
 * Worldwide location search via OpenStreetMap Nominatim
 */
router.get('/geocode', async (req, res) => {
  const query = req.query.q;
  if (!query || typeof query !== 'string' || query.trim().length < 2) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Query parameter "q" must be a string with at least 2 characters.',
      results: []
    });
  }

  const cleanQuery = query.trim().toLowerCase();
  const cached = geocodeCache.get(cleanQuery);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json({
      source: 'cache',
      query: query.trim(),
      results: cached.data
    });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query.trim())}&format=json&limit=6&addressdetails=1`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'MobiliiQ-Traffic-Platform/1.0 (GIS Command Operations)',
        'Accept': 'application/json'
      },
      signal: AbortSignal.timeout(6000)
    });

    if (!response.ok) {
      throw new Error(`Geocoding service returned status ${response.status}`);
    }

    const data = await response.json();
    const formatted = (data || []).map(item => ({
      name: item.name || item.display_name.split(',')[0],
      displayName: item.display_name,
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon),
      type: item.type || item.class,
      importance: item.importance,
      boundingBox: item.boundingbox ? item.boundingbox.map(Number) : null,
      address: item.address || {}
    }));

    geocodeCache.set(cleanQuery, {
      expiresAt: Date.now() + GEOCODE_CACHE_TTL_MS,
      data: formatted
    });

    return res.json({
      source: 'nominatim-osm',
      query: query.trim(),
      results: formatted
    });
  } catch (err) {
    console.error('[Geocode API Error]', err.message);
    return res.status(503).json({
      error: 'Geocoding Service Unavailable',
      message: err.message,
      results: []
    });
  }
});

/**
 * GET /api/traffic/flow?lat=...&lon=...
 * Genuine point traffic flow query via TomTom Traffic Flow
 */
router.get('/traffic/flow', async (req, res) => {
  const lat = parseFloat(req.query.lat);
  const lon = parseFloat(req.query.lon);

  if (Number.isNaN(lat) || Number.isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Valid latitude (-90 to 90) and longitude (-180 to 180) required.',
      data: null
    });
  }

  const configStatus = await tomtomProvider.checkConfiguration();
  if (!configStatus.configured) {
    return res.status(200).json({
      configured: false,
      status: 'provider_not_configured',
      message: 'Live traffic provider not provisioned. To enable real traffic speeds, add TOMTOM_API_KEY to your .env file.',
      location: { lat, lon },
      data: null
    });
  }

  try {
    const rawFlow = await tomtomProvider.fetchPointFlow(lat, lon);
    const junctionId = `POINT-${lat.toFixed(4)}-${lon.toFixed(4)}`;
    const normalized = rawFlow ? tomtomProvider.normalizeObservation(junctionId, rawFlow) : null;

    return res.json({
      configured: true,
      status: 'active',
      location: { lat, lon },
      data: normalized,
      flowSegmentData: rawFlow
    });
  } catch (err) {
    console.error('[Traffic Flow Error]', err.message);
    return res.status(502).json({
      configured: true,
      status: 'provider_error',
      message: err.message,
      location: { lat, lon },
      data: null
    });
  }
});

/**
 * GET /api/traffic/status
 * Honest status of configured traffic providers
 */
router.get('/traffic/status', async (req, res) => {
  const configStatus = await tomtomProvider.checkConfiguration();
  res.json({
    provider: 'TomTom Traffic Flow API',
    configured: configStatus.configured,
    status: configStatus.status,
    details: configStatus.details,
    capabilities: {
      worldwideFlow: true,
      realSpeed: true,
      referenceFreeFlow: true,
      incidents: false
    },
    lastSuccess: tomtomProvider.lastSuccessTimestamp,
    stats: {
      requests: tomtomProvider.requestCount,
      successes: tomtomProvider.successCount,
      errors: tomtomProvider.errorCount
    }
  });
});

module.exports = router;
