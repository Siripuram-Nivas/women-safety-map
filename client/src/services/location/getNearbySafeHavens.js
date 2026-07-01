/**
 * Filter and sort safe havens by proximity to the user.
 * Uses Euclidean distance on lat/lng (sufficient for city-scale distances).
 * 1 degree ≈ 111 km, so multiply by 111 to get approximate km.
 */

/**
 * Return the closest safe havens to the user, sorted by distance.
 *
 * @param {{ lat: number, lng: number }} user - User's current coordinates
 * @param {Array<{ lat: number, lng: number, name: string, type: string }>} places - All safe havens
 * @param {number} [limit=6] - Maximum number to return
 * @returns {Array} Sorted safe havens with `distanceKm` added
 */
export function getNearbySafeHavens(user, places, limit = 6) {
    if (!user || !Array.isArray(places)) return [];

    return places
        .filter((p) => p.lat != null && p.lng != null)
        .map((place) => {
            const dLat = user.lat - place.lat;
            const dLng = user.lng - place.lng;
            const distanceKm = Math.sqrt(dLat * dLat + dLng * dLng) * 111;
            return { ...place, distanceKm };
        })
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, limit);
}

/**
 * Category definitions for the Safe Havens filter tabs.
 */
export const HAVEN_CATEGORIES = [
    { id: 'all', label: 'All', icon: '🗺️' },
    { id: 'Police', label: 'Police', icon: '🚔' },
    { id: 'Hospital', label: 'Hospital', icon: '🏥' },
    { id: 'Pharmacy', label: 'Pharmacy', icon: '💊' },
    { id: 'Cafe', label: '24×7 Cafe', icon: '☕' },
    { id: 'Women Help', label: 'Women Help', icon: '🤝' },
    { id: 'Metro', label: 'Metro', icon: '🚇' },
];
