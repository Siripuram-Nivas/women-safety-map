import { useEffect, useMemo, useState } from 'react';
import { fetchSafeHavens } from '../api';
import { getNearbySafeHavens } from '../services/location/getNearbySafeHavens';

/** Hyderabad-region fallback safe havens (used when backend is offline) */
const FALLBACK_SAFE_HAVENS = [
    { id: 'f1', name: 'Apollo Hospital', address: 'Jubilee Hills, Hyderabad', type: 'Hospital', lat: 17.4317, lng: 78.4073 },
    { id: 'f2', name: 'Banjara Hills Police Station', address: 'Road No.1, Banjara Hills', type: 'Police', lat: 17.4156, lng: 78.4445 },
    { id: 'f3', name: '24×7 Cafe Madhapur', address: 'Hitech City, Madhapur', type: 'Cafe', lat: 17.4484, lng: 78.3909 },
    { id: 'f4', name: 'Yashoda Hospitals', address: 'Somajiguda, Hyderabad', type: 'Hospital', lat: 17.4239, lng: 78.4534 },
    { id: 'f5', name: 'Secunderabad Police Station', address: 'Secunderabad', type: 'Police', lat: 17.4399, lng: 78.4983 },
    { id: 'f6', name: 'MedPlus Pharmacy', address: 'Ameerpet, Hyderabad', type: 'Pharmacy', lat: 17.4374, lng: 78.4487 },
    { id: 'f7', name: 'iCall Women Help Desk', address: 'Begumpet, Hyderabad', type: 'Women Help', lat: 17.4430, lng: 78.4671 },
    { id: 'f8', name: 'Ameerpet Metro Station', address: 'Ameerpet', type: 'Metro', lat: 17.4371, lng: 78.4484 },
    { id: 'f9', name: 'LB Nagar Metro Station', address: 'LB Nagar', type: 'Metro', lat: 17.3461, lng: 78.5538 },
];

/**
 * Fetches safe havens from the backend (with fallback) and provides
 * nearby filtering based on user's live location.
 *
 * @param {{ lat: number, lng: number } | null} liveLocation
 * @param {string} [categoryFilter='all']
 */
export default function useSafeHavens(liveLocation, categoryFilter = 'all') {
    const [allHavens, setAllHavens] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSafeHavens()
            .then((data) => {
                const list = data?.safeHavens?.length ? data.safeHavens : FALLBACK_SAFE_HAVENS;
                setAllHavens(list);
            })
            .catch(() => setAllHavens(FALLBACK_SAFE_HAVENS))
            .finally(() => setLoading(false));
    }, []);

    const filtered = useMemo(() => {
        if (categoryFilter === 'all') return allHavens;
        return allHavens.filter((h) =>
            h.type?.toLowerCase().includes(categoryFilter.toLowerCase())
        );
    }, [allHavens, categoryFilter]);

    const nearby = useMemo(() => {
        if (!liveLocation) return filtered;
        const sorted = getNearbySafeHavens(liveLocation, filtered, 20);
        return sorted.length ? sorted : filtered;
    }, [filtered, liveLocation]);

    return { havens: nearby, loading };
}
