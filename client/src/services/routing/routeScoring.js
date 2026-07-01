/**
 * Client-side route safety scoring.
 * Mirrors the formula used in the backend (server/index.js).
 *
 * Weights:
 *   60% — incident risk score (0-100)
 *   20% — distance (normalised to 20 km max)
 *   20% — duration (normalised to 60 min max)
 */

/**
 * Calculate a composite safety score for a route.
 * Lower score = safer / better.
 *
 * @param {{ risk: number, distance: number, duration: number }} params
 * @returns {number}
 */
export function calculateRouteScore({ risk, distance, duration }) {
    const distanceScore = Math.min(100, (distance / 20) * 100);
    const durationScore = Math.min(100, (duration / 60) * 100);
    const score = risk * 0.6 + distanceScore * 0.2 + durationScore * 0.2;
    return Math.round(score * 10) / 10;
}

/**
 * Return a human-readable safety label based on risk score.
 * @param {number} risk - 0 to 100
 * @returns {{ label: string, color: string }}
 */
export function getRiskLabel(risk) {
    if (risk <= 30) return { label: 'Low Risk', color: 'emerald' };
    if (risk <= 55) return { label: 'Medium Risk', color: 'amber' };
    if (risk <= 75) return { label: 'Elevated Risk', color: 'orange' };
    return { label: 'High Risk', color: 'red' };
}

/**
 * Sort an array of routes by composite score (safest first).
 * @param {Array} routes
 * @returns {Array}
 */
export function sortRoutesBySafety(routes) {
    return [...routes].sort((a, b) => {
        const scoreA = calculateRouteScore(a);
        const scoreB = calculateRouteScore(b);
        return scoreA - scoreB;
    });
}
