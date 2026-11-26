/**
 * MobiliiQ — Input Validation & Security Utilities
 * Rule-based validation for coordinates, request bodies, and WebSocket origins.
 */

const ALLOWED_ORIGINS = [
  'http://localhost:3001',
  'http://127.0.0.1:3001',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
];

/**
 * Validates Bengaluru metropolitan bounding box
 * Lat: 12.80 to 13.20 N
 * Lng: 77.40 to 77.80 E
 */
function isValidBengaluruCoordinate(lat, lng) {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    !isNaN(lat) &&
    !isNaN(lng) &&
    lat >= 12.80 &&
    lat <= 13.20 &&
    lng >= 77.40 &&
    lng <= 77.80
  );
}

/**
 * Validates dispatch request payload
 */
function validateDispatchRequest(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body must be a valid JSON object' };
  }
  const { hotspotId } = body;
  if (!hotspotId || typeof hotspotId !== 'string' || hotspotId.trim().length === 0) {
    return { valid: false, error: 'Field "hotspotId" is required and must be a non-empty string' };
  }
  // Max length to prevent injection or memory attacks
  if (hotspotId.length > 64) {
    return { valid: false, error: 'Field "hotspotId" exceeds maximum allowed length of 64 characters' };
  }
  return { valid: true, hotspotId: hotspotId.trim() };
}

/**
 * Validates origin for WebSocket connections
 */
function isAllowedOrigin(origin) {
  if (!origin) return true; // Direct non-browser clients or local test runner
  try {
    const url = new URL(origin);
    const hostWithPort = `${url.protocol}//${url.host}`;
    return ALLOWED_ORIGINS.includes(hostWithPort) || url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  } catch (e) {
    return false;
  }
}

/**
 * Sanitize strings for safe text display
 */
function sanitizeString(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>'"&]/g, '');
}

module.exports = {
  isValidBengaluruCoordinate,
  validateDispatchRequest,
  isAllowedOrigin,
  sanitizeString,
  ALLOWED_ORIGINS
};
