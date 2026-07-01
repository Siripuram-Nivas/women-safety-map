import { useState, useCallback } from 'react';
import { getRoute } from '../api';
import { getCoordinates } from '../services/geoService';

/**
 * Encapsulates the route-calculation flow for RoutePlanner.
 *
 * Returns:
 *   route     — the calculated route object (or null)
 *   loading   — boolean
 *   error     — string error message (or '')
 *   fromCoords / toCoords — resolved coordinate objects
 *   calculate(fromInput, toInput) — async trigger
 *   reset()   — clear state
 */
export default function useRouteRecommendation() {
    const [route, setRoute] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [resolvedFrom, setResolvedFrom] = useState(null);
    const [resolvedTo, setResolvedTo] = useState(null);

    const calculate = useCallback(async (fromInput, toInput, pickedFromCoords = null) => {
        if (!fromInput || !toInput) {
            setError('Please enter both origin and destination.');
            return null;
        }

        setLoading(true);
        setError('');
        setRoute(null);

        try {
            // Resolve FROM — prefer already-picked coords, otherwise geocode
            let fromCoords = pickedFromCoords;
            if (!fromCoords) {
                if (fromInput === 'Current Location' || fromInput === 'My Location') {
                    fromCoords = await new Promise((resolve, reject) => {
                        navigator.geolocation.getCurrentPosition(
                            (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, name: fromInput }),
                            reject
                        );
                    });
                } else {
                    fromCoords = await getCoordinates(fromInput);
                    if (fromCoords) fromCoords.name = fromInput;
                }
            }

            const toCoords = await getCoordinates(toInput);
            if (toCoords) toCoords.name = toInput;

            if (!fromCoords || !toCoords) {
                setError('Could not resolve one or both locations. Try a more specific name.');
                return null;
            }

            if (
                Math.abs(fromCoords.lat - toCoords.lat) < 0.001 &&
                Math.abs(fromCoords.lng - toCoords.lng) < 0.001
            ) {
                setError('Start and destination cannot be the same location.');
                return null;
            }

            setResolvedFrom(fromCoords);
            setResolvedTo(toCoords);

            const result = await getRoute(fromCoords, toCoords);
            if (!result) {
                setError('Unable to calculate a route. Please try different locations.');
                return null;
            }

            setRoute(result);
            return result;
        } catch (err) {
            console.error('[useRouteRecommendation]', err);
            setError('Something went wrong. Please try again.');
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    const reset = useCallback(() => {
        setRoute(null);
        setError('');
        setResolvedFrom(null);
        setResolvedTo(null);
    }, []);

    return { route, loading, error, resolvedFrom, resolvedTo, calculate, reset };
}
