/**
 * Centralized Google Maps utility functions.
 * Use Leaflet/OSM for in-app rendering and Google Maps only for
 * navigation sharing / deep-linking (hybrid approach).
 */

/**
 * Open a coordinate pair in Google Maps (new tab).
 * @param {number} lat
 * @param {number} lng
 * @param {string} [label] - Optional place label shown in Maps
 */
export function openGoogleMaps(lat, lng, label = '') {
    const query = label
        ? `${encodeURIComponent(label)}/@${lat},${lng}`
        : `${lat},${lng}`;
    window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank', 'noopener');
}

/**
 * Open turn-by-turn directions in Google Maps (new tab).
 * @param {number} fromLat
 * @param {number} fromLng
 * @param {number} toLat
 * @param {number} toLng
 */
export function openDirections(fromLat, fromLng, toLat, toLng) {
    window.open(
        `https://www.google.com/maps/dir/${fromLat},${fromLng}/${toLat},${toLng}`,
        '_blank',
        'noopener'
    );
}

/**
 * Build a Google Maps share link string (for SOS messages).
 * @param {number} lat
 * @param {number} lng
 * @returns {string}
 */
export function buildMapsLink(lat, lng) {
    return `https://www.google.com/maps?q=${lat},${lng}`;
}
