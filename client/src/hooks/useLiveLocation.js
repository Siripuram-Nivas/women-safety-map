import { useEffect, useState } from 'react';

/**
 * Continuously tracks the user's position using watchPosition.
 * Cleans up the watcher on unmount.
 * Returns { location, error }.
 */
export default function useLiveLocation() {
    const [location, setLocation] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!navigator.geolocation) {
            setError('Geolocation not supported');
            return;
        }

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                setLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    name: 'Current Location',
                });
            },
            (err) => {
                console.warn('[useLiveLocation] Watch error:', err.message);
                setError(err.message || 'Unable to read location');
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 10000,
            }
        );

        return () => navigator.geolocation.clearWatch(watchId);
    }, []);

    return { location, error };
}
