import { useState, useEffect, useRef } from 'react';

export default function LocationSearch({ onSelect }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const wrapperRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (!query || query.length < 3) {
            setResults([]);
            return;
        }

        const delayDebounceFn = setTimeout(async () => {
            setLoading(true);
            try {
                const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`);
                const data = await res.json();
                setResults(data);
            } catch (error) {
                console.error("Geocoding failed:", error);
            } finally {
                setLoading(false);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [query]);

    return (
        <div ref={wrapperRef} className="relative w-full">
            <input
                type="text"
                placeholder="Search any location (worldwide)…"
                value={query}
                onChange={(e) => {
                    setQuery(e.target.value);
                    setIsOpen(true);
                }}
                onFocus={() => {
                    if (results.length > 0) setIsOpen(true);
                }}
                className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none"
            />
            {loading && (
                <div className="absolute right-4 top-3.5 h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600"></div>
            )}
            {isOpen && results.length > 0 && (
                <ul className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-200 bg-white shadow-lg">
                    {results.map((result) => (
                        <li
                            key={result.place_id}
                            className="cursor-pointer px-4 py-3 hover:bg-slate-50 border-b border-slate-100 last:border-0"
                            onClick={() => {
                                setQuery(result.display_name);
                                setIsOpen(false);
                                onSelect({
                                    lat: parseFloat(result.lat),
                                    lng: parseFloat(result.lon),
                                    name: result.display_name,
                                });
                            }}
                        >
                            <span className="block text-sm font-medium text-slate-900 truncate">
                                {result.display_name.split(',')[0]}
                            </span>
                            <span className="block text-xs text-slate-500 truncate mt-0.5">
                                {result.display_name}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
