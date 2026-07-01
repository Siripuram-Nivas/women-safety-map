import { useEffect, useState } from 'react';
import RouteCard from '../components/RouteCard';
import LocationSearch from '../components/LocationSearch';
import { useAppContext } from '../context/AppContext';
import useRouteRecommendation from '../hooks/useRouteRecommendation';
import { openDirections } from '../services/maps/mapUtils';

export default function RoutePlanner() {
    const { liveLocation } = useAppContext();
    const { route, loading, error, resolvedFrom, resolvedTo, calculate, reset } = useRouteRecommendation();

    const [fromInput, setFromInput] = useState('');
    const [toInput, setToInput] = useState('');
    // pickedFromCoords — set when user uses the LocationSearch picker or live location button
    const [pickedFromCoords, setPickedFromCoords] = useState(null);

    // Pre-fill origin with live location when available
    useEffect(() => {
        if (liveLocation && !fromInput) {
            setFromInput('Current Location');
            setPickedFromCoords(liveLocation);
        }
    }, [liveLocation, fromInput]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        await calculate(fromInput, toInput, pickedFromCoords);
    };

    const handleUseMyLocation = () => {
        if (!navigator.geolocation) { alert('Geolocation not supported'); return; }
        navigator.geolocation.getCurrentPosition((pos) => {
            const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude, name: 'My Location' };
            setPickedFromCoords(coords);
            setFromInput('My Location');
        });
    };

    return (
        <div className="space-y-6">
            <section className="grid gap-6 xl:grid-cols-[0.95fr_0.8fr]">
                {/* ── Form panel ─────────────────────────────────── */}
                <div className="rounded-[32px] border border-slate-200 bg-slate-50 p-6 shadow-sm">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-sm uppercase tracking-[0.25em] text-brand-700">Route planner</p>
                            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Choose the safest path</h2>
                        </div>
                        <p className="max-w-xs text-sm text-slate-500">Routes ranked by incident severity, distance, and duration.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        {/* FROM */}
                        <div>
                            <h3 className="font-semibold mb-2 text-slate-900">From</h3>
                            <input
                                type="text"
                                placeholder="Enter origin location"
                                value={fromInput}
                                onChange={(e) => { setFromInput(e.target.value); setPickedFromCoords(null); }}
                                className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none"
                            />
                            <LocationSearch onSelect={(coords) => { setPickedFromCoords(coords); setFromInput(coords.name || ''); }} />
                            <button type="button" onClick={handleUseMyLocation} className="mt-2 text-sm text-brand-600 hover:underline">
                                📍 Use my current location
                            </button>
                            {pickedFromCoords && (
                                <p className="mt-1 text-xs text-slate-400">✓ Coordinates locked: {pickedFromCoords.lat.toFixed(4)}, {pickedFromCoords.lng.toFixed(4)}</p>
                            )}
                        </div>

                        {/* TO */}
                        <div>
                            <h3 className="font-semibold mt-4 mb-2 text-slate-900">To</h3>
                            <input
                                type="text"
                                placeholder="Enter destination"
                                value={toInput}
                                onChange={(e) => setToInput(e.target.value)}
                                className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none"
                            />
                            <LocationSearch onSelect={(coords) => setToInput(coords.name || '')} />
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={!fromInput || !toInput || loading}
                                className="flex-1 rounded-3xl bg-brand-600 px-6 py-4 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300 transition"
                            >
                                {loading ? 'Calculating…' : 'Find safest route'}
                            </button>
                            {route && (
                                <button type="button" onClick={reset} className="rounded-3xl border border-slate-200 bg-white px-4 py-4 text-sm text-slate-600 hover:bg-slate-50 transition">
                                    Clear
                                </button>
                            )}
                        </div>
                    </form>

                    {/* Status box */}
                    <div className="mt-5 rounded-[28px] border border-slate-200 bg-white p-4">
                        {error && <p className="text-sm text-red-600 bg-red-50 rounded-2xl p-3">{error}</p>}
                        {!error && !route && (
                            <p className="text-sm text-slate-500">Enter a start and destination to calculate the safest route.</p>
                        )}
                        {route && !error && (
                            <p className="text-sm text-emerald-700 font-medium">✅ Route calculated successfully!</p>
                        )}
                    </div>
                </div>

                {/* ── Sidebar guidance ───────────────────────────── */}
                <aside className="space-y-4">
                    <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                        <p className="text-sm uppercase tracking-[0.25em] text-brand-700">Planning guidance</p>
                        <div className="mt-5 space-y-4 text-sm text-slate-600">
                            <p>Use nearby safe havens to shorten route risk exposure.</p>
                            <p>The tool favors routes with fewer reported incidents and improved lighting.</p>
                            <p>Green route is safest; orange and red routes are alternatives with higher risk.</p>
                        </div>
                    </div>

                    <div className="rounded-[32px] border border-slate-200 bg-slate-50 p-6 shadow-sm">
                        <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Recent route alerts</p>
                        <div className="mt-4 space-y-3">
                            <div className="rounded-3xl bg-white p-4 shadow-sm">
                                <p className="text-sm font-semibold text-slate-900">Poor lighting near Secunderabad</p>
                                <p className="mt-1 text-sm text-slate-600">Consider avoiding the inner market route between 8pm–11pm.</p>
                            </div>
                            <div className="rounded-3xl bg-white p-4 shadow-sm">
                                <p className="text-sm font-semibold text-slate-900">Suspicious activity on NH365</p>
                                <p className="mt-1 text-sm text-slate-600">Alternative route through Jubilee Hills offers lower incident exposure.</p>
                            </div>
                        </div>
                    </div>
                </aside>
            </section>

            {/* ── Route result ─────────────────────────────────────── */}
            {route && (
                <section className="space-y-4">
                    {/* Recommended safe route card */}
                    <div className="rounded-[32px] border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
                        <div className="flex items-center justify-between flex-wrap gap-3">
                            <h3 className="text-lg font-semibold text-emerald-800">🛡️ Recommended Safe Route</h3>
                            <span className="rounded-full bg-emerald-100 border border-emerald-200 px-4 py-1 text-sm font-semibold text-emerald-700">
                                Safer Option
                            </span>
                        </div>
                        <ul className="mt-4 space-y-2 text-sm text-emerald-900">
                            <li>• Lower incident density along this corridor</li>
                            <li>• Better street lighting conditions</li>
                            <li>• Nearby hospitals &amp; police stations en route</li>
                            <li>• Reduced exposure to unsafe-zone boundaries</li>
                        </ul>
                        {resolvedFrom && resolvedTo && (
                            <button
                                onClick={() => openDirections(resolvedFrom.lat, resolvedFrom.lng, resolvedTo.lat, resolvedTo.lng)}
                                className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-white border border-emerald-200 px-5 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition shadow-sm"
                            >
                                🗺️ Open directions in Google Maps
                            </button>
                        )}
                    </div>

                    <RouteCard route={route} rank={1} />
                </section>
            )}

            {!route && !loading && (
                <div className="rounded-[32px] border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                    <h3 className="font-semibold text-lg text-slate-900 mb-2">Find the safest route</h3>
                    <p className="text-slate-500 mb-3">Enter start and destination to calculate safety-based routes.</p>
                    <div className="text-sm text-emerald-600">✔ Routes ranked by safety, distance &amp; time</div>
                    <p className="text-xs text-slate-400 mt-2">Example: Hitech City → Jubilee Hills</p>
                </div>
            )}
        </div>
    );
}
